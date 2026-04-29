import { useState, useEffect } from 'react';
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
  securityThreats,
  performanceMetrics,
  getUpdatedSystemStats,
  getUpdatedCoreStatuses,
} from './data/mockData';
import { CoreStatus, SystemStats } from './types';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [coreStatuses, setCoreStatuses] = useState<CoreStatus[]>(initialCoreStatuses);
  const [systemStats, setSystemStats] = useState<SystemStats>(initialSystemStats);

  // محاكاة التحديث المباشر للبيانات
  useEffect(() => {
    const interval = setInterval(() => {
      setCoreStatuses(getUpdatedCoreStatuses());
      setSystemStats(getUpdatedSystemStats());
    }, 5000); // تحديث كل 5 ثواني

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setCoreStatuses(getUpdatedCoreStatuses());
    setSystemStats(getUpdatedSystemStats());
  };

  return (
    <div className="min-h-screen bg-gray-950 flex dark">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onRefresh={handleRefresh} />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* System Stats */}
              <StatsOverview stats={systemStats} />

              {/* Core Status Cards */}
              <div>
                <h3 className="text-xl font-bold text-white mb-4">حالة النوى الأساسية</h3>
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
                <SecurityMonitor threats={securityThreats} />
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
                <h3 className="text-2xl font-bold text-white mb-4">مراقبة الأمان المتقدمة</h3>
                <p className="text-gray-400 mb-6">نظام متقدم لمراقبة التهديدات وكشف الأنماط المشبوهة</p>
              </div>
              <SecurityMonitor threats={securityThreats} />
            </div>
          )}

          {activeTab === 'performance' && (
            <PerformanceManagement />
          )}

          {activeTab === 'analytics' && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-4">التحليلات</h3>
              <p className="text-gray-400">قريباً: لوحة التحليلات المتقدمة</p>
            </div>
          )}

          {activeTab === 'database' && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-4">إدارة قاعدة البيانات</h3>
              <p className="text-gray-400">قريباً: واجهة إدارة قاعدة البيانات</p>
            </div>
          )}

          {activeTab === 'settings' && (
            <SystemSettings />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
