import { useState } from 'react';
import { Lock, Key, Plus, Trash2, Download, Upload, Shield, AlertCircle } from 'lucide-react';
import { EncryptionKey } from '../../types';
import { encryptionKeys } from '../../data/mockData';
import { api, ApiError } from '../../lib/api';

export default function EncryptionManagement() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('AES-256-GCM');
  const [dataToEncrypt, setDataToEncrypt] = useState('');
  const [encryptionResult, setEncryptionResult] = useState('');
  const [keys, setKeys] = useState<EncryptionKey[]>(encryptionKeys);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<
    { type: 'info' | 'error' | 'success'; text: string } | null
  >(null);

  const algorithms = [
    'AES-256-GCM',
    'AES-128-CBC',
    'RSA-4096',
    'ChaCha20-Poly1305',
    'AES-256-CBC',
  ];

  const handleEncrypt = async () => {
    if (!dataToEncrypt.trim()) {
      setStatusMessage({ type: 'error', text: 'يرجى إدخال البيانات للتشفير' });
      return;
    }
    setBusy(true);
    setStatusMessage(null);
    try {
      const result = await api.encrypt(dataToEncrypt, selectedAlgorithm);
      setEncryptionResult(result.encrypted_data);
      setStatusMessage({
        type: 'success',
        text: `تم التشفير عبر ${result.cipher_primitive}`,
      });
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'خطأ غير متوقع';
      setStatusMessage({ type: 'error', text: `فشل التشفير: ${msg}` });
    } finally {
      setBusy(false);
    }
  };

  const handleDecrypt = async () => {
    if (!encryptionResult) {
      setStatusMessage({
        type: 'error',
        text: 'لا توجد بيانات مشفرة لفك تشفيرها',
      });
      return;
    }
    setBusy(true);
    setStatusMessage(null);
    try {
      const result = await api.decrypt(encryptionResult, selectedAlgorithm);
      setDataToEncrypt(result.decrypted_data);
      setEncryptionResult('');
      setStatusMessage({ type: 'success', text: 'تم فك التشفير بنجاح' });
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'خطأ غير متوقع';
      setStatusMessage({ type: 'error', text: `فشل فك التشفير: ${msg}` });
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateKey = () => {
    const newKey: EncryptionKey = {
      id: String(keys.length + 1),
      name: `مفتاح جديد ${keys.length + 1}`,
      algorithm: selectedAlgorithm,
      keySize: selectedAlgorithm.includes('AES') ? '256 بت' : '4096 بت',
      createdAt: new Date().toISOString().split('T')[0],
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'active',
      usageCount: 0,
    };
    setKeys([newKey, ...keys]);
    setShowNewKeyModal(false);
  };

  const handleDeleteKey = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المفتاح؟')) {
      setKeys(keys.filter((k) => k.id !== id));
    }
  };

  const handleRevokeKey = (id: string) => {
    setKeys(keys.map(k => k.id === id ? { ...k, status: 'revoked' as const } : k));
  };

  return (
    <div className="space-y-6">
      {/* Encryption Tool */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-cmm-blue/10 border border-cmm-blue/30 rounded-lg">
            <Lock className="w-6 h-6 text-cmm-blue" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">أداة التشفير</h3>
            <p className="text-sm text-gray-400">تشفير وفك تشفير البيانات بخوارزميات متقدمة</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Algorithm Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              اختر خوارزمية التشفير
            </label>
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue"
            >
              {algorithms.map((algo) => (
                <option key={algo} value={algo}>
                  {algo}
                </option>
              ))}
            </select>
          </div>

          {/* Input Data */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              البيانات المراد تشفيرها
            </label>
            <textarea
              value={dataToEncrypt}
              onChange={(e) => setDataToEncrypt(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue resize-none"
              placeholder="أدخل النص أو البيانات هنا..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleEncrypt}
              disabled={busy}
              className="flex-1 px-4 py-2 bg-cmm-blue hover:bg-cmm-blue-light text-white rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Lock className="w-4 h-4" />
              {busy ? 'جاري...' : 'تشفير'}
            </button>
            <button
              onClick={handleDecrypt}
              disabled={busy}
              className="flex-1 px-4 py-2 bg-cmm-cyan hover:bg-cmm-cyan-light text-white rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Key className="w-4 h-4" />
              {busy ? 'جاري...' : 'فك التشفير'}
            </button>
          </div>

          {statusMessage && (
            <div
              className={`text-sm rounded-lg border px-3 py-2 ${
                statusMessage.type === 'success'
                  ? 'text-cmm-green bg-cmm-green/10 border-cmm-green/30'
                  : statusMessage.type === 'error'
                  ? 'text-red-400 bg-red-500/10 border-red-500/30'
                  : 'text-gray-300 bg-gray-700/30 border-gray-600/30'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Encryption Result */}
          {encryptionResult && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                نتيجة التشفير
              </label>
              <div className="relative">
                <textarea
                  value={encryptionResult}
                  readOnly
                  rows={4}
                  className="w-full px-4 py-2 bg-gray-800 border border-cmm-green/30 rounded-lg text-cmm-green font-mono text-sm resize-none"
                />
                <button
                  onClick={() => navigator.clipboard.writeText(encryptionResult)}
                  className="absolute top-2 left-2 px-3 py-1 bg-cmm-green/20 hover:bg-cmm-green/30 text-cmm-green text-xs rounded transition-all"
                >
                  نسخ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Key Management */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cmm-purple/10 border border-cmm-purple/30 rounded-lg">
              <Key className="w-6 h-6 text-cmm-purple" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">إدارة مفاتيح التشفير</h3>
              <p className="text-sm text-gray-400">عرض وإدارة جميع مفاتيح التشفير النشطة</p>
            </div>
          </div>
          <button
            onClick={() => setShowNewKeyModal(true)}
            className="px-4 py-2 bg-cmm-green hover:bg-cmm-green-light text-white rounded-lg transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            إنشاء مفتاح جديد
          </button>
        </div>

        {/* Keys Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">اسم المفتاح</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">الخوارزمية</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">الحجم</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">تاريخ الإنشاء</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">تاريخ الانتهاء</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">الحالة</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">الاستخدام</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="py-3 px-4 text-white">{key.name}</td>
                  <td className="py-3 px-4 text-gray-300">{key.algorithm}</td>
                  <td className="py-3 px-4 text-gray-300">{key.keySize}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm">{key.createdAt}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm">{key.expiresAt}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        key.status === 'active'
                          ? 'bg-cmm-green/10 text-cmm-green border border-cmm-green/30'
                          : key.status === 'expired'
                          ? 'bg-orange-500/10 text-orange-500 border border-orange-500/30'
                          : 'bg-cmm-red/10 text-cmm-red border border-cmm-red/30'
                      }`}
                    >
                      {key.status === 'active' ? 'نشط' : key.status === 'expired' ? 'منتهي' : 'ملغي'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-300">{key.usageCount}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      {key.status === 'active' && (
                        <button
                          onClick={() => handleRevokeKey(key.id)}
                          className="p-1 text-yellow-500 hover:bg-yellow-500/10 rounded transition-all"
                          title="إلغاء المفتاح"
                        >
                          <AlertCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteKey(key.id)}
                        className="p-1 text-cmm-red hover:bg-cmm-red/10 rounded transition-all"
                        title="حذف المفتاح"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        className="p-1 text-cmm-blue hover:bg-cmm-blue/10 rounded transition-all"
                        title="تصدير المفتاح"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Key Modal */}
      {showNewKeyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-white mb-4">إنشاء مفتاح تشفير جديد</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  الخوارزمية
                </label>
                <select
                  value={selectedAlgorithm}
                  onChange={(e) => setSelectedAlgorithm(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cmm-blue"
                >
                  {algorithms.map((algo) => (
                    <option key={algo} value={algo}>
                      {algo}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleGenerateKey}
                  className="flex-1 px-4 py-2 bg-cmm-green hover:bg-cmm-green-light text-white rounded-lg transition-all"
                >
                  إنشاء
                </button>
                <button
                  onClick={() => setShowNewKeyModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
