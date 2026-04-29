import { EncryptionLog } from '../../types';
import { Lock, Unlock, CheckCircle, XCircle } from 'lucide-react';

interface EncryptionLogsProps {
  logs: EncryptionLog[];
}

export default function EncryptionLogs({ logs }: EncryptionLogsProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h3 className="text-xl font-bold text-white mb-6">سجل عمليات التشفير</h3>

      <div className="space-y-3">
        {logs.map((log) => (
          <div
            key={log.id}
            className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:bg-gray-800 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                {/* Icon */}
                <div className={`p-2 rounded-lg ${
                  log.type === 'encrypt' 
                    ? 'bg-cmm-blue/10 border border-cmm-blue/30' 
                    : 'bg-cmm-cyan/10 border border-cmm-cyan/30'
                }`}>
                  {log.type === 'encrypt' ? (
                    <Lock className="w-5 h-5 text-cmm-blue" />
                  ) : (
                    <Unlock className="w-5 h-5 text-cmm-cyan" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="text-white font-medium">
                      {log.type === 'encrypt' ? 'تشفير' : 'فك تشفير'}
                    </h4>
                    <span className="text-xs px-2 py-1 bg-gray-700 rounded text-gray-300">
                      {log.algorithm}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">الحجم: {log.dataSize}</p>
                </div>

                {/* Status */}
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
                  log.status === 'success'
                    ? 'bg-cmm-green/10 border border-cmm-green/30'
                    : 'bg-cmm-red/10 border border-cmm-red/30'
                }`}>
                  {log.status === 'success' ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-cmm-green" />
                      <span className="text-sm font-medium text-cmm-green">نجح</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-cmm-red" />
                      <span className="text-sm font-medium text-cmm-red">فشل</span>
                    </>
                  )}
                </div>

                {/* Timestamp */}
                <span className="text-xs text-gray-500 min-w-[120px] text-left">
                  {log.timestamp}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
