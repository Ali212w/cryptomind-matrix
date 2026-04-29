import { useState } from 'react';
import { Zap, TrendingUp, Cpu, HardDrive, Activity, Settings, RefreshCw, Gauge } from 'lucide-react';
import PerformanceChart from './PerformanceChart';
import { performanceMetrics } from '../../data/mockData';

export default function PerformanceManagement() {
  const [cpuLimit, setCpuLimit] = useState(80);
  const [memoryLimit, setMemoryLimit] = useState(85);
  const [autoOptimize, setAutoOptimize] = useState(true);
  const [cachingEnabled, setCachingEnabled] = useState(true);
  const [compressionLevel, setCompressionLevel] = useState(5);

  const handleOptimizeMemory = () => {
    alert('جاري تحسين الذاكرة...\nتم تحرير 245 ميجابايت من الذاكرة');
  };

  const handleClearCache = () => {
    alert('جاري مسح ذاكرة التخزين المؤقت...\nتم مسح 1.2 جيجابايت');
  };

  const handleRestartService = (service: string) => {
    alert(`جاري إعادة تشغيل ${service}...\nتم إعادة التشغيل بنجاح`);
  };

  return (
    <div className="space-y-6">
      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <Cpu className="w-8 h-8 text-cmm-blue" />
            <span className="text-2xl font-bold text-white">45%</span>
          </div>
          <p className="text-sm text-gray-400">استخدام المعالج</p>
          <div className="mt-2 w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-cmm-blue" style={{ width: '45%' }}></div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <HardDrive className="w-8 h-8 text-cmm-green" />
            <span className="text-2xl font-bold text-white">68%</span>
          </div>
          <p className="text-sm text-gray-400">استخدام الذاكرة</p>
          <div className="mt-2 w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-cmm-green" style={{ width: '68%' }}></div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <Activity className="w-8 h-8 text-cmm-cyan" />
            <span className="text-2xl font-bold text-white">53 MB/s</span>
          </div>
          <p className="text-sm text-gray-400">الشبكة</p>
          <div className="mt-2 w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-cmm-cyan" style={{ width: '65%' }}></div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <Gauge className="w-8 h-8 text-cmm-purple" />
            <span className="text-2xl font-bold text-white">1020</span>
          </div>
          <p className="text-sm text-gray-400">الإنتاجية (ops/s)</p>
          <div className="mt-2 w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-cmm-purple" style={{ width: '82%' }}></div>
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      <PerformanceChart data={performanceMetrics} />

      {/* Performance Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resource Limits */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-cmm-blue/10 border border-cmm-blue/30 rounded-lg">
              <Settings className="w-6 h-6 text-cmm-blue" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">حدود الموارد</h3>
              <p className="text-sm text-gray-400">تعيين الحدود القصوى لاستخدام الموارد</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* CPU Limit */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-300">
                  الحد الأقصى للمعالج
                </label>
                <span className="text-sm font-bold text-cmm-blue">{cpuLimit}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={cpuLimit}
                onChange={(e) => setCpuLimit(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cmm-blue"
              />
            </div>

            {/* Memory Limit */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-300">
                  الحد الأقصى للذاكرة
                </label>
                <span className="text-sm font-bold text-cmm-green">{memoryLimit}%</span>
              </div>
              <input
                type="range"
                min="60"
                max="95"
                value={memoryLimit}
                onChange={(e) => setMemoryLimit(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cmm-green"
              />
            </div>

            {/* Compression Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-300">
                  مستوى الضغط
                </label>
                <span className="text-sm font-bold text-cmm-purple">{compressionLevel}</span>
              </div>
              <input
                type="range"
                min="1"
                max="9"
                value={compressionLevel}
                onChange={(e) => setCompressionLevel(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cmm-purple"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>سريع</span>
                <span>متوازن</span>
                <span>أقصى ضغط</span>
              </div>
            </div>

            {/* Toggle Options */}
            <div className="space-y-3 pt-4 border-t border-gray-800">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">التحسين التلقائي</span>
                <button
                  onClick={() => setAutoOptimize(!autoOptimize)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoOptimize ? 'bg-cmm-green' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoOptimize ? 'translate-x-1' : 'translate-x-6'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">التخزين المؤقت</span>
                <button
                  onClick={() => setCachingEnabled(!cachingEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    cachingEnabled ? 'bg-cmm-green' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      cachingEnabled ? 'translate-x-1' : 'translate-x-6'
                    }`}
                  />
                </button>
              </div>
            </div>

            <button className="w-full px-4 py-2 bg-cmm-blue hover:bg-cmm-blue-light text-white rounded-lg transition-all">
              حفظ الإعدادات
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-cmm-green/10 border border-cmm-green/30 rounded-lg">
              <Zap className="w-6 h-6 text-cmm-green" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">إجراءات سريعة</h3>
              <p className="text-sm text-gray-400">أدوات تحسين الأداء الفوري</p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleOptimizeMemory}
              className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-cmm-green text-white rounded-lg transition-all text-right flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <HardDrive className="w-5 h-5 text-cmm-green" />
                <div>
                  <p className="font-medium">تحسين الذاكرة</p>
                  <p className="text-xs text-gray-400">تحرير الذاكرة غير المستخدمة</p>
                </div>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-500" />
            </button>

            <button
              onClick={handleClearCache}
              className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-cmm-cyan text-white rounded-lg transition-all text-right flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-cmm-cyan" />
                <div>
                  <p className="font-medium">مسح ذاكرة التخزين المؤقت</p>
                  <p className="text-xs text-gray-400">حذف الملفات المؤقتة</p>
                </div>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-500" />
            </button>

            <button
              onClick={() => handleRestartService('خدمة التشفير')}
              className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-cmm-blue text-white rounded-lg transition-all text-right flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-cmm-blue" />
                <div>
                  <p className="font-medium">إعادة تشغيل خدمة التشفير</p>
                  <p className="text-xs text-gray-400">تحديث الخدمة</p>
                </div>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-500" />
            </button>

            <button
              onClick={() => handleRestartService('خدمة الحماية')}
              className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-cmm-purple text-white rounded-lg transition-all text-right flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-cmm-purple" />
                <div>
                  <p className="font-medium">إعادة تشغيل خدمة الحماية</p>
                  <p className="text-xs text-gray-400">تحديث الخدمة</p>
                </div>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* Performance Score */}
          <div className="mt-6 p-4 bg-gradient-to-br from-cmm-green/10 to-cmm-blue/10 border border-cmm-green/30 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">نقاط الأداء</span>
              <span className="text-2xl font-bold text-cmm-green">91/100</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-l from-cmm-green to-cmm-blue" style={{ width: '91%' }}></div>
            </div>
            <p className="text-xs text-gray-400 mt-2">النظام يعمل بكفاءة عالية</p>
          </div>
        </div>
      </div>
    </div>
  );
}
