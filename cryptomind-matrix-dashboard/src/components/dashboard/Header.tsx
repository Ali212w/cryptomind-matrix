import { Bell, User, Power, RefreshCw } from 'lucide-react';

interface HeaderProps {
  onRefresh: () => void;
  apiOnline?: boolean | null;
}

export default function Header({ onRefresh, apiOnline }: HeaderProps) {
  const statusLabel =
    apiOnline === null
      ? 'جاري الفحص...'
      : apiOnline
      ? 'متصل بالخادم'
      : 'وضع غير متصل';
  const statusColor =
    apiOnline === null
      ? 'text-gray-400 bg-gray-700/40 border-gray-600/40'
      : apiOnline
      ? 'text-cmm-green bg-cmm-green/10 border-cmm-green/30'
      : 'text-yellow-300 bg-yellow-500/10 border-yellow-500/30';

  return (
    <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Title */}
        <div>
          <h2 className="text-2xl font-bold text-white">لوحة التحكم الرئيسية</h2>
          <p className="text-sm text-gray-400 mt-1">
            مراقبة وإدارة نظام CryptoMind Matrix
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* API status pill */}
          <span
            className={`px-3 py-1 rounded-full border text-xs font-medium ${statusColor}`}
            title="حالة الاتصال بـ Flask API"
          >
            {statusLabel}
          </span>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all"
            title="تحديث البيانات"
          >
            <RefreshCw className="w-5 h-5" />
          </button>

          {/* Notifications */}
          <button className="relative p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 left-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile */}
          <div className="flex items-center gap-3 px-3 py-2 bg-gray-800 rounded-lg">
            <div className="text-left">
              <p className="text-sm font-medium text-white">المسؤول الرئيسي</p>
              <p className="text-xs text-gray-400">admin@cmm.system</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-cmm-blue to-cmm-cyan rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
          </div>

          {/* Power Button */}
          <button className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-all">
            <Power className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
