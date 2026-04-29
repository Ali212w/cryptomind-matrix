# CryptoMind Matrix (CMM)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

نظام تشفير وحماية متكامل، يتألف من ثلاثة مكوّنات:

1. **Backend (Python)** — نواة CMM + خادم Flask API.
2. **Dashboard (React + TypeScript + Vite)** — لوحة تحكم تتصل بـ Flask API.
3. **موقع تحميل (HTML/CSS/JS)** — صفحة هبوط ثابتة لتنزيل النظام.

> ⚠️ **حالة المشروع:** demo / تطوير. الإعدادات لا تُحفَظ بشكل دائم (in-memory).
> أحداث الشذوذ والـ patterns تُحفَظ الآن في SQLite (`cmm.db` — راجع قسم
> *التخزين الدائم* أدناه). هناك مصادقة بسيطة عبر `X-API-Key` (راجع قسم
> الأمان) لكنها للتطوير المحلي فقط. لا تستخدمه في الإنتاج بدون مراجعة
> الملاحظات الأمنية في نهاية هذا الملف.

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
| `CMM_API_KEY` | (يُولَّد) | مفتاح المصادقة المطلوب في ترويسة `X-API-Key`. إن لم يُحدَّد يولّد الخادم مفتاحاً عشوائياً ويطبعه عند الإقلاع. |

### 3) تشغيل الـ Dashboard

في طرفية أخرى:

```bash
cd cryptomind-matrix-dashboard
cp .env.example .env        # يضع VITE_API_BASE_URL=http://localhost:5000
# ضع المفتاح في .env (انسخه من سطر "Current API key" الذي يطبعه الخادم،
# أو اضبط CMM_API_KEY في environment الخادم وضع نفس القيمة هنا):
#   VITE_API_KEY=<your-key>
pnpm install
pnpm dev                    # http://localhost:5173
```

تأكّد أن `VITE_API_BASE_URL` في `.env` يطابق عنوان الـ Flask API و
`VITE_API_KEY` يطابق `CMM_API_KEY` في الخادم. إذا لم يتطابقا، كل
طلبات الـ API ستفشل بـ HTTP 401 وستظهر شارة "وضع غير متصل".

### 4) التحقق

افتح `http://localhost:5173` — يجب أن تشاهد شارة **"متصل بالخادم"** خضراء في
الزاوية اليمنى العلوية. لو لم يكن الـ Backend يعمل، تظهر شارة **"وضع غير
متصل"** ويعرض الـ dashboard بيانات تجريبية محلية.

اختبارات سريعة من سطر الأوامر:

```bash
# /api/health عام (لا يحتاج مفتاحاً):
curl http://127.0.0.1:5000/api/health

# باقي الـ endpoints تتطلّب X-API-Key:
export CMM_API_KEY=<value-from-server-startup-or-your-env>
curl -H "X-API-Key: $CMM_API_KEY" http://127.0.0.1:5000/api/status

# تشفير/فك تشفير حقيقي round-trip:
TOKEN=$(curl -s -X POST http://127.0.0.1:5000/api/encryption/encrypt \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $CMM_API_KEY" \
  -d '{"data":"hello"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['encrypted_data'])")
curl -s -X POST http://127.0.0.1:5000/api/encryption/decrypt \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $CMM_API_KEY" \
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
| POST   | `/api/security/scan`       | فحص أمني (يدمج تنبؤ نموذج ML الحقيقي عند توفّره) |
| GET    | `/api/protection/status`   | الحالة الكاملة لنواة الحماية + ميتركس النموذج المدرَّب |
| POST   | `/api/protection/predict`  | تشغيل النموذج على feature vector بصيغة NSL-KDD |
| GET    | `/api/protection/anomalies` | استعراض الأحداث الشاذة المحفوظة في DB |
| GET    | `/api/intelligence/patterns` | استعراض الـ patterns المحفوظة في DB |
| GET    | `/api/storage/stats`       | معلومات الـ SQLite (الحجم، الأعداد، المسار) |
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
- **المصادقة:** كل الـ endpoints (عدا `/api/health` و OPTIONS preflight)
  تتطلّب ترويسة `X-API-Key`. القيمة من `CMM_API_KEY` env var. إذا لم تُحدَّد
  يولّد الخادم مفتاحاً ويطبعه — هذا للتطوير المحلي فقط، لا تعتمد عليه في
  الإنتاج. قارن المفاتيح بـ `hmac.compare_digest` لتجنّب timing attacks.
  لإنتاج جدّي: ضع reverse proxy + auth أقوى (JWT / mTLS / OAuth).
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

## 💾 التخزين الدائم (SQLite)

تستخدم النواة الآن SQLite لحفظ حالة قابلة للاسترجاع بعد إعادة التشغيل:

| الجدول | المحتوى |
|--------|---------|
| `patterns` | تواقيع الـ patterns + عدد التكرارات + first/last seen |
| `anomaly_events` | كل حدث شذوذ كشفه نموذج ML (الوقت، الـ score، الـ confidence، الـ features) |

ملف الـ DB افتراضياً عند `cmm.db` في جذر المستودع. غيّره عبر متغيّر البيئة
`CMM_DB_PATH` (مفيد مع Docker volumes). الملف **مستثنى من git** ويُولَّد
تلقائياً عند بدء أول تشغيل.

```bash
# عرض الإحصائيات
curl -H "X-API-Key: $CMM_API_KEY" http://127.0.0.1:5000/api/storage/stats

