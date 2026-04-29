import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Shield, Bell, Database, Download, Upload, Save, Power, RotateCcw } from 'lucide-react';
import { api, ApiError } from '../../lib/api';

export default function SystemSettings() {
  const [systemName, setSystemName] = useState('CryptoMind Matrix');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);
  const [backupInterval, setBackupInterval] = useState('daily');
  const [logLevel, setLogLevel] = useState('info');
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [maxConnections, setMaxConnections] = useState(100);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<
    { type: 'success' | 'error'; text: string } | null
  >(null);

  // Load existing settings from the backend on mount.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const settings = await api.getSettings();
        if (cancelled) return;
        setSystemName(settings.systemName);
        setNotificationsEnabled(settings.notificationsEnabled);
        setSoundEnabled(settings.soundEnabled);
        setAutoBackup(settings.autoBackup);
        setBackupInterval(settings.backupInterval);
        setLogLevel(settings.logLevel);
        setSessionTimeout(settings.sessionTimeout);
        setMaxConnections(settings.maxConnections);
      } catch {
        // Backend unavailable — keep defaults silently.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveSettings = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      await api.updateSettings({
        systemName,
        notificationsEnabled,
        soundEnabled,
        autoBackup,
        backupInterval,
        logLevel,
        sessionTimeout,
        maxConnections,
      });
      setStatusMessage({ type: 'success', text: 'تم حفظ الإعدادات بنجاح' });
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'خطأ غير متوقع';
      setStatusMessage({ type: 'error', text: `فشل حفظ الإعدادات: ${msg}` });
    } finally {
      setBusy(false);
    }
  };

  const handleExportConfig = () => {
    const config = {
      systemName,
      notificationsEnabled,
      soundEnabled,
      autoBackup,
      backupInterval,
      logLevel,
      sessionTimeout,
      maxConnections,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cmm-config.json';
    a.click();
    alert('تم تصدير إعدادات النظام');
  };

  const handleBackup = () => {
    alert('جاري إنشاء نسخة احتياطية...\nتم إنشاء نسخة احتياطية بنجاح\nالحجم: 2.3 جيجابايت');
  };

  const handleRestore = () => {
    if (confirm('هل أنت متأكد من استعادة النسخة الاحتياطية؟ سيتم استبدال البيانات الحالية.')) {
      alert('جاري استعادة النسخة الاحتياطية...\nتم الاستعادة بنجاح');
    }
  };

  const handleSystemRestart = async () => {
    if (!confirm('هل أنت متأكد من إعادة تشغيل النظام؟ قد يستغرق ذلك عدة دقائق.')) {
      return;
    }
    setBusy(true);
    setStatusMessage(null);
    try {
      const result = await api.restartSystem();
      setStatusMessage({ type: 'success', text: result.message });
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'خطأ غير متوقع';
      setStatusMessage({
        type: 'error',
        text: `فشل إعادة التشغيل: ${msg}`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSystemShutdown = () => {
    if (confirm('هل أنت متأكد من إيقاف النظام؟ سيتم إيقاف جميع الخدمات.')) {
      alert('جاري إيقاف النظام...');
    }
  };

  return (
    <div className="space-y-6">
      {/* System Settings */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-cmm-blue/10 border border-cmm-blue/30 rounded-lg">
            <SettingsIcon className="w-6 h-6 text-cmm-blue" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">إعدادات النظام العامة</h3>
            <p className="text-sm text-gray-400">تخصيص إعدادات النظام الأساسية</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* System Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              اسم النظام
            </label>
            <input
              type="text"
              value={systemName}
              onChange={(e) => setSystemName(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue"
            />
          </div>

          {/* Session Timeout */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              مهلة الجلسة (دقيقة)
            </label>
            <input
              type="number"
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(Number(e.target.value))}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue"
            />
          </div>

          {/* Log Level */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              مستوى السجلات
            </label>
            <select
              value={logLevel}
              onChange={(e) => setLogLevel(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue"
            >
              <option value="debug">تصحيح (Debug)</option>
              <option value="info">معلومات (Info)</option>
              <option value="warning">تحذير (Warning)</option>
              <option value="error">خطأ (Error)</option>
            </select>
          </div>

          {/* Max Connections */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              أقصى عدد اتصالات
            </label>
            <input
              type="number"
              value={maxConnections}
              onChange={(e) => setMaxConnections(Number(e.target.value))}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue"
            />
          </div>
        </div>

        {/* Toggle Settings */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-cmm-cyan" />
              <span className="text-sm text-gray-300">تفعيل الإشعارات</span>
            </div>
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notificationsEnabled ? 'bg-cmm-green' : 'bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notificationsEnabled ? 'translate-x-1' : 'translate-x-6'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-cmm-purple" />
              <span className="text-sm text-gray-300">تفعيل الصوت</span>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                soundEnabled ? 'bg-cmm-green' : 'bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  soundEnabled ? 'translate-x-1' : 'translate-x-6'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Backup Settings */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-cmm-green/10 border border-cmm-green/30 rounded-lg">
            <Database className="w-6 h-6 text-cmm-green" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">النسخ الاحتياطي والاستعادة</h3>
            <p className="text-sm text-gray-400">إدارة النسخ الاحتياطي للنظام</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-cmm-green" />
              <span className="text-sm text-gray-300">النسخ الاحتياطي التلقائي</span>
            </div>
            <button
              onClick={() => setAutoBackup(!autoBackup)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                autoBackup ? 'bg-cmm-green' : 'bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  autoBackup ? 'translate-x-1' : 'translate-x-6'
                }`}
              />
            </button>
          </div>

          {autoBackup && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                تكرار النسخ الاحتياطي
              </label>
              <select
                value={backupInterval}
                onChange={(e) => setBackupInterval(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue"
              >
                <option value="hourly">كل ساعة</option>
                <option value="daily">يومياً</option>
                <option value="weekly">أسبوعياً</option>
                <option value="monthly">شهرياً</option>
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={handleBackup}
              className="px-4 py-3 bg-cmm-green hover:bg-cmm-green-light text-white rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              إنشاء نسخة احتياطية الآن
            </button>

            <button
              onClick={handleRestore}
              className="px-4 py-3 bg-cmm-cyan hover:bg-cmm-cyan-light text-white rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5" />
              استعادة نسخة احتياطية
            </button>
          </div>

          {/* Last Backup Info */}
          <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <p className="text-sm text-gray-400 mb-1">آخر نسخة احتياطية</p>
            <p className="text-white font-medium">2025-11-06 04:00:00</p>
            <p className="text-xs text-gray-500 mt-1">الحجم: 2.3 جيجابايت</p>
          </div>
        </div>
      </div>

      {/* System Control */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-cmm-red/10 border border-cmm-red/30 rounded-lg">
            <Power className="w-6 h-6 text-cmm-red" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">التحكم بالنظام</h3>
            <p className="text-sm text-gray-400">إدارة حالة النظام والخدمات</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={handleSaveSettings}
            disabled={busy}
            className="px-4 py-3 bg-cmm-blue hover:bg-cmm-blue-light text-white rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5" />
            {busy ? 'جاري...' : 'حفظ الإعدادات'}
          </button>

          <button
            onClick={handleSystemRestart}
            disabled={busy}
            className="px-4 py-3 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-5 h-5" />
            إعادة تشغيل النظام
          </button>

          <button
            onClick={handleSystemShutdown}
            className="px-4 py-3 bg-cmm-red hover:bg-cmm-red-light text-white rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <Power className="w-5 h-5" />
            إيقاف النظام
          </button>
        </div>

        <button
          onClick={handleExportConfig}
          className="w-full mt-4 px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white rounded-lg transition-all flex items-center justify-center gap-2"
        >
          <Download className="w-5 h-5" />
          تصدير إعدادات النظام
        </button>

        {statusMessage && (
          <div
            className={`mt-4 text-sm rounded-lg border px-3 py-2 ${
              statusMessage.type === 'success'
                ? 'text-cmm-green bg-cmm-green/10 border-cmm-green/30'
                : 'text-red-400 bg-red-500/10 border-red-500/30'
            }`}
          >
            {statusMessage.text}
          </div>
        )}
      </div>
    </div>
  );
}
