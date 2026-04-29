"""Tests for the X-API-Key authentication middleware (PR #2)."""
from __future__ import annotations


def test_health_does_not_require_auth(client):
    """`/api/health` MUST be reachable without an API key (liveness probe)."""
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["status"] == "healthy"


def test_protected_endpoint_rejects_missing_key(client):
    resp = client.get("/api/status")
    assert resp.status_code == 401
    body = resp.get_json()
    assert body["success"] is False
    assert "X-API-Key" in body["error"]


def test_protected_endpoint_rejects_wrong_key(client):
    resp = client.get("/api/status", headers={"X-API-Key": "obviously-wrong"})
    assert resp.status_code == 401
    body = resp.get_json()
    assert body["success"] is False


def test_protected_endpoint_accepts_correct_key(client, auth_headers):
    resp = client.get("/api/status", headers=auth_headers)
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["success"] is True
    assert "data" in body


def test_options_preflight_does_not_require_key(client):
    """CORS preflight must succeed without auth so the browser sees CORS headers."""
    resp = client.options(
        "/api/status",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "X-API-Key, Content-Type",
        },
    )
    # Either 200 OK or 204 No Content is fine, but never 401.
    assert resp.status_code != 401
