"""Tests for the in-memory settings endpoints (PR #1)."""
from __future__ import annotations


def test_get_settings_returns_defaults_with_known_keys(client, auth_headers):
    resp = client.get("/api/settings", headers=auth_headers)
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["success"] is True
    settings = body["data"]
    for key in ("systemName", "sessionTimeout", "logLevel", "maxConnections"):
        assert key in settings, f"missing default settings key: {key}"


def test_update_settings_writes_back_in_memory(client, auth_headers):
    update = {"systemName": "PYTEST-MARKER-VALUE", "sessionTimeout": 99}
    resp = client.post(
        "/api/settings/update",
        json=update,
        headers=auth_headers,
    )
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["success"] is True
    assert body["data"]["settings"]["systemName"] == "PYTEST-MARKER-VALUE"
    assert body["data"]["settings"]["sessionTimeout"] == 99
    # Persisted flag confirms the SQLite write path is wired.
    assert body["data"]["persisted"] is True

    # GET should reflect the update within the same process.
    after = client.get("/api/settings", headers=auth_headers).get_json()["data"]
    assert after["systemName"] == "PYTEST-MARKER-VALUE"


def test_update_settings_persists_to_storage(client, auth_headers, storage):
    """Update via API ⇒ row visible in CMMStorage.load_settings() (PR #10)."""
    client.post(
        "/api/settings/update",
        json={"systemName": "FROM-API-CALL"},
        headers=auth_headers,
    )
    persisted = storage.load_settings()
    assert persisted.get("systemName") == "FROM-API-CALL"


def test_update_settings_ignores_unknown_keys(client, auth_headers):
    resp = client.post(
        "/api/settings/update",
        json={"hackerKey": "should be ignored", "systemName": "X"},
        headers=auth_headers,
    )
    body = resp.get_json()
    assert body["success"] is True
    assert "hackerKey" not in body["data"]["settings"]
