"""
SQLite persistence for CryptoMind Matrix cores.

Two pieces of core state must survive a backend restart so the dashboard
shows real history rather than zeros:

- IntelligenceCore.patterns_database — accumulating pattern signatures + how
  often each is seen.
- ProtectionCore.anomaly_events — every ML-flagged anomaly (timestamp,
  score, confidence, features).

This module exposes a thin, dependency-free SQLite wrapper (`CMMStorage`)
plus a process-wide singleton accessor (`get_default_storage()`) that the
cores import directly. Keeping the wrapper standalone (no Flask, no sklearn)
means the cores stay testable in isolation.

Design choices:
- Single file DB at `cmm.db` in the repo root by default; override via the
  `CMM_DB_PATH` env var. Plays well with Docker volumes.
- WAL journal mode so reads don't block writes (the dashboard polls
  `/api/protection/anomalies` while predictions stream in).
- A per-instance `threading.RLock` guards every operation. SQLite itself
  serializes writes, but the lock keeps our Python-side `last_seen`
  read-modify-write atomic.
- All public methods are best-effort: failures are logged but never raised
  to the caller. Persistence is an enhancement, not a hard requirement —
  the cores must keep working even if the DB file is missing/locked/full.
"""
from __future__ import annotations

import json
import logging
import os
import sqlite3
import threading
from datetime import datetime
from pathlib import Path
from typing import Any, Iterable, Optional

logger = logging.getLogger(__name__)

# cmm_storage lives at code/cmm_system/cmm_storage.py — walk up two levels to
# reach the repo root so the default DB lives next to the API server.
_REPO_ROOT = Path(__file__).resolve().parents[2]
_DEFAULT_DB_PATH = Path(os.environ.get("CMM_DB_PATH", _REPO_ROOT / "cmm.db"))

_PATTERNS_SCHEMA = """
CREATE TABLE IF NOT EXISTS patterns (
    signature   TEXT PRIMARY KEY,
    occurrences INTEGER NOT NULL DEFAULT 0,
    first_seen  TEXT NOT NULL,
    last_seen   TEXT NOT NULL,
    payload     TEXT
);
CREATE INDEX IF NOT EXISTS idx_patterns_last_seen ON patterns(last_seen DESC);
"""

_ANOMALIES_SCHEMA = """
CREATE TABLE IF NOT EXISTS anomaly_events (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp      TEXT NOT NULL,
    anomaly_score  REAL,
    confidence     REAL,
    features       TEXT
);
CREATE INDEX IF NOT EXISTS idx_anomaly_events_ts ON anomaly_events(timestamp DESC);
"""

_SETTINGS_SCHEMA = """
CREATE TABLE IF NOT EXISTS settings (
    key        TEXT PRIMARY KEY,
    value      TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
"""


