"""End-to-end tests for the ML-backed /api/protection/* endpoints (PRs #6 + #7)."""
from __future__ import annotations


SYN_FLOOD = {
    "protocol_type": "tcp",
    "service": "private",
    "flag": "S0",
    "count": 511,
    "srv_count": 511,
    "serror_rate": 1.0,
    "srv_serror_rate": 1.0,
    "dst_host_count": 255,
    "dst_host_srv_count": 255,
    "dst_host_same_srv_rate": 1.0,
    "dst_host_serror_rate": 1.0,
    "dst_host_srv_serror_rate": 1.0,
}

BENIGN_HTTP = {
    "protocol_type": "tcp",
    "service": "http",
    "flag": "SF",
    "src_bytes": 215,
    "dst_bytes": 4500,
    "count": 1,
    "srv_count": 1,
    "same_srv_rate": 1.0,
    "diff_srv_rate": 0.0,
}


def _post_predict(client, auth_headers, features):
    resp = client.post(
        "/api/protection/predict",
        json={"features": features},
        headers=auth_headers,
    )
    assert resp.status_code == 200, resp.get_data(as_text=True)
    return resp.get_json()["data"]


def test_predict_classifies_syn_flood_as_anomaly(client, auth_headers, clean_storage):
    out = _post_predict(client, auth_headers, SYN_FLOOD)
    assert out["is_anomaly"] is True
    assert 0.0 < out["confidence"] <= 1.0
    # Negative decision_function = inside the anomaly side of the boundary.
    assert out["decision_function"] < 0


def test_predict_classifies_benign_http_as_normal(client, auth_headers, clean_storage):
    out = _post_predict(client, auth_headers, BENIGN_HTTP)
    assert out["is_anomaly"] is False
    assert out["decision_function"] > 0


def test_predict_persists_anomaly_with_autoincrement_ids(
    client, auth_headers, clean_storage
):
    """Three anomaly predictions ⇒ DB has 3 rows with ids 1, 2, 3."""
    storage = clean_storage
    assert storage.count_anomalies() == 0

    for _ in range(3):
        out = _post_predict(client, auth_headers, SYN_FLOOD)
        assert out["is_anomaly"] is True

    events = storage.list_anomalies(limit=10)
    assert storage.count_anomalies() == 3
    assert [e["id"] for e in events] == [3, 2, 1]
    # Each row should have the features we sent stored as JSON.
    for e in events:
        assert isinstance(e["features"], dict)
        assert e["features"]["protocol_type"] == "tcp"


def test_predict_does_not_persist_benign_traffic(client, auth_headers, clean_storage):
    storage = clean_storage
    out = _post_predict(client, auth_headers, BENIGN_HTTP)
    assert out["is_anomaly"] is False
    assert storage.count_anomalies() == 0


def test_anomalies_endpoint_returns_recent_first(
    client, auth_headers, clean_storage
):
    for _ in range(2):
        _post_predict(client, auth_headers, SYN_FLOOD)

    resp = client.get("/api/protection/anomalies?limit=5", headers=auth_headers)
    assert resp.status_code == 200
    body = resp.get_json()["data"]
    assert body["total"] == 2
    assert body["returned_count"] == 2
    assert [e["id"] for e in body["events"]] == [2, 1]


def test_status_includes_storage_block(client, auth_headers, clean_storage):
    _post_predict(client, auth_headers, SYN_FLOOD)
    resp = client.get("/api/status", headers=auth_headers)
    assert resp.status_code == 200
    storage_block = resp.get_json()["data"].get("storage")
    assert storage_block is not None
    assert storage_block["enabled"] is True
    assert storage_block["anomalies_total"] >= 1


def test_protection_status_metrics_reflect_storage(
    client, auth_headers, clean_storage
):
    """`metrics.total_anomalies_detected` should grow with each anomaly write."""
    resp_before = client.get("/api/protection/status", headers=auth_headers)
    before = resp_before.get_json()["data"]["metrics"]["total_anomalies_detected"]

    _post_predict(client, auth_headers, SYN_FLOOD)

    resp_after = client.get("/api/protection/status", headers=auth_headers)
    after = resp_after.get_json()["data"]["metrics"]["total_anomalies_detected"]
    assert after == before + 1
