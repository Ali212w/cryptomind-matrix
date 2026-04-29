import { Activity, Shield, Lock, Zap, AlertTriangle, Database, Settings, BarChart3 } from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'لوحة التحكم', icon: Activity },
    { id: 'encryption', name: 'إدارة التشفير', icon: Lock },
    { id: 'security', name: 'مراقبة الأمان', icon: Shield },
    { id: 'performance', name: 'إدارة الأداء', icon: Zap },
    { id: 'analytics', name: 'التحليلات', icon: BarChart3 },
    { id: 'database', name: 'قاعدة البيانات', icon: Database },
    { id: 'settings', name: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="w-64 bg-gray-900 border-l border-gray-800 h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cmm-blue to-cmm-cyan rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">CryptoMind Matrix</h1>
            <p className="text-xs text-gray-400">نظام الحماية المتقدم</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-cmm-blue text-white shadow-lg shadow-cmm-blue/30'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* System Status */}
      <div className="p-4 border-t border-gray-800">
        <div className="bg-gray-800 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">حالة النظام</span>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-cmm-green rounded-full animate-pulse"></div>
              <span className="text-xs text-cmm-green font-medium">نشط</span>
            </div>
          </div>
          <div className="text-xs text-gray-500">آخر تحديث: الآن</div>
        </div>
      </div>
    </div>
  );
}
