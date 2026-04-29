"""Tests for the real Fernet encryption endpoints (PR #1)."""
from __future__ import annotations


def test_encrypt_returns_fernet_token(client, auth_headers):
    resp = client.post(
        "/api/encryption/encrypt",
        json={"data": "hello world", "algorithm": "AES-256-GCM"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    body = resp.get_json()
    assert body["success"] is True
    cipher = body["data"]["encrypted_data"]
    # Fernet tokens are URL-safe base64 starting with the version byte 0x80.
    assert cipher.startswith("gAAAAA"), f"not a Fernet token: {cipher[:20]}"
    assert len(cipher) >= 60, "Fernet token too short to be real"


def test_decrypt_round_trip_preserves_unicode(client, auth_headers):
    """Round-trip a string with Arabic + ASCII; the decrypted text MUST match exactly."""
    plaintext = "Devin-Test-2026 مرحبا 🌍"
    enc = client.post(
        "/api/encryption/encrypt",
        json={"data": plaintext},
        headers=auth_headers,
    ).get_json()
    cipher = enc["data"]["encrypted_data"]

    dec = client.post(
        "/api/encryption/decrypt",
        json={"data": cipher},
        headers=auth_headers,
    ).get_json()
    assert dec["success"] is True
    assert dec["data"]["decrypted_data"] == plaintext

    # Regression guard: prior to PR #1, decrypt returned a hardcoded Arabic
    # string regardless of input. Fail loudly if that ever comes back.
    LEGACY_HARDCODED = "معلومات حساسة: تم فك التشفير بنجاح"
    assert dec["data"]["decrypted_data"] != LEGACY_HARDCODED


def test_decrypt_rejects_tampered_token(client, auth_headers):
    enc = client.post(
        "/api/encryption/encrypt",
        json={"data": "secret"},
        headers=auth_headers,
    ).get_json()
    cipher = enc["data"]["encrypted_data"]
    # Flip a character in the middle of the ciphertext.
    tampered = cipher[:20] + ("A" if cipher[20] != "A" else "B") + cipher[21:]

    resp = client.post(
        "/api/encryption/decrypt",
        json={"data": tampered},
        headers=auth_headers,
    )
    assert resp.status_code == 400
    body = resp.get_json()
    assert body["success"] is False
    assert "Invalid" in body["error"] or "tampered" in body["error"].lower()


def test_encrypt_rejects_empty_input(client, auth_headers):
    resp = client.post(
        "/api/encryption/encrypt",
        json={"data": ""},
        headers=auth_headers,
    )
    assert resp.status_code == 400
    assert resp.get_json()["success"] is False
