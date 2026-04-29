#!/usr/bin/env python3
"""
CryptoMind Matrix - Flask API Server
Flask API لربط لوحة التحكم React بنظام Python.

ملاحظات أمنية:
- في وضع Demo (الافتراضي): يُستخدم تشفير Fernet المتماثل من مكتبة `cryptography`،
  مما يسمح بعمليات تشفير/فك تشفير حقيقية round-trip.
- المصادقة: كل endpoints تحت /api/ (باستثناء /api/health و OPTIONS preflight) تتطلّب
  ترويسة X-API-Key. القيمة تُقرأ من CMM_API_KEY env var. إذا لم تُحدَّد يولّد الخادم
  مفتاحاً عشوائياً عند الإقلاع ويطبعه — هذا للتطوير المحلي فقط، اضبط CMM_API_KEY
  صراحةً في الإنتاج.
- في الإنتاج، اضبط متغيّر البيئة FLASK_DEBUG=0 (الافتراضي) واربط الخادم بمنفذ
  داخلي (مثلاً 127.0.0.1) أو خلف Reverse Proxy.
"""

import hmac
import os
import secrets
import sys
import random
from datetime import datetime, timedelta

from flask import Flask, jsonify, request
from flask_cors import CORS
from cryptography.fernet import Fernet, InvalidToken

try:
    import psutil
    PSUTIL_AVAILABLE = True
except ImportError:
    PSUTIL_AVAILABLE = False
    print("⚠️ psutil not installed — system metrics endpoints will return demo data.")

# Add CMM system path
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),
                             'code', 'cmm_system'))

# Try to instantiate each CMM core independently. Heavy deps (numpy / sklearn /
# pandas) are only required if you want real cores; the API stays fully
# functional in demo mode otherwise. We import per-core so a failure in one
# (e.g. sklearn missing for IntelligenceCore) doesn't disable the rest.

CMM_CORES = {}
CMM_CORE_ERRORS = {}

# SQLite-backed storage for cross-restart persistence (best-effort).
try:
    from cmm_storage import get_default_storage
    CMM_STORAGE = get_default_storage()
except Exception as _se:  # pragma: no cover
    CMM_STORAGE = None
    print(f"⚠️ cmm_storage unavailable — persistence disabled ({_se})")


def _try_init_core(name: str, module_path: str, class_name: str, settings_name: str):
    try:
        from importlib import import_module
        mod = import_module(module_path)
        config_mod = import_module('config')
        cls = getattr(mod, class_name)
        settings = getattr(config_mod, settings_name)
        instance = cls(settings)
        if hasattr(instance, 'initialize'):
            try:
                instance.initialize()
            except Exception:  # pragma: no cover — initialize is non-essential
                pass
        CMM_CORES[name] = instance
    except Exception as e:
        CMM_CORE_ERRORS[name] = f'{type(e).__name__}: {e}'


_try_init_core('encryption',   'core.encryption.encryption_core',     'EncryptionCore',   'ENCRYPTION_SETTINGS')
_try_init_core('intelligence', 'core.intelligence.intelligence_core', 'IntelligenceCore', 'INTELLIGENCE_SETTINGS')
_try_init_core('protection',   'core.protection.protection_core',     'ProtectionCore',   'PROTECTION_SETTINGS')
_try_init_core('performance',  'core.performance.performance_core',   'PerformanceCore',  'PERFORMANCE_SETTINGS')

CMM_AVAILABLE = bool(CMM_CORES)
cmm_system = None  # full CMMSystem orchestrator is not needed for current endpoints

app = Flask(__name__)

# CORS: by default permit the local Vite dev server (5173) + any explicit origins
# from FRONTEND_ORIGIN. Tighten this in production.
_default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
]
_extra_origin = os.environ.get("FRONTEND_ORIGIN", "").strip()
if _extra_origin:
    _default_origins.append(_extra_origin)
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": _default_origins,
            "allow_headers": ["Content-Type", "X-API-Key"],
        }
    },
)

# Initialize a single Fernet key for the lifetime of the process. In a real
# deployment this would come from a secrets manager + key rotation, not a
# fresh in-memory key on every restart.
_FERNET_KEY = Fernet.generate_key()
_fernet = Fernet(_FERNET_KEY)


