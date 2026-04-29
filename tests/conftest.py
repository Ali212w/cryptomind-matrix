"""
Shared pytest fixtures for the CryptoMind Matrix backend.

`api_server` reads `CMM_API_KEY` and the `CMM_DB_PATH` (via `cmm_storage`) at
**import time**. Tests therefore set these env vars in a session-scoped autouse
fixture *before* the module is imported, then keep using a single test client
across the whole test session. Per-test isolation is achieved by wiping the
DB tables in a function-scoped fixture rather than re-importing the module.
"""
from __future__ import annotations

import os
import sys
import sqlite3
from pathlib import Path

import pytest


REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT))
sys.path.insert(0, str(REPO_ROOT / "code" / "cmm_system"))


TEST_API_KEY = "pytest-cmm-key-2026"


@pytest.fixture(scope="session", autouse=True)
def _configure_env(tmp_path_factory):
    """Set env vars *before* api_server is imported anywhere."""
    os.environ["CMM_API_KEY"] = TEST_API_KEY
    db_dir = tmp_path_factory.mktemp("cmm_db")
    os.environ["CMM_DB_PATH"] = str(db_dir / "cmm.db")
    os.environ.setdefault("FLASK_DEBUG", "0")
    yield
    # No teardown — pytest cleans the tmp dir.


@pytest.fixture(scope="session")
def api_server_module(_configure_env):
    """Import `api_server` exactly once per test session."""
    import api_server  # noqa: F401  (imported for its side effects)
    return api_server


@pytest.fixture(scope="session")
def client(api_server_module):
    """Flask test client with the test API key wired in."""
    api_server_module.app.config["TESTING"] = True
    return api_server_module.app.test_client()


@pytest.fixture
def auth_headers():
    return {"X-API-Key": TEST_API_KEY}


@pytest.fixture
def storage(api_server_module):
    """The process-wide CMMStorage singleton."""
    return api_server_module.CMM_STORAGE


@pytest.fixture
def clean_storage(storage):
    """Wipe both tables before the test runs (and again after)."""
    def _wipe():
        if storage is None:
            return
        # Use a direct connection so we don't depend on a wipe API.
        with sqlite3.connect(storage.db_path) as conn:
            conn.execute("DELETE FROM anomaly_events")
            conn.execute("DELETE FROM patterns")
            conn.execute("DELETE FROM sqlite_sequence WHERE name='anomaly_events'")
            conn.commit()
    _wipe()
    yield storage
    _wipe()
