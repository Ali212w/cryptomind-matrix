# CryptoMind Matrix (CMM)

نظام تشفير وحماية متكامل، يتألف من ثلاثة مكوّنات:

1. **Backend (Python)** — نواة CMM + خادم Flask API.
2. **Dashboard (React + TypeScript + Vite)** — لوحة تحكم تتصل بـ Flask API.
3. **موقع تحميل (HTML/CSS/JS)** — صفحة هبوط ثابتة لتنزيل النظام.

> ⚠️ **حالة المشروع:** demo / تطوير. لا يحتوي على مصادقة (authentication)
> ولا تخزين دائم للإعدادات. لا تستخدمه في الإنتاج بدون مراجعة الملاحظات
> الأمنية في نهاية هذا الملف.

---

## 🏗️ بنية المشروع

```
cryptomind-matrix/
├── api_server.py              # خادم Flask API (يربط الـ dashboard بنواة CMM)
├── code/cmm_system/           # نواة CMM (Python)
│   ├── cmm_main.py            # نقطة الدخول الرئيسية للنواة
│   ├── core/                  # 4 نوى: intelligence, encryption, protection, performance
│   ├── config.py
│   └── requirements.txt
├── cryptomind-matrix-dashboard/  # لوحة تحكم React + Vite
│   ├── src/
│   │   ├── lib/api.ts         # API client الموحّد
│   │   ├── components/dashboard/
│   │   └── data/mockData.ts   # بيانات احتياطية حين يكون الخادم غير متصل
│   ├── .env.example
│   └── package.json
├── cmm_download_website/      # موقع تحميل ثابت
│   └── sync_public.sh         # ينسخ code/cmm_system/ + docs/ إلى public/ قبل النشر
├── docs/                      # دلائل ومراجع عربية/إنجليزية
└── run_system_example.py      # مثال CLI لتشغيل النواة محلياً
```

> ملاحظة: `cmm_download_website/public/` لا يُلتزم في git — هو ناتج تشغيل
> `cmm_download_website/sync_public.sh` الذي يأخذ نسخة من `code/cmm_system/`
> (المصدر الوحيد للحقيقة). شغّل السكربت قبل أي نشر.

---

## 🚀 التشغيل المحلي (Backend + Frontend معاً)

### 1) متطلبات

- Python ≥ 3.10
- Node.js ≥ 18
- pnpm ≥ 8 (أو npm)

### 2) تشغيل الـ Backend

```bash
# (اختياري) بيئة افتراضية
python3 -m venv .venv && source .venv/bin/activate

# تثبيت الحد الأدنى من المتطلبات للـ API
pip install flask flask-cors cryptography psutil

# لتشغيل النواة الكاملة (يضم numpy/sklearn/pandas/...):
# pip install -r code/cmm_system/requirements.txt
# عند توفّر هذه الحزم يحمّل api_server.py النوى الفعلية ويعرض حالتها
# الحقيقية في /api/status (بدل demo data). إن غابت الحزم يستمر في
# العمل في وضع demo.

# تشغيل الخادم
python api_server.py
# يستمع افتراضياً على http://127.0.0.1:5000
```

متغيرات البيئة المتاحة:

| المتغير | الافتراضي | الوصف |
|---------|-----------|--------|
| `FLASK_HOST` | `127.0.0.1` | عنوان الربط |
| `FLASK_PORT` | `5000` | المنفذ |
| `FLASK_DEBUG` | `0` | اضبطه `1` لتفعيل الـ Werkzeug debugger (للتطوير فقط) |
| `FRONTEND_ORIGIN` | (فارغ) | إضافة origin إضافي لقائمة CORS |

### 3) تشغيل الـ Dashboard

في طرفية أخرى:

```bash
cd cryptomind-matrix-dashboard
cp .env.example .env        # يضع VITE_API_BASE_URL=http://localhost:5000
pnpm install
pnpm dev                    # http://localhost:5173
```

تأكّد أن `VITE_API_BASE_URL` في `.env` يطابق عنوان الـ Flask API.

### 4) التحقق

افتح `http://localhost:5173` — يجب أن تشاهد شارة **"متصل بالخادم"** خضراء في
الزاوية اليمنى العلوية. لو لم يكن الـ Backend يعمل، تظهر شارة **"وضع غير
متصل"** ويعرض الـ dashboard بيانات تجريبية محلية.

اختبارات سريعة من سطر الأوامر:

```bash
curl http://127.0.0.1:5000/api/health
curl http://127.0.0.1:5000/api/status

# تشفير/فك تشفير حقيقي round-trip:
TOKEN=$(curl -s -X POST http://127.0.0.1:5000/api/encryption/encrypt \
  -H "Content-Type: application/json" \
  -d '{"data":"hello"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['encrypted_data'])")
curl -s -X POST http://127.0.0.1:5000/api/encryption/decrypt \
  -H "Content-Type: application/json" \
  -d "{\"data\":\"$TOKEN\"}"
```

---

## 📡 Flask API endpoints

| Method | Path | الوظيفة |
|--------|------|---------|
| GET    | `/api/health`              | فحص حياة الخادم |
| GET    | `/api/status`              | حالة النوى + الإحصائيات + الموارد |
| GET    | `/api/cores/<id>/status`   | الحالة الكاملة لنواة محددة (`encryption`/`intelligence`/`protection`/`performance`) |
| GET    | `/api/performance/metrics` | CPU / RAM / Disk / Network |
| POST   | `/api/encryption/encrypt`  | تشفير نص (Fernet) |
| POST   | `/api/encryption/decrypt`  | فك تشفير نص (Fernet) |
| POST   | `/api/security/scan`       | فحص أمني (demo) |
| GET    | `/api/settings`            | جلب الإعدادات |
| POST   | `/api/settings/update`     | تحديث الإعدادات |
| POST   | `/api/system/restart`      | محاكاة إعادة تشغيل |

كل الـ endpoints (عدا `/api/health`) ترجع المغلّف المعياري:

```json
{ "success": true, "data": { ... }, "timestamp": "ISO-8601" }
```

---

## 🔐 ملاحظات أمنية مهمّة

في وضع Demo الحالي:

- **التشفير:** يُستخدم Fernet (AES-128-CBC + HMAC-SHA256) من مكتبة
  `cryptography`. مفتاح Fernet يُولَّد عشوائياً عند بدء كل عملية، أي
  إعادة تشغيل الخادم تُبطل الـ tokens السابقة. في الإنتاج: استخدم secrets
  manager + key rotation.
- **لا توجد مصادقة (authentication)** على أي endpoint. أضف JWT/API Keys قبل
  أي نشر.
- **CORS** مقيّد افتراضياً لـ `localhost:5173/4173`. وسّعه عبر
  `FRONTEND_ORIGIN` إن لزم.
- **`debug` يساوي False** افتراضياً. لا تشغّل `FLASK_DEBUG=1` على واجهة
  عامة — تفعيل الـ Werkzeug debugger يعرّضك لـ RCE.
- **خادم Flask المدمج (Werkzeug)** للتطوير فقط؛ في الإنتاج استخدم
  `gunicorn`/`uwsgi` خلف Nginx.

لقائمة كاملة بالملاحظات (تشمل الـ frontend والـ backend والازدواج بين
`code/` و `cmm_download_website/public/`)، راجع تقرير الفحص الذي أنشأه
Devin في جلسة سابقة.

---

## 🧪 تشغيل النواة كـ CLI

```bash
python run_system_example.py
```

أو الاختبار السريع:

```bash
python test_cmm.py
```

---

## 📜 الترخيص

(لم يُحدَّد بعد — أضف `LICENSE` قبل النشر العام.)