# ============================================
# API key authentication
# ============================================

_API_KEY_ENV = os.environ.get('CMM_API_KEY', '').strip()
if _API_KEY_ENV:
    _API_KEY = _API_KEY_ENV
    _API_KEY_AUTOGEN = False
else:
    _API_KEY = secrets.token_urlsafe(32)
    _API_KEY_AUTOGEN = True

# Routes that bypass auth: liveness probe + CORS preflight handled separately.
_PUBLIC_PATHS = {'/api/health'}


@app.before_request
def _require_api_key():
    # Allow CORS preflight without auth — the browser sends OPTIONS with no
    # custom headers, so the actual request below will still be challenged.
    if request.method == 'OPTIONS':
        return None
    path = request.path
    if not path.startswith('/api/'):
        return None
    if path in _PUBLIC_PATHS:
        return None
    provided = request.headers.get('X-API-Key', '')
    if not provided or not hmac.compare_digest(provided, _API_KEY):
        return _fail('Unauthorized: missing or invalid X-API-Key header', 401)
    return None


# ============================================
# Helpers
# ============================================

def _ok(data):
    return jsonify({
        'success': True,
        'data': data,
        'timestamp': datetime.now().isoformat(),
    })


def _fail(message, status=400):
    return jsonify({
        'success': False,
        'error': message,
        'timestamp': datetime.now().isoformat(),
    }), status


def _resource_metrics():
    """Return CPU/memory/disk/network metrics (real if psutil available)."""
    if PSUTIL_AVAILABLE:
        cpu = psutil.cpu_percent(interval=0.1)
        mem = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        net_io = psutil.net_io_counters()
        return {
            'cpu': {
                'percent': cpu,
                'cores': psutil.cpu_count(),
                'status': 'normal' if cpu < 80 else 'high',
            },
            'memory': {
                'percent': mem.percent,
                'used_gb': round(mem.used / (1024 ** 3), 2),
                'total_gb': round(mem.total / (1024 ** 3), 2),
                'status': 'normal' if mem.percent < 80 else 'high',
            },
            'disk': {
                'percent': disk.percent,
                'used_gb': round(disk.used / (1024 ** 3), 2),
                'total_gb': round(disk.total / (1024 ** 3), 2),
                'status': 'normal' if disk.percent < 80 else 'high',
            },
            'network': {
                'bytes_sent': net_io.bytes_sent,
                'bytes_recv': net_io.bytes_recv,
                'status': 'active',
            },
        }
    # Demo fallback
    cpu_pct = random.randint(25, 65)
    mem_pct = random.randint(45, 80)
    return {
        'cpu': {'percent': cpu_pct, 'cores': 4, 'status': 'normal'},
        'memory': {'percent': mem_pct, 'used_gb': 6.4, 'total_gb': 16.0,
                   'status': 'normal'},
        'disk': {'percent': 52, 'used_gb': 256.0, 'total_gb': 512.0,
                 'status': 'normal'},
        'network': {'bytes_sent': 12_345_678, 'bytes_recv': 23_456_789,
                    'status': 'active'},
    }


# ============================================
# Dashboard endpoints
# ============================================

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'cmm_available': CMM_AVAILABLE,
        'demo_mode': not CMM_AVAILABLE,
        'psutil_available': PSUTIL_AVAILABLE,
        'available_cores': sorted(CMM_CORES.keys()),
        'core_errors': CMM_CORE_ERRORS,
        'timestamp': datetime.now().isoformat(),
    })


_CORE_DESCRIPTIONS = {
    'intelligence': ('نواة الذكاء',  'معالجة البيانات وتحليل الأنماط'),
    'encryption':   ('نواة التشفير', 'تشفير وفك تشفير البيانات'),
    'protection':   ('نواة الحماية', 'كشف التهديدات والحماية الاستباقية'),
    'performance':  ('نواة الأداء',  'تحسين الموارد والأداء'),
}


