import { PerformanceMetric } from '../../types';

interface PerformanceChartProps {
  data: PerformanceMetric[];
}

export default function PerformanceChart({ data }: PerformanceChartProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h3 className="text-xl font-bold text-white mb-6">مراقبة الأداء في الوقت الفعلي</h3>
      
      <div className="space-y-6">
        {/* CPU & Memory Usage */}
        <div className="bg-gray-800/50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-300 mb-4">استخدام المعالج والذاكرة</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{data[0]?.cpu || 0}%</div>
              <div className="text-sm text-gray-400">المعالج</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{data[0]?.memory || 0}%</div>
              <div className="text-sm text-gray-400">الذاكرة</div>
            </div>
          </div>
        </div>

        {/* Network & Throughput */}
        <div className="bg-gray-800/50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-300 mb-4">الشبكة والإنتاجية</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400">{data[0]?.network || 0} MB/s</div>
              <div className="text-sm text-gray-400">الشبكة</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">{data[0]?.throughput || 0} MB/s</div>
              <div className="text-sm text-gray-400">الإنتاجية</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
