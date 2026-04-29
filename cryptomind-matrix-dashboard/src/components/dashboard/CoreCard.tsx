import { CoreStatus } from '../../types';
import { Activity, TrendingUp } from 'lucide-react';

interface CoreCardProps {
  core: CoreStatus;
}

export default function CoreCard({ core }: CoreCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-cmm-green';
      case 'warning':
        return 'text-yellow-500';
      case 'error':
        return 'text-cmm-red';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-cmm-green/10 border-cmm-green/30';
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'error':
        return 'bg-cmm-red/10 border-cmm-red/30';
      default:
        return 'bg-gray-800/50 border-gray-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'warning':
        return 'تحذير';
      case 'error':
        return 'خطأ';
      default:
        return 'غير نشط';
    }
  };

  return (
    <div className={`border ${getStatusBg(core.status)} rounded-lg p-6 transition-all hover:scale-105`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${getStatusBg(core.status)} rounded-lg`}>
            <Activity className={`w-5 h-5 ${getStatusColor(core.status)}`} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{core.name}</h3>
            <p className="text-xs text-gray-400">{core.description}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1 ${getStatusColor(core.status)}`}>
          <div className="w-2 h-2 rounded-full bg-current animate-pulse"></div>
          <span className="text-xs font-medium">{getStatusText(core.status)}</span>
        </div>
      </div>

      {/* Performance Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">الأداء</span>
          <span className="text-white font-bold">{core.performance}%</span>
        </div>
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full ${
              core.performance >= 90
                ? 'bg-gradient-to-l from-cmm-green to-cmm-green-light'
                : core.performance >= 70
                ? 'bg-gradient-to-l from-cmm-blue to-cmm-blue-light'
                : 'bg-gradient-to-l from-yellow-500 to-yellow-400'
            } transition-all duration-500`}
            style={{ width: `${core.performance}%` }}
          ></div>
        </div>
      </div>

      {/* Last Update */}
      <div className="mt-4 pt-4 border-t border-gray-700/50">
        <p className="text-xs text-gray-500">آخر تحديث: {core.lastUpdate}</p>
      </div>
    </div>
  );
}