def _core_card(core_id: str) -> dict:
    """Build a dashboard card for `core_id`. Uses real `get_status()` when
    the core is loaded; falls back to demo data otherwise."""
    name, description = _CORE_DESCRIPTIONS[core_id]
    instance = CMM_CORES.get(core_id)
    if instance is None:
        return {
            'id': core_id,
            'name': name,
            'status': 'demo',
            'performance': random.randint(82, 99),
            'lastUpdate': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'description': description,
            'demo': True,
        }

    try:
        status = instance.get_status() if hasattr(instance, 'get_status') else {}
    except Exception:  # pragma: no cover — defensive
        status = {}

    perf = _derive_core_performance(core_id, status)
    return {
        'id': core_id,
        'name': name,
        'status': 'active' if status.get('initialized') else 'inactive',
        'performance': perf,
        'lastUpdate': status.get('last_updated') or
                      datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'description': description,
        'demo': False,
        # Compact snapshot of the core's real metrics for advanced UIs.
        'metrics': _summarize_core_status(status),
    }


def _derive_core_performance(core_id: str, status: dict) -> int:
    """Map a core's heterogeneous `get_status()` payload to a single 0-100
    performance number for the dashboard card."""
    metrics = status.get('metrics') or {}
    if core_id == 'encryption':
        # Encryption has no live perf gauge yet — anchor on cache hit rate.
        total = metrics.get('total_encryptions') or 0
        cache_hits = metrics.get('cache_hits') or 0
        if total:
            return max(75, min(100, 80 + int(20 * cache_hits / total)))
        return 95
    if core_id == 'performance':
        cache = status.get('cache_metrics') or {}
        hit_rate = cache.get('hit_rate') or 0
        return max(75, min(100, 80 + int(20 * hit_rate)))
    if core_id == 'protection':
        threat = status.get('current_threat_level') or 'low'
        return {'low': 95, 'medium': 80, 'high': 65, 'critical': 50}.get(threat, 90)
    if core_id == 'intelligence':
        return 95 if status.get('initialized') else 80
    return 90


def _summarize_core_status(status: dict) -> dict:
    """Pick a small, JSON-friendly subset of a core's status."""
    keep = ('initialized', 'monitoring_active', 'patterns_stored',
            'active_keys', 'cache_size', 'current_threat_level',
            'security_events_count', 'anomaly_events_count', 'baseline_established',
            'server_count', 'cache_size_mb', 'iteration_count')
    out = {}
    for k in keep:
        if k in status:
            v = status[k]
            if isinstance(v, (str, int, float, bool)) or v is None:
                out[k] = v
    return out


@app.route('/api/status', methods=['GET'])
def get_system_status():
    """Get real-time system status used by the React dashboard."""
    cores = [_core_card(cid) for cid in
             ('intelligence', 'encryption', 'protection', 'performance')]

    resources = _resource_metrics()

    stats = {
        'activeProcesses': random.randint(12, 22),
        'securityLevel': random.randint(82, 96),
        'threatsBlocked': random.randint(20, 40),
        'processingRate': f"{round(random.uniform(0.9, 1.6), 1)} جيجابايت/ساعة",
        'memoryUsage': resources['memory']['percent'],
        'cpuUsage': resources['cpu']['percent'],
    }

    storage_summary = (
        CMM_STORAGE.stats() if CMM_STORAGE is not None else {'enabled': False}
    )
    if CMM_STORAGE is not None:
        storage_summary['enabled'] = True

    return _ok({
        'cores': cores,
        'stats': stats,
        'resources': resources,
        'demo_mode': not CMM_AVAILABLE,
        'available_cores': sorted(CMM_CORES.keys()),
        'core_errors': CMM_CORE_ERRORS,
        'storage': storage_summary,
    })


@app.route('/api/cores/<core_id>/status', methods=['GET'])
def get_core_status(core_id):
    """Return the full, raw `get_status()` payload for a single core."""
    instance = CMM_CORES.get(core_id)
    if instance is None:
        return _fail(f"Core '{core_id}' is not available "
                     f"(reason: {CMM_CORE_ERRORS.get(core_id, 'unknown')})", 404)
    try:
        status = instance.get_status() if hasattr(instance, 'get_status') else {}
    except Exception as e:  # pragma: no cover
        return _fail(str(e), 500)
    return _ok(status)


@app.route('/api/performance/metrics', methods=['GET'])
def get_performance_metrics():
    """Real-time performance metrics."""
    try:
        return _ok(_resource_metrics())
    except Exception as e:  # pragma: no cover - defensive
        return _fail(str(e), 500)


