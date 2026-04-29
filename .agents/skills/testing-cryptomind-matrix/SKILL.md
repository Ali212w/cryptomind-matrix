# Testing the CryptoMind Matrix stack

This skill covers end-to-end testing of the CryptoMind Matrix stack: Flask backend (`api_server.py`) + React/Vite dashboard (`cryptomind-matrix-dashboard/`) + the four CMM cores + SQLite persistence (`cmm_storage.py`).

## Devin Secrets Needed

- **`CMM_API_KEY`** (required): API key for the X-API-Key auth middleware on every `/api/*` route except `/api/health`. For local/dev testing the value `test-stack-2026` is what the existing test plans and reports use; for any deployed environment, request a real secret with `secrets` (type=plain, save_scope=org).
- No third-party secrets are required for local testing. The ML model artifact (`models/protection_model.joblib`, ~373 KB) and the NSL-KDD-trained scaler are committed to the repo, so `git clone` is enough.

## Standard test setup (90 seconds)

```bash
# 1. Backend
cd /home/ubuntu/repos/cryptomind-matrix
rm -f cmm.db cmm.db-*           # only when you want a clean baseline
CMM_API_KEY=test-stack-2026 FLASK_DEBUG=0 python api_server.py &

# 2. Dashboard (point it at the backend AND give it the same key)
cat > cryptomind-matrix-dashboard/.env.local <<'EOF'
VITE_API_URL=http://127.0.0.1:5000
VITE_API_KEY=test-stack-2026
EOF
cd cryptomind-matrix-dashboard && pnpm dev --host 127.0.0.1 --port 5173 &
```

A correct setup shows `🔧CMM cores loaded: encryption, intelligence, performance, protection` and `🔐X-API-Key auth: enabled` in the backend log, and the dashboard header shows a green badge that reads **`متصل بالخادم`** ("connected to server"). If the badge says **`وضع غير متصل`** ("offline mode") with a yellow banner, the most common cause is `VITE_API_KEY` mismatch — the backend will return `Unauthorized: missing or invalid X-API-Key header`.

## Triggering ML anomalies — feature dicts that work

The IsolationForest in `code/cmm_system/core/protection/ml_detector.py` was trained on NSL-KDD's normal traffic. These three feature dicts reliably classify as anomalies (used in PR #6 and PR #7 testing):

```bash
# SYN flood (Neptune attack pattern) — confidence ~1.0
curl -X POST -H "X-API-Key: test-stack-2026" -H "Content-Type: application/json" \
  -d '{"features":{"protocol_type":"tcp","service":"private","flag":"S0",
        "count":511,"srv_count":511,"serror_rate":1.0,"srv_serror_rate":1.0,
        "dst_host_count":255,"dst_host_srv_count":255,
        "dst_host_same_srv_rate":1.0,"dst_host_serror_rate":1.0,
        "dst_host_srv_serror_rate":1.0}}' \
  http://127.0.0.1:5000/api/protection/predict

# nmap REJ port-scan — confidence ~0.7
curl -X POST -H "X-API-Key: test-stack-2026" -H "Content-Type: application/json" \
  -d '{"features":{"protocol_type":"tcp","service":"private","flag":"REJ",
        "count":1,"rerror_rate":1.0,"srv_rerror_rate":1.0,"diff_srv_rate":1.0,
        "dst_host_count":255,"dst_host_srv_count":1,"dst_host_diff_srv_rate":0.07,
        "dst_host_rerror_rate":1.0,"dst_host_srv_rerror_rate":1.0}}' \
  http://127.0.0.1:5000/api/protection/predict

# ICMP smurf-like flood — borderline (~0.1 confidence) but still is_anomaly=true
curl -X POST -H "X-API-Key: test-stack-2026" -H "Content-Type: application/json" \
  -d '{"features":{"protocol_type":"icmp","service":"ecr_i","flag":"SF",
        "src_bytes":1032,"dst_bytes":0,"count":511,"srv_count":511,
        "same_srv_rate":1.0,"dst_host_count":255,"dst_host_srv_count":255,
        "dst_host_same_srv_rate":1.0,"dst_host_same_src_port_rate":1.0}}' \
  http://127.0.0.1:5000/api/protection/predict
```

A "normal" baseline that should classify as `is_anomaly=false`:

```bash
curl -X POST -H "X-API-Key: test-stack-2026" -H "Content-Type: application/json" \
  -d '{"features":{"protocol_type":"tcp","service":"http","flag":"SF",
        "src_bytes":215,"dst_bytes":4500,"count":1,"srv_count":1,
        "same_srv_rate":1.0,"diff_srv_rate":0.0}}' \
  http://127.0.0.1:5000/api/protection/predict
```

## SQLite persistence (PR #7) verification flow

The one flow that proves persistence is real and not an in-memory artifact:

