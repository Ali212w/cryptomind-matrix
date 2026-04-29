import { SecurityThreat } from '../../types';
import { AlertTriangle, Shield, CheckCircle, Clock } from 'lucide-react';

interface SecurityMonitorProps {
  threats: SecurityThreat[];
}

export default function SecurityMonitor({ threats }: SecurityMonitorProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-500 bg-red-500/10 border-red-500/30';
      case 'high':
        return 'text-orange-500 bg-orange-500/10 border-orange-500/30';
      case 'medium':
        return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30';
      case 'low':
        return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
      default:
        return 'text-gray-500 bg-gray-500/10 border-gray-500/30';
    }
  };

  const getSeverityText = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'حرج';
      case 'high':
        return 'عالي';
      case 'medium':
        return 'متوسط';
      case 'low':
        return 'منخفض';
      default:
        return severity;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'blocked':
        return <Shield className="w-4 h-4 text-cmm-green" />;
      case 'investigating':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'resolved':
        return <CheckCircle className="w-4 h-4 text-cmm-green" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'blocked':
        return 'محظور';
      case 'investigating':
        return 'قيد التحقيق';
      case 'resolved':
        return 'تم الحل';
      default:
        return status;
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">مراقبة الأمان</h3>
        <div className="flex items-center gap-2 px-3 py-1 bg-cmm-green/10 border border-cmm-green/30 rounded-full">
          <Shield className="w-4 h-4 text-cmm-green" />
          <span className="text-sm font-medium text-cmm-green">الحماية نشطة</span>
        </div>
      </div>

      <div className="space-y-3">
        {threats.map((threat) => (
          <div
            key={threat.id}
            className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:bg-gray-800 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3 flex-1">
                <div className="mt-1">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-medium mb-1">{threat.type}</h4>
                  <p className="text-sm text-gray-400">المصدر: {threat.source}</p>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getSeverityColor(threat.severity)}`}>
                {getSeverityText(threat.severity)}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-700/50">
              <div className="flex items-center gap-2">
                {getStatusIcon(threat.status)}
                <span className="text-sm text-gray-400">{getStatusText(threat.status)}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-gray-500">{threat.action}</span>
                <span className="text-xs text-gray-600">{threat.timestamp}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