# ============================================
# Encryption endpoints (real Fernet round-trip)
# ============================================

@app.route('/api/encryption/encrypt', methods=['POST'])
def encrypt_data():
    """Encrypt arbitrary text using Fernet (AES-128-CBC + HMAC-SHA256)."""
    payload = request.get_json(silent=True) or {}
    data = payload.get('data', '')
    algorithm = payload.get('algorithm', 'AES-256-GCM')

    if not isinstance(data, str) or not data:
        return _fail('No data provided')

    try:
        token = _fernet.encrypt(data.encode('utf-8')).decode('ascii')
        return _ok({
            'original_length': len(data),
            'encrypted_data': token,
            # The label we report to the UI; the underlying primitive is Fernet.
            'algorithm': algorithm,
            'cipher_primitive': 'Fernet (AES-128-CBC + HMAC-SHA256)',
        })
    except Exception as e:  # pragma: no cover
        return _fail(str(e), 500)


@app.route('/api/encryption/decrypt', methods=['POST'])
def decrypt_data():
    """Decrypt a Fernet token produced by /api/encryption/encrypt."""
    payload = request.get_json(silent=True) or {}
    token = payload.get('data', '')
    algorithm = payload.get('algorithm', 'AES-256-GCM')

    if not isinstance(token, str) or not token:
        return _fail('No data provided')

    try:
        plaintext = _fernet.decrypt(token.encode('ascii')).decode('utf-8')
    except InvalidToken:
        return _fail('Invalid or tampered ciphertext (decryption failed)', 400)
    except Exception as e:  # pragma: no cover
        return _fail(str(e), 500)

    return _ok({
        'decrypted_data': plaintext,
        'algorithm': algorithm,
        'cipher_primitive': 'Fernet (AES-128-CBC + HMAC-SHA256)',
    })


# ============================================
# Security endpoints
# ============================================

_THREAT_TYPES = [
    'محاولة اختراق SQL', 'هجوم DDoS', 'برمجية خبيثة',
    'محاولة تصيد', 'نشاط مشبوه', 'محاولة Brute Force',
]
_SEVERITIES = ['low', 'medium', 'high', 'critical']
_STATUSES = ['blocked', 'investigating', 'resolved']


@app.route('/api/security/scan', methods=['POST'])
def security_scan():
    """Generate a (demo) realistic security scan result.

    When the Protection core's NSL-KDD model is loaded, augments the demo
    threats with the model's verdict on the current request payload (or a
    benign feature vector by default) so the dashboard always reflects a
    *real* ML signal alongside the demo records.
    """
    threats = []
    for i in range(random.randint(3, 6)):
        ts = (datetime.now() - timedelta(minutes=random.randint(1, 120))) \
            .strftime('%Y-%m-%d %H:%M:%S')
        threats.append({
            'id': str(i + 1),
            'timestamp': ts,
            'type': random.choice(_THREAT_TYPES),
            'severity': random.choice(_SEVERITIES),
            'source': f"{random.randint(10, 250)}.{random.randint(0, 250)}."
                      f"{random.randint(0, 250)}.{random.randint(0, 250)}",
            'action': 'تم الحظر تلقائياً',
            'status': random.choice(_STATUSES),
        })

    ml_verdict = None
    protection = CMM_CORES.get('protection')
    if protection is not None and hasattr(protection, 'predict_anomaly_ml'):
        # Optional: caller can pass a `features` dict in the body to test the
        # ML detector against arbitrary NSL-KDD feature vectors.
        body = request.get_json(silent=True) or {}
        features = body.get('features') if isinstance(body.get('features'), dict) \
            else _benign_feature_vector()
        try:
            ml_verdict = protection.predict_anomaly_ml(features)
        except Exception as e:  # pragma: no cover - defensive
            ml_verdict = {'error': str(e), 'model_loaded': False}
        if ml_verdict.get('is_anomaly'):
            threats.insert(0, {
                'id': 'ml-1',
                'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                'type': 'شذوذ كشفه نموذج ML (NSL-KDD)',
                'severity': 'high' if ml_verdict.get('confidence', 0) > 0.6 else 'medium',
                'source': 'ML/IsolationForest',
                'action': 'تم الإبلاغ',
                'status': 'investigating',
                'ml_score': ml_verdict.get('anomaly_score'),
                'ml_confidence': ml_verdict.get('confidence'),
            })

    return _ok({
        'threats_detected': len(threats),
        'threats': threats,
        'scan_time': datetime.now().isoformat(),
        'security_level': f"{random.randint(80, 96)}%",
        'ml': ml_verdict,
    })


