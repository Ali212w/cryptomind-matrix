import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/dashboard/Sidebar';
import Header from './components/dashboard/Header';
import CoreCard from './components/dashboard/CoreCard';
import StatsOverview from './components/dashboard/StatsOverview';
import PerformanceChart from './components/dashboard/PerformanceChart';
import SecurityMonitor from './components/dashboard/SecurityMonitor';
import EncryptionLogs from './components/dashboard/EncryptionLogs';
import EncryptionManagement from './components/dashboard/EncryptionManagement';
import PerformanceManagement from './components/dashboard/PerformanceManagement';
import SystemSettings from './components/dashboard/SystemSettings';
import {
  coreStatuses as initialCoreStatuses,
  systemStats as initialSystemStats,
  encryptionLogs,
  securityThreats as initialSecurityThreats,
  performanceMetrics,
  getUpdatedSystemStats,
  getUpdatedCoreStatuses,
} from './data/mockData';
import { CoreStatus, SystemStats, SecurityThreat } from './types';
import { api, ApiError } from './lib/api';

const REFRESH_INTERVAL_MS = 5000;

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [coreStatuses, setCoreStatuses] =
    useState<CoreStatus[]>(initialCoreStatuses);
  const [systemStats, setSystemStats] = useState<SystemStats>(initialSystemStats);
  const [threats, setThreats] = useState<SecurityThreat[]>(initialSecurityThreats);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const status = await api.getStatus();
      setCoreStatuses(status.cores);
      setSystemStats(status.stats);
      setApiOnline(true);
      setErrorBanner(null);
    } catch (e) {
      // Fall back to local mock data so the UI keeps moving even when the
      // backend is unreachable.
      setCoreStatuses(getUpdatedCoreStatuses());
      setSystemStats(getUpdatedSystemStats());
      setApiOnline(false);
      const msg =
        e instanceof ApiError ? e.message : 'تعذّر الاتصال بالخادم';
      setErrorBanner(`${msg} — يتم عرض بيانات تجريبية محلية`);
    }
  }, []);

  const fetchThreats = useCallback(async () => {
    try {
      const scan = await api.securityScan();
      setThreats(scan.threats);
    } catch {
      // Keep existing threats (mock or last successful fetch).
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
    void fetchThreats();
    const interval = setInterval(() => {
      void fetchStatus();
      void fetchThreats();
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchStatus, fetchThreats]);

  const handleRefresh = useCallback(() => {
    void fetchStatus();
    void fetchThreats();
  }, [fetchStatus, fetchThreats]);

  return (
    <div className="min-h-screen bg-gray-950 flex dark">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onRefresh={handleRefresh} apiOnline={apiOnline} />

        {/* Connectivity banner */}
        {errorBanner && (
          <div className="bg-yellow-500/10 border-b border-yellow-500/30 px-6 py-2 text-yellow-300 text-sm">
            {errorBanner}
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* System Stats */}
              <StatsOverview stats={systemStats} />

              {/* Core Status Cards */}
              <div>
                <h3 className="text-xl font-bold text-white mb-4">
                  حالة النوى الأساسية
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {coreStatuses.map((core) => (
                    <CoreCard key={core.id} core={core} />
                  ))}
                </div>
              </div>

              {/* Performance Chart */}
              <PerformanceChart data={performanceMetrics} />

              {/* Security & Encryption Logs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SecurityMonitor threats={threats} />
                <EncryptionLogs logs={encryptionLogs} />
              </div>
            </div>
          )}

          {activeTab === 'encryption' && (
            <div className="space-y-6">
              <EncryptionManagement />
              <EncryptionLogs logs={encryptionLogs} />
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
                <h3 className="text-2xl font-bold text-white mb-4">
                  مراقبة الأمان المتقدمة
                </h3>
                <p className="text-gray-400 mb-6">
                  نظام متقدم لمراقبة التهديدات وكشف الأنماط المشبوهة
                </p>
              </div>
              <SecurityMonitor threats={threats} />
            </div>
          )}

          {activeTab === 'performance' && <PerformanceManagement />}

          {activeTab === 'analytics' && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-4">التحليلات</h3>
              <p className="text-gray-400">قريباً: لوحة التحليلات المتقدمة</p>
            </div>
          )}

          {activeTab === 'database' && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-4">
                إدارة قاعدة البيانات
              </h3>
              <p className="text-gray-400">
                قريباً: واجهة إدارة قاعدة البيانات
              </p>
            </div>
          )}

          {activeTab === 'settings' && <SystemSettings />}
        </main>
      </div>
    </div>
  );
}

export default App;