1. `rm -f cmm.db cmm.db-*` then start backend; `GET /api/storage/stats` should show `enabled:true, anomalies_total:0, exists:true`.
2. Fire 2-3 anomaly predictions; `GET /api/protection/anomalies?limit=10` shows `total=N` with strictly increasing ids starting at 1.
3. **Hard kill** the backend with `pkill -9 -f "python api_server.py"` — do NOT use Ctrl+C, you want to verify the DB is durable without graceful shutdown hooks.
4. Restart the backend with the same `cmm.db` on disk.
5. Re-query `/api/protection/anomalies` — `total` MUST be the same N, with the same ids and the same microsecond-precision timestamps. If `total` is 0, the writes weren't actually flushed.
6. Query `/api/protection/status` — `metrics.total_anomalies_detected` must equal N (rehydrated by `ProtectionCore.__init__` from `storage.count_anomalies()`). If it's 0, the rehydrate-on-init wiring is broken even if the DB has the rows.
7. Fire one more anomaly; the new event must have id N+1, not 1. If the id resets, AUTOINCREMENT semantics aren't really preserved.

## Inspecting the SQLite DB directly

**The `sqlite3` CLI is NOT installed on the standard test VM.** Use Python's stdlib instead:

```bash
python3 - <<'EOF'
import sqlite3
conn = sqlite3.connect('/home/ubuntu/repos/cryptomind-matrix/cmm.db')
for r in conn.execute("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY type, name"):
    print(r[0])
print('anomaly_events =', conn.execute("SELECT COUNT(*) FROM anomaly_events").fetchone()[0])
print('patterns       =', conn.execute("SELECT COUNT(*) FROM patterns").fetchone()[0])
for r in conn.execute("SELECT id, timestamp, ROUND(confidence,3) FROM anomaly_events ORDER BY id"):
    print(r)
EOF
```

If you really want the CLI, `sudo apt install sqlite3` works but is not necessary for any test we run.

## UI verification from the dashboard origin

The React Dashboard does not yet have a UI page that consumes `/api/protection/anomalies` or `/api/storage/stats` — those are pure backend endpoints. To prove the dashboard can reach them with the configured key, open DevTools Console while on `http://127.0.0.1:5173/` and run an absolute-URL fetch:

```js
fetch('http://127.0.0.1:5000/api/status', {headers:{'X-API-Key':'test-stack-2026'}})
  .then(r=>r.json())
  .then(j=>console.log('STORAGE:', JSON.stringify(j.data.storage,null,2)))
```

IMPORTANT: the dashboard's API base is the absolute `http://127.0.0.1:5000` (set via `VITE_API_URL`). A relative `fetch('/api/status', ...)` hits the **Vite dev server** on port 5173 and returns `index.html` with a `Unexpected token '<'` JSON parse error — that is NOT a real failure, just the wrong URL.

## Distinguishing real cores from old demo data

Before PR #4, `/api/status` returned random demo numbers (cores fluctuated 82-99% every refresh). After PR #4 the core performance values are derived from the actual cores and stay stable across refreshes:

- نواة الذكاء (Intelligence): 95%
- نواة التشفير (Encryption): 95%
- نواة الحماية (Protection): 90%
- نواة الأداء (Performance): 80%

If you see values jumping between refreshes, the wiring regressed.

## Distinguishing real Fernet encryption from old btoa() stub

Before PR #1, `EncryptionManagement` used JavaScript `btoa()` and `decrypt` returned the hardcoded string `"معلومات حساسة: تم فك التشفير بنجاح"` regardless of input. After PR #1, the dashboard calls `/api/encryption/encrypt` + `/api/encryption/decrypt`. Reliable distinguishing assertions:

- The ciphertext must start with `gAAAAA` (Fernet token prefix).
- Ciphertext length is typically ≥ 80 chars for short inputs (Fernet adds version byte + IV + HMAC).
- After `decrypt`, the cleartext must equal the original input **byte-for-byte, including non-ASCII** (e.g. `Devin-Test-2026 مرحبا`). It must NOT equal the legacy hardcoded string.

## Auth (PR #2)

- Header name: `X-API-Key`
- All `/api/*` except `/api/health` require it.
- The backend uses `hmac.compare_digest` so timing attacks aren't useful.
- A wrong key returns HTTP 401 with body `{"error":"Unauthorized: missing or invalid X-API-Key header"}`. The dashboard surfaces that exact string in the offline-mode banner — useful for distinguishing "backend down" from "backend up but key wrong".

## Known limitations / out of scope today

- **Pattern persistence** (`patterns` table + `/api/intelligence/patterns`) is wired in `intelligence_core.py` but no current endpoint or dashboard flow triggers `analyze_data_pattern`, so `patterns_total` stays at 0 in normal testing. If you need to exercise it, call the core method directly via a small Python snippet rather than expecting the API to drive it.
- **Settings persistence** is in-memory only (the in-memory `settings_store` in `api_server.py`). Settings survive page reloads but NOT backend restarts.
- **CI / GitHub Actions** is blocked at the org level: the Devin GitHub App lacks `workflow` scope, so any PR that adds/edits `.github/workflows/*` is rejected with `refusing to allow an OAuth App to create or update workflow without 'workflow' scope`. If you need CI, ask the user to grant the scope at https://github.com/settings/installations → Devin AI → Workflows: Read & write.

## Re-training the ML model (rare)

```bash
cd /home/ubuntu/repos/cryptomind-matrix
bash scripts/download_nsl_kdd.sh           # pulls ~22 MB to data/nsl_kdd/
python scripts/train_protection_model.py   # writes models/protection_model.joblib
```

Expected metrics on test set: precision ≈ 0.93, recall ≈ 0.73, F1 ≈ 0.82, ROC AUC ≈ 0.94. If you see drastically lower numbers, the dataset download was incomplete or sklearn version mismatched.