def _benign_feature_vector() -> dict:
    """Default feature vector representing a normal HTTP-like flow.

    Used when /api/security/scan is called without a `features` body so we
    can still exercise the model. Tuned to be confidently classified as
    normal by the NSL-KDD-trained IsolationForest.
    """
    return {
        'duration': 0, 'protocol_type': 'tcp', 'service': 'http', 'flag': 'SF',
        'src_bytes': 232, 'dst_bytes': 8153, 'land': 0, 'wrong_fragment': 0,
        'urgent': 0, 'hot': 0, 'num_failed_logins': 0, 'logged_in': 1,
        'num_compromised': 0, 'root_shell': 0, 'su_attempted': 0, 'num_root': 0,
        'num_file_creations': 0, 'num_shells': 0, 'num_access_files': 0,
        'num_outbound_cmds': 0, 'is_host_login': 0, 'is_guest_login': 0,
        'count': 5, 'srv_count': 5, 'serror_rate': 0.0, 'srv_serror_rate': 0.0,
        'rerror_rate': 0.0, 'srv_rerror_rate': 0.0, 'same_srv_rate': 1.0,
        'diff_srv_rate': 0.0, 'srv_diff_host_rate': 0.0, 'dst_host_count': 30,
        'dst_host_srv_count': 255, 'dst_host_same_srv_rate': 1.0,
        'dst_host_diff_srv_rate': 0.0, 'dst_host_same_src_port_rate': 0.03,
        'dst_host_srv_diff_host_rate': 0.04, 'dst_host_serror_rate': 0.0,
        'dst_host_srv_serror_rate': 0.0, 'dst_host_rerror_rate': 0.0,
        'dst_host_srv_rerror_rate': 0.0,
    }


@app.route('/api/protection/predict', methods=['POST'])
def protection_predict():
    """Run the Protection core's NSL-KDD model against a feature dict.

    Body: {"features": {...NSL-KDD feature dict...}}
    Returns: {is_anomaly, anomaly_score, confidence, decision_function, model_loaded}
    """
    protection = CMM_CORES.get('protection')
    if protection is None:
        return _fail("Protection core not loaded", 503)
    if not hasattr(protection, 'predict_anomaly_ml'):
        return _fail("ML predict not wired in this protection core", 501)

    payload = request.get_json(silent=True) or {}
    features = payload.get('features')
    if not isinstance(features, dict):
        return _fail("Body must include a 'features' object")
    try:
        result = protection.predict_anomaly_ml(features)
    except Exception as e:  # pragma: no cover
        return _fail(str(e), 500)
    return _ok(result)


@app.route('/api/protection/status', methods=['GET'])
def protection_status():
    """Return the Protection core's full status incl. ML model details."""
    protection = CMM_CORES.get('protection')
    if protection is None:
        return _fail("Protection core not loaded", 503)
    try:
        status = protection.get_status()
    except Exception as e:  # pragma: no cover
        return _fail(str(e), 500)
    return _ok(status)


@app.route('/api/protection/anomalies', methods=['GET'])
def protection_anomalies():
    """Return persisted anomaly events (newest first)."""
    if CMM_STORAGE is None:
        return _fail("Persistence unavailable", 503)
    try:
        limit = max(1, min(int(request.args.get('limit', 20)), 500))
    except (TypeError, ValueError):
        limit = 20
    events = CMM_STORAGE.list_anomalies(limit=limit)
    return _ok({
        'total': CMM_STORAGE.count_anomalies(),
        'limit': limit,
        'events': events,
        'returned_count': len(events),
    })


@app.route('/api/intelligence/patterns', methods=['GET'])
def intelligence_patterns():
    """Return persisted pattern signatures (most recently seen first)."""
    if CMM_STORAGE is None:
        return _fail("Persistence unavailable", 503)
    try:
        limit = max(1, min(int(request.args.get('limit', 50)), 1000))
    except (TypeError, ValueError):
        limit = 50
    rows = CMM_STORAGE.list_patterns(limit=limit)
    return _ok({
        'total': CMM_STORAGE.count_patterns(),
        'limit': limit,
        'patterns': rows,
        'returned_count': len(rows),
    })


