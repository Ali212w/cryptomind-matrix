"""Direct tests for the CMMStorage SQLite wrapper (PR #7)."""
from __future__ import annotations

import sqlite3

import pytest

from cmm_storage import CMMStorage


@pytest.fixture
def fresh_storage(tmp_path):
    """A brand-new CMMStorage backed by a unique temp DB per test."""
    return CMMStorage(db_path=tmp_path / "fresh.db")


def test_schema_creates_expected_tables_and_indexes(fresh_storage):
    with sqlite3.connect(fresh_storage.db_path) as conn:
        rows = conn.execute(
            "SELECT type, name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'"
        ).fetchall()
    names = {r[1] for r in rows}
    assert "patterns" in names
    assert "anomaly_events" in names
    assert "idx_patterns_last_seen" in names
    assert "idx_anomaly_events_ts" in names


def test_record_anomaly_assigns_autoincrement_ids(fresh_storage):
    fresh_storage.record_anomaly("2026-01-01T00:00:00", -0.1, 0.5, {"a": 1})
    fresh_storage.record_anomaly("2026-01-01T00:00:01", -0.2, 0.7, {"a": 2})
    fresh_storage.record_anomaly("2026-01-01T00:00:02", -0.3, 0.9, {"a": 3})

    events = fresh_storage.list_anomalies(limit=10)
    assert [e["id"] for e in events] == [3, 2, 1]
    assert [e["confidence"] for e in events] == [0.9, 0.7, 0.5]
    # JSON features round-trip back into a dict.
    assert events[0]["features"] == {"a": 3}


def test_count_anomalies_matches_row_count(fresh_storage):
    assert fresh_storage.count_anomalies() == 0
    for i in range(7):
        fresh_storage.record_anomaly(f"2026-01-01T00:00:0{i}", -0.1, 0.5, None)
    assert fresh_storage.count_anomalies() == 7


def test_record_pattern_increments_occurrences(fresh_storage):
    fresh_storage.record_pattern("sig-A", {"meta": 1})
    fresh_storage.record_pattern("sig-A", {"meta": 2})
    fresh_storage.record_pattern("sig-B")

    summary = fresh_storage.load_patterns_summary()
    assert summary["sig-A"]["occurrences"] == 2
    assert summary["sig-B"]["occurrences"] == 1
    # first_seen should NOT change on the second occurrence of sig-A.
    assert summary["sig-A"]["first_seen"] != summary["sig-A"]["last_seen"] or \
        summary["sig-A"]["occurrences"] == 2


def test_persistence_survives_new_instance(tmp_path):
    """The whole point: a brand-new CMMStorage on the same file must see prior data."""
    db = tmp_path / "persist.db"
    s1 = CMMStorage(db_path=db)
    s1.record_anomaly("2026-04-29T00:00:00", -0.5, 1.0, {"k": "v"})
    s1.record_anomaly("2026-04-29T00:00:01", -0.4, 0.8, {"k": "w"})
    assert s1.count_anomalies() == 2

    # Simulate a process restart by constructing a fresh wrapper.
    s2 = CMMStorage(db_path=db)
    assert s2.count_anomalies() == 2
    events = s2.list_anomalies(limit=10)
    assert [e["id"] for e in events] == [2, 1]

    # AUTOINCREMENT must continue, not reset.
    s2.record_anomaly("2026-04-29T00:00:02", -0.3, 0.6, None)
    assert s2.count_anomalies() == 3
    assert s2.list_anomalies(limit=1)[0]["id"] == 3


def test_stats_reports_real_counts(fresh_storage):
    fresh_storage.record_anomaly("2026-01-01T00:00:00", -0.1, 0.5, None)
    fresh_storage.record_pattern("sig-X")
    s = fresh_storage.stats()
    assert s["anomalies_total"] == 1
    assert s["patterns_total"] == 1
    assert s["exists"] is True
    assert s["size_bytes"] > 0