# عرض آخر 20 حدث شذوذ
curl -H "X-API-Key: $CMM_API_KEY" \
  http://127.0.0.1:5000/api/protection/anomalies?limit=20

# عرض الـ patterns
curl -H "X-API-Key: $CMM_API_KEY" \
  http://127.0.0.1:5000/api/intelligence/patterns?limit=50

# فحص الـ DB يدوياً (sqlite3 مدمج في توزيعات Linux/macOS)
sqlite3 cmm.db "SELECT COUNT(*) FROM anomaly_events;"
sqlite3 cmm.db "SELECT signature, occurrences FROM patterns ORDER BY last_seen DESC LIMIT 10;"
```

**ضمانات التزامن:** الـ wrapper يستخدم WAL journal mode + per-instance
RLock، فالقراءات (مثل polling من الـ dashboard) لا تحجز الكتابات. كل
العمليات best-effort — فشل الـ DB لا يُسقط التنبؤ بل يُسجَّل warning فقط.

> 💡 ملاحظة: الإعدادات (`/api/settings`) ما زالت in-memory في هذا الإصدار.
> توسيع الـ persistence ليشملها قابل للإضافة لاحقاً.

---

## 🤖 نموذج كشف الشذوذ (ML — IsolationForest على NSL-KDD)

نواة الحماية (`ProtectionCore`) تحوي الآن نموذج Anomaly Detection فعلياً
**مدرَّباً** على [NSL-KDD](https://www.unb.ca/cic/datasets/nsl.html) (نسخة
محسَّنة من KDD Cup 1999، معيار قياسي في أبحاث IDS).

### الميتركس على test set

| المقياس | القيمة |
|---------|--------|
| Precision | 0.93 |
| Recall    | 0.73 |
| F1        | 0.82 |
| ROC AUC   | 0.94 |
| Train time | <1 ثانية |
| حجم النموذج | 373 KB |

> اخترنا precision عالية (`contamination=0.1`) عمداً: عندما يقول النموذج
> "شذوذ" فهو يكون موثوقاً (false positives قليلة)، على حساب recall أقل.
> هذا الاختيار مناسب لكشف يثق به المستخدم وليس "ينبح" على كل شيء.

النموذج (`IsolationForest`) **غير مُشرَف** — يُدرَّب على البيانات الطبيعية
فقط ويصنّف أي شيء بعيد عنها كـ anomaly. هذا أنسب لكشف هجمات لم نشهدها من
قبل (zero-day-like) من نموذج تصنيفي يقتصر على هجمات معروفة.

### إعادة التدريب

```bash
# 1) تنزيل البيانات (~22 MB) — تُستثنى من git
bash scripts/download_nsl_kdd.sh

# 2) تثبيت تبعيات النواة
pip install -r code/cmm_system/requirements.txt

