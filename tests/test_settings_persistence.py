"""Cross-restart persistence tests for /api/settings (PR #10).

These tests bypass the running Flask app and exercise CMMStorage directly,
so we can simulate "kill the backend, start it again" without forking a
process. The api_server-level assertions in test_settings.py cover the
in-process round-trip; this file proves the rows actually survive.
"""
from __future__ import annotations

import pytest

from cmm_storage import CMMStorage


@pytest.fixture
def fresh_storage(tmp_path):
    return CMMStorage(db_path=tmp_path / "settings.db")


def test_settings_table_is_created(fresh_storage):
    """CMMStorage._init_schema must create a `settings` table on first boot."""
    import sqlite3
    with sqlite3.connect(fresh_storage.db_path) as conn:
        rows = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        ).fetchall()
    names = {r[0] for r in rows}
    assert "settings" in names


def test_save_and_load_round_trips_mixed_types(fresh_storage):
    """Booleans, ints, and strings must all round-trip exactly."""
    fresh_storage.save_settings({
        "systemName": "PERSISTED-Δ-اسم",  # unicode in value
        "sessionTimeout": 99,
        "notificationsEnabled": False,
    })
    out = fresh_storage.load_settings()
    assert out["systemName"] == "PERSISTED-Δ-اسم"
    assert out["sessionTimeout"] == 99
    assert out["notificationsEnabled"] is False
    # Types are preserved (not stringified).
    assert isinstance(out["sessionTimeout"], int)
    assert isinstance(out["notificationsEnabled"], bool)


def test_save_settings_upserts_existing_keys(fresh_storage):
    fresh_storage.save_settings({"systemName": "v1"})
    fresh_storage.save_settings({"systemName": "v2"})
    out = fresh_storage.load_settings()
    assert out["systemName"] == "v2"
    assert fresh_storage.count_settings() == 1


def test_settings_survive_new_storage_instance(tmp_path):
    """The whole point of PR #10: a brand-new CMMStorage on the same file
    sees previously-saved settings."""
    db = tmp_path / "settings.db"
    s1 = CMMStorage(db_path=db)
    s1.save_settings({
        "systemName": "MARKER-AFTER-RESTART",
        "sessionTimeout": 7,
    })
    assert s1.count_settings() == 2

    # Simulate process restart by constructing a fresh wrapper.
    s2 = CMMStorage(db_path=db)
    out = s2.load_settings()
    assert out["systemName"] == "MARKER-AFTER-RESTART"
    assert out["sessionTimeout"] == 7
    assert s2.count_settings() == 2


def test_save_settings_ignores_empty_input(fresh_storage):
    fresh_storage.save_settings({})
    assert fresh_storage.count_settings() == 0


def test_stats_includes_settings_total(fresh_storage):
    fresh_storage.save_settings({"systemName": "x"})
    s = fresh_storage.stats()
    assert s["settings_total"] == 1