@app.route('/api/storage/stats', methods=['GET'])
def storage_stats():
    """Compact summary of the SQLite storage backing the cores."""
    if CMM_STORAGE is None:
        return _ok({'enabled': False})
    stats = CMM_STORAGE.stats()
    stats['enabled'] = True
    return _ok(stats)


# ============================================
# Settings & system control
# ============================================

# Defaults applied at boot; overridden by any rows already persisted in
# CMMStorage.load_settings() below. Updates land in both this dict (hot read
# path) and the SQLite `settings` table (so they survive a restart).
_SETTINGS = {
    'systemName': 'CryptoMind Matrix',
    'sessionTimeout': 30,
    'logLevel': 'info',
    'maxConnections': 100,
    'notificationsEnabled': True,
    'soundEnabled': True,
    'autoBackup': True,
    'backupInterval': 'daily',
}

# Hydrate settings from SQLite on boot — only known keys are restored, so a
# stale row from an older release can't inject an unknown key.
if CMM_STORAGE is not None:
    try:
        _persisted = CMM_STORAGE.load_settings()
        for _k, _v in _persisted.items():
            if _k in _SETTINGS:
                _SETTINGS[_k] = _v
    except Exception as _se:  # pragma: no cover
        print(f"⚠️ settings rehydrate failed: {_se}")


@app.route('/api/settings', methods=['GET'])
def get_settings():
    return _ok(_SETTINGS)


@app.route('/api/settings/update', methods=['POST'])
def update_settings():
    payload = request.get_json(silent=True) or {}
    if not isinstance(payload, dict):
        return _fail('Invalid settings payload')
    # Only allow known keys; collect them so we persist exactly what we apply.
    accepted: dict = {}
    for key, value in payload.items():
        if key in _SETTINGS:
            _SETTINGS[key] = value
            accepted[key] = value
    if accepted and CMM_STORAGE is not None:
        try:
            CMM_STORAGE.save_settings(accepted)
        except Exception as e:  # pragma: no cover
            print(f"⚠️ settings persist failed: {e}")
    return _ok({
        'message': 'تم حفظ الإعدادات بنجاح',
        'settings': _SETTINGS,
        'persisted': CMM_STORAGE is not None,
    })


@app.route('/api/system/restart', methods=['POST'])
def restart_system():
    """Demo restart endpoint — does not actually restart the process."""
    return _ok({
        'message': 'تم إصدار أمر إعادة التشغيل (وضع Demo)',
        'demo_mode': not CMM_AVAILABLE,
    })


# ============================================
# Run server
# ============================================

if __name__ == '__main__':
    debug_flag = os.environ.get('FLASK_DEBUG', '0') == '1'
    host = os.environ.get('FLASK_HOST', '127.0.0.1')
    port = int(os.environ.get('FLASK_PORT', '5000'))

    print('=' * 60)
    print('🚀 CryptoMind Matrix API Server')
    print('=' * 60)
    print(f'📡 Listening on http://{host}:{port}')
    if CMM_CORES:
        print(f'🔧 CMM cores loaded: {", ".join(sorted(CMM_CORES.keys()))}')
    else:
        print('🔧 CMM cores: none loaded (demo mode for /api/status)')
    if CMM_CORE_ERRORS:
        for _name, _err in CMM_CORE_ERRORS.items():
            print(f'   ! {_name}: {_err}')
    print(f'🐛 debug={debug_flag}  (set FLASK_DEBUG=1 to enable)')
    print(f'🌐 Allowed CORS origins: {_default_origins}')
    if _API_KEY_AUTOGEN:
        print('⚠️  CMM_API_KEY env var not set — generated a one-shot key for')
        print('    this run. Set CMM_API_KEY=<value> in env to keep a stable key.')
        print(f'    Current API key: {_API_KEY}')
    else:
        print('🔐 X-API-Key auth: enabled (loaded from CMM_API_KEY env var)')
    print('=' * 60)

    app.run(host=host, port=port, debug=debug_flag)
