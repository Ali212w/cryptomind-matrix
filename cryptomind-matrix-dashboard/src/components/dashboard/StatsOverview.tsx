import { SystemStats } from '../../types';
import { Activity, Shield, AlertTriangle, Database } from 'lucide-react';

interface StatsOverviewProps {
  stats: SystemStats;
}

export default function StatsOverview({ stats }: StatsOverviewProps) {
  const statCards = [
    {
      title: 'العمليات النشطة',
      value: stats.activeProcesses.toString(),
      icon: Activity,
      color: 'cmm-blue',
      bgColor: 'bg-cmm-blue/10',
      borderColor: 'border-cmm-blue/30',
    },
    {
      title: 'مستوى الأمان',
      value: `${stats.securityLevel}%`,
      icon: Shield,
      color: 'cmm-green',
      bgColor: 'bg-cmm-green/10',
      borderColor: 'border-cmm-green/30',
    },
    {
      title: 'التهديدات المحبطة',
      value: stats.threatsBlocked.toString(),
      icon: AlertTriangle,
      color: 'cmm-red',
      bgColor: 'bg-cmm-red/10',
      borderColor: 'border-cmm-red/30',
    },
    {
      title: 'معدل المعالجة',
      value: stats.processingRate,
      icon: Database,
      color: 'cmm-cyan',
      bgColor: 'bg-cmm-cyan/10',
      borderColor: 'border-cmm-cyan/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className={`${stat.bgColor} ${stat.borderColor} border rounded-lg p-6 transition-all hover:scale-105`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 ${stat.bgColor} rounded-lg border ${stat.borderColor}`}>
                <Icon className={`w-6 h-6 text-${stat.color}`} />
              </div>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">{stat.title}</p>
              <p className="text-white text-3xl font-bold">{stat.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