class CMMStorage:
    """Thread-safe SQLite wrapper for cross-restart persistence of core state."""

    def __init__(self, db_path: Optional[Path] = None) -> None:
        self.db_path: Path = Path(db_path) if db_path else _DEFAULT_DB_PATH
        self._lock = threading.RLock()
        self._init_schema()

    # ---------------- schema bootstrap ----------------

    def _connect(self) -> sqlite3.Connection:
        # `check_same_thread=False` because cores call us from worker threads.
        # Our RLock provides the cross-thread safety SQLite normally enforces.
        conn = sqlite3.connect(
            self.db_path, check_same_thread=False, isolation_level=None
        )
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self) -> None:
        try:
            self.db_path.parent.mkdir(parents=True, exist_ok=True)
            with self._lock, self._connect() as conn:
                conn.execute("PRAGMA journal_mode=WAL;")
                conn.execute("PRAGMA synchronous=NORMAL;")
                conn.executescript(_PATTERNS_SCHEMA)
                conn.executescript(_ANOMALIES_SCHEMA)
                conn.executescript(_SETTINGS_SCHEMA)
            logger.info("CMMStorage initialised at %s", self.db_path)
        except Exception as e:  # pragma: no cover - defensive
            logger.warning("CMMStorage schema init failed: %s", e)

    # ---------------- patterns ----------------

    def record_pattern(self, signature: str, payload: Optional[dict] = None) -> None:
        """Insert (occurrences=1) or increment occurrences and bump last_seen."""
        if not signature:
            return
        now = datetime.now().isoformat()
        payload_json = json.dumps(payload, ensure_ascii=False) if payload else None
        try:
            with self._lock, self._connect() as conn:
                cur = conn.execute(
                    "UPDATE patterns SET occurrences = occurrences + 1, "
                    "last_seen = ?, payload = COALESCE(?, payload) "
                    "WHERE signature = ?",
                    (now, payload_json, signature),
                )
                if cur.rowcount == 0:
                    conn.execute(
                        "INSERT INTO patterns "
                        "(signature, occurrences, first_seen, last_seen, payload) "
                        "VALUES (?, 1, ?, ?, ?)",
                        (signature, now, now, payload_json),
                    )
        except Exception as e:  # pragma: no cover
            logger.warning("record_pattern failed for %r: %s", signature, e)

    def load_patterns_summary(self) -> dict[str, dict[str, Any]]:
        """Return {signature: {occurrences, first_seen, last_seen}} for restore."""
        try:
            with self._lock, self._connect() as conn:
                rows = conn.execute(
                    "SELECT signature, occurrences, first_seen, last_seen "
                    "FROM patterns"
                ).fetchall()
        except Exception as e:  # pragma: no cover
            logger.warning("load_patterns_summary failed: %s", e)
            return {}
        return {
            r["signature"]: {
                "occurrences": r["occurrences"],
                "first_seen": r["first_seen"],
                "last_seen": r["last_seen"],
            }
            for r in rows
        }

    def list_patterns(self, limit: int = 50) -> list[dict[str, Any]]:
        try:
            with self._lock, self._connect() as conn:
                rows = conn.execute(
                    "SELECT signature, occurrences, first_seen, last_seen "
                    "FROM patterns ORDER BY last_seen DESC LIMIT ?",
                    (int(limit),),
                ).fetchall()
        except Exception as e:  # pragma: no cover
            logger.warning("list_patterns failed: %s", e)
            return []
        return [dict(r) for r in rows]

    def count_patterns(self) -> int:
        try:
            with self._lock, self._connect() as conn:
                row = conn.execute(
                    "SELECT COUNT(*) AS c FROM patterns"
                ).fetchone()
            return int(row["c"]) if row else 0
        except Exception as e:  # pragma: no cover
            logger.warning("count_patterns failed: %s", e)
            return 0

    # ---------------- anomaly events ----------------

    def record_anomaly(
        self,
        timestamp: str,
        anomaly_score: Optional[float],
        confidence: Optional[float],
        features: Optional[dict] = None,
    ) -> None:
        try:
            with self._lock, self._connect() as conn:
                conn.execute(
                    "INSERT INTO anomaly_events "
                    "(timestamp, anomaly_score, confidence, features) "
                    "VALUES (?, ?, ?, ?)",
                    (
                        timestamp,
                        float(anomaly_score) if anomaly_score is not None else None,
                        float(confidence) if confidence is not None else None,
                        json.dumps(features, ensure_ascii=False) if features else None,
                    ),
                )
        except Exception as e:  # pragma: no cover
            logger.warning("record_anomaly failed: %s", e)

    def list_anomalies(self, limit: int = 20) -> list[dict[str, Any]]:
        try:
            with self._lock, self._connect() as conn:
                rows = conn.execute(
                    "SELECT id, timestamp, anomaly_score, confidence, features "
                    "FROM anomaly_events ORDER BY id DESC LIMIT ?",
                    (int(limit),),
                ).fetchall()
        except Exception as e:  # pragma: no cover
            logger.warning("list_anomalies failed: %s", e)
            return []
        out: list[dict[str, Any]] = []
        for r in rows:
            d = dict(r)
            if d.get("features"):
                try:
                    d["features"] = json.loads(d["features"])
                except Exception:
                    pass
            out.append(d)
        return out

    def count_anomalies(self) -> int:
        try:
            with self._lock, self._connect() as conn:
                row = conn.execute(
                    "SELECT COUNT(*) AS c FROM anomaly_events"
                ).fetchone()
            return int(row["c"]) if row else 0
        except Exception as e:  # pragma: no cover
            logger.warning("count_anomalies failed: %s", e)
            return 0

    # ---------------- maintenance ----------------

    # ---------------- settings ----------------

    def load_settings(self) -> dict[str, Any]:
        """Return all persisted settings as a {key: value} dict.

        Values are stored as JSON-encoded strings so we can round-trip
        non-string types (booleans, numbers) without ambiguity.
        """
        try:
            with self._lock, self._connect() as conn:
                rows = conn.execute(
                    "SELECT key, value FROM settings"
                ).fetchall()
        except Exception as e:  # pragma: no cover
            logger.warning("load_settings failed: %s", e)
            return {}
        out: dict[str, Any] = {}
        for r in rows:
            try:
                out[r["key"]] = json.loads(r["value"])
            except Exception:
                # Fall back to raw string if the row was somehow not JSON.
                out[r["key"]] = r["value"]
        return out

    def save_settings(self, updates: dict[str, Any]) -> None:
        """Upsert each (key, value) pair from *updates*."""
        if not updates:
            return
        now = datetime.now().isoformat()
        try:
            with self._lock, self._connect() as conn:
                for key, value in updates.items():
                    if not isinstance(key, str) or not key:
                        continue
                    conn.execute(
                        "INSERT INTO settings (key, value, updated_at) "
                        "VALUES (?, ?, ?) "
                        "ON CONFLICT(key) DO UPDATE SET "
                        "value = excluded.value, "
                        "updated_at = excluded.updated_at",
                        (key, json.dumps(value, ensure_ascii=False), now),
                    )
        except Exception as e:  # pragma: no cover
            logger.warning("save_settings failed: %s", e)

    def count_settings(self) -> int:
        try:
            with self._lock, self._connect() as conn:
                row = conn.execute(
                    "SELECT COUNT(*) AS c FROM settings"
                ).fetchone()
            return int(row["c"]) if row else 0
        except Exception as e:  # pragma: no cover
            logger.warning("count_settings failed: %s", e)
            return 0

    # ---------------- maintenance ----------------

    def stats(self) -> dict[str, Any]:
        """Compact summary for /api/storage/stats and /api/status."""
        return {
            "db_path": str(self.db_path),
            "exists": self.db_path.exists(),
            "size_bytes": (
                self.db_path.stat().st_size if self.db_path.exists() else 0
            ),
            "patterns_total": self.count_patterns(),
            "anomalies_total": self.count_anomalies(),
            "settings_total": self.count_settings(),
        }


# ---------------- module-level singleton ----------------

_default_storage: Optional[CMMStorage] = None
_default_storage_lock = threading.Lock()


def get_default_storage() -> CMMStorage:
    """Return the process-wide CMMStorage instance, creating it on first call."""
    global _default_storage
    if _default_storage is not None:
        return _default_storage
    with _default_storage_lock:
        if _default_storage is None:
            _default_storage = CMMStorage()
    return _default_storage


def reset_default_storage_for_tests(db_path: Optional[Path] = None) -> CMMStorage:
    """Test helper: replace the singleton with one pointing at *db_path*."""
    global _default_storage
    with _default_storage_lock:
        _default_storage = CMMStorage(db_path=db_path)
    return _default_storage


__all__: Iterable[str] = (
    "CMMStorage",
    "get_default_storage",
    "reset_default_storage_for_tests",
)
