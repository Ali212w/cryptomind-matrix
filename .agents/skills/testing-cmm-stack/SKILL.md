# Testing the CryptoMind Matrix full stack (frontend + Flask backend)

Use this skill when you need to verify that the React dashboard and the Flask
`api_server.py` work together end-to-end — typically when changing the
`/api/*` contract, the auth layer, or the CMM core wiring.

## Devin secrets needed

None for local testing — the auth key is a *shared secret you choose* and pass
as an env var to both processes. Use a stable value like `test-stack-2026`
so recordings and logs are predictable.

## How to bring the stack up

```bash
# Backend deps (numpy/sklearn/pandas needed for the real cores; if they're
# missing the cores fall back to demo mode silently — see verification below).
pip install -r code/cmm_system/requirements.txt

# Backend — pick any value for CMM_API_KEY and reuse it on the frontend.
CMM_API_KEY=test-stack-2026 FLASK_DEBUG=0 python api_server.py &

# Frontend
cat > cryptomind-matrix-dashboard/.env <<EOF
VITE_API_URL=http://127.0.0.1:5000
VITE_API_KEY=test-stack-2026
EOF
cd cryptomind-matrix-dashboard && pnpm install && pnpm dev --host 127.0.0.1 --port 5173
```

The backend prints a banner on boot. **Always check it:**

- `CMM cores loaded: encryption, intelligence, performance, protection` — all 4
  cores wired to real classes. If any are missing, `/api/health` will list
  them under `core_errors` (usually `ModuleNotFoundError: No module named
  'numpy'` if deps weren't installed).
- `X-API-Key auth: enabled (loaded from CMM_API_KEY env var)` — if you forget
  the env var the server auto-generates a key and prints it; that's fine for
  one-off CLI testing but breaks UI testing because the frontend's
  `VITE_API_KEY` won't match.

## Adversarial signals (use these to tell working vs broken apart)

### Real cores vs random demo

The pre-wiring code path in `_core_card()` returned `random.randint(82, 99)`
for every core's `performance` on every request. After PR #4 the four cores
return **stable** values derived from `get_status()`:

- `intelligence` → 95
- `encryption` → 95
- `protection` → 95
- `performance` → 80

So the test is: hit `/api/status` (or hard-refresh the dashboard) **multiple
times**. If the four core numbers ever change between calls, you're in demo
mode and the cores aren't actually loaded. The `lastUpdate` timestamps DO
advance — that's expected; the `performance` integers don't.

### Auth actually enforced from the UI

The smoking gun for `X-API-Key` being wired into the frontend (and not just
the backend) is: change `VITE_API_KEY` to a wrong value, restart Vite,
hard-refresh. The expected outcome:

- Header badge flips from green "متصل بالخادم" to yellow "وضع غير متصل".
- A yellow banner appears under the header showing the backend's verbatim
  401 message: `Unauthorized: missing or invalid X-API-Key header — يتم عرض
  بيانات تجريبية محلية`.
- Core cards switch back to randomised mock values from `mockData.ts` (so
  numbers will fluctuate between 82–99 on each refresh — the inverse of the
  real-cores signal above).

### Encryption is real, not `btoa()` or hard-coded

UI path: sidebar → "إدارة التشفير" → type into "البيانات المراد تشفيرها" →
click "تشفير".

- The cipher panel must show a token starting with **`gAAAAA`** (Fernet
  header). Anything that looks like base64 without that prefix means the
  legacy `btoa()` path is back.
- After clicking "فك التشفير", the component sets `dataToEncrypt =
  result.decrypted_data` and clears the cipher panel — so the input field
  itself ends up holding the decrypted text. Compare it to the original.
  Watch for the **legacy hard-coded mock string** that the old endpoint used
  to return: `"معلومات حساسة: تم فك التشفير بنجاح"`. If you ever see that as
  the decrypted output, you're hitting an unwired/mock backend.

## Recording tips

- The dashboard auto-refetches every 5s, so timestamps under each card always
  advance — that on its own does NOT prove freshness of the **values**.
  Trigger a real `Ctrl+Shift+R` between observations when proving stability.
- Keep one recording covering: online badge → core stability → encrypt/decrypt
  → wrong-key offline. Annotate each test_start + assertion.
- The encryption tab's input field is at roughly y≈305 in the default 1024×768
  layout; the encrypt button is right side ~x=627, decrypt button left side
  ~x=228 (RTL).

## Common pitfalls

- **Vite ignores `.env` changes while running.** When testing the wrong-key
  flow, you must kill the dev server and restart it; a hard reload alone
  won't pick up the new `VITE_API_KEY`.
- **Fernet key is in-memory.** Each backend restart generates a new Fernet
  key, so any cipher you encrypted before the restart is no longer
  decryptable. Re-encrypt after every backend restart.
- **`wmctrl` isn't preinstalled** on the testing VM — `apt-get install -y
  wmctrl` if you need to maximize the browser before recording.