# 3) التدريب — يُنتج models/protection_model.joblib + protection_metrics.json
python scripts/train_protection_model.py
```

النموذج المُدرَّب **يُلتزم في git** (تحت `models/`) ليعمل الـ backend مباشرة
بعد `git clone` بدون الحاجة لإعادة تدريب.

### تجربة النموذج عبر الـ API

```bash
# تنبؤ على flow طبيعي (HTTP successful)
curl -sX POST -H "X-API-Key: $CMM_API_KEY" -H "Content-Type: application/json" \
  -d '{"features":{"protocol_type":"tcp","service":"http","flag":"SF",
       "src_bytes":232,"dst_bytes":8153,"logged_in":1,"count":5,
       "same_srv_rate":1.0,"dst_host_count":30,"dst_host_srv_count":255}}' \
  http://127.0.0.1:5000/api/protection/predict
# → {"is_anomaly": false, "confidence": 0.16, ...}

# تنبؤ على هجوم SYN flood (نمط Neptune)
curl -sX POST -H "X-API-Key: $CMM_API_KEY" -H "Content-Type: application/json" \
  -d '{"features":{"protocol_type":"tcp","service":"private","flag":"S0",
       "count":511,"srv_count":511,"serror_rate":1.0,"srv_serror_rate":1.0,
       "dst_host_serror_rate":1.0,"dst_host_srv_serror_rate":1.0}}' \
  http://127.0.0.1:5000/api/protection/predict
# → {"is_anomaly": true, "confidence": 1.0, ...}
```

### حدود النموذج (مهم)

- **NSL-KDD يعود إلى 1999** ولا يعكس هجمات 2026 الحديثة (HTTP/2 smuggling،
  serverless attacks، إلخ). النموذج يصلح للديمو وللتدريب البحثي، **ليس
  لـ production IDS** بدون تدريب على بياناتك الفعلية.
- النموذج يكتشف **شذوذاً إحصائياً** فقط — ليس تصنيف نوع الهجوم.
- F1=0.86 على test set ≠ F1 على بياناتك. أعد التدريب على بيانات مماثلة
  لبيئتك.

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

هذا المشروع مرخّص تحت **[Apache License 2.0](LICENSE)**.

```
Copyright 2026 Ali (Ali212w) <alshrfy088@gmail.com>

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0
```

ملخّص ما تستطيعه (هذا ليس استشارة قانونية — راجع نص الترخيص الكامل):

- ✅ استخدامه تجارياً ومجتمعياً.
- ✅ تعديله وإعادة توزيعه (مع ذكر التغييرات بوضوح).
- ✅ دمجه في مشاريع مغلقة المصدر، شرط الإبقاء على إشعار الحقوق وملف `LICENSE`.
- 🛡️ Apache-2.0 يمنح حماية صريحة من براءات الاختراع: من يساهم بكود يمنحك ضمناً
  ترخيصاً لاستخدام أي براءة اختراع مرتبطة به.
- ❌ لا ضمانات — البرنامج يُقدَّم "كما هو".

### إسناد البيانات (Data Attribution)

نموذج `IsolationForest` في `code/cmm_system/core/protection/` مُدرَّب على
**NSL-KDD** الموزَّع من معهد كندا للأمن السيبراني بجامعة New Brunswick:
<https://www.unb.ca/cic/datasets/nsl.html>.

عند الاستخدام الأكاديمي، يُرجى الاستشهاد بـ:

> M. Tavallaee, E. Bagheri, W. Lu, and A. A. Ghorbani, *"A Detailed Analysis of
> the KDD CUP 99 Data Set,"* in Proc. 2nd IEEE Symp. on Computational
> Intelligence for Security and Defense Applications (CISDA), 2009.

ترخيص الـ dataset مستقل عن Apache-2.0؛ راجع موقع UNB لشروط الاستخدام التفصيلية
قبل أي إعادة توزيع للبيانات نفسها (الكود + النموذج المُدرَّب لا يتأثران بترخيص
البيانات لكونهما عملاً مشتقاً اعتيادياً).

تفاصيل إضافية في ملف [`NOTICE`](NOTICE).
