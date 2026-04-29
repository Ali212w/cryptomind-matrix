import { CoreStatus, SystemStats, EncryptionLog, SecurityThreat, PerformanceMetric, EncryptionKey } from '../types';

export const coreStatuses: CoreStatus[] = [
  {
    id: 'intelligence',
    name: 'نواة الذكاء',
    status: 'active',
    performance: 94,
    lastUpdate: '2025-11-06 06:10:48',
    description: 'معالجة البيانات وتحليل الأنماط',
  },
  {
    id: 'encryption',
    name: 'نواة التشفير',
    status: 'active',
    performance: 98,
    lastUpdate: '2025-11-06 06:10:45',
    description: 'تشفير وفك تشفير البيانات',
  },
  {
    id: 'protection',
    name: 'نواة الحماية',
    status: 'active',
    performance: 87,
    lastUpdate: '2025-11-06 06:10:47',
    description: 'كشف التهديدات والحماية الاستباقية',
  },
  {
    id: 'performance',
    name: 'نواة الأداء',
    status: 'active',
    performance: 91,
    lastUpdate: '2025-11-06 06:10:48',
    description: 'تحسين الموارد والأداء',
  },
];

export const systemStats: SystemStats = {
  activeProcesses: 15,
  securityLevel: 87,
  threatsBlocked: 23,
  processingRate: '1.2 جيجابايت/ساعة',
  memoryUsage: 68,
  cpuUsage: 45,
};

export const encryptionLogs: EncryptionLog[] = [
  {
    id: '1',
    timestamp: '2025-11-06 06:08:32',
    type: 'encrypt',
    algorithm: 'AES-256-GCM',
    dataSize: '245 ميجابايت',
    status: 'success',
  },
  {
    id: '2',
    timestamp: '2025-11-06 06:05:18',
    type: 'decrypt',
    algorithm: 'RSA-4096',
    dataSize: '128 ميجابايت',
    status: 'success',
  },
  {
    id: '3',
    timestamp: '2025-11-06 06:02:45',
    type: 'encrypt',
    algorithm: 'ChaCha20-Poly1305',
    dataSize: '512 ميجابايت',
    status: 'success',
  },
  {
    id: '4',
    timestamp: '2025-11-06 05:58:12',
    type: 'encrypt',
    algorithm: 'AES-256-GCM',
    dataSize: '89 ميجابايت',
    status: 'success',
  },
  {
    id: '5',
    timestamp: '2025-11-06 05:55:33',
    type: 'decrypt',
    algorithm: 'AES-128-CBC',
    dataSize: '342 ميجابايت',
    status: 'failed',
  },
];

export const securityThreats: SecurityThreat[] = [
  {
    id: '1',
    timestamp: '2025-11-06 06:09:15',
    type: 'محاولة اختراق SQL',
    severity: 'high',
    source: '192.168.1.45',
    action: 'تم الحظر تلقائياً',
    status: 'blocked',
  },
  {
    id: '2',
    timestamp: '2025-11-06 06:07:22',
    type: 'هجوم DDoS',
    severity: 'critical',
    source: '10.0.0.123',
    action: 'تم تفعيل الحماية المتقدمة',
    status: 'blocked',
  },
  {
    id: '3',
    timestamp: '2025-11-06 06:04:58',
    type: 'برمجية خبيثة',
    severity: 'medium',
    source: '172.16.0.89',
    action: 'تم الحجر الصحي',
    status: 'resolved',
  },
  {
    id: '4',
    timestamp: '2025-11-06 06:01:33',
    type: 'محاولة تصيد',
    severity: 'low',
    source: '192.168.1.78',
    action: 'قيد المراقبة',
    status: 'investigating',
  },
  {
    id: '5',
    timestamp: '2025-11-06 05:58:45',
    type: 'نشاط مشبوه',
    severity: 'medium',
    source: '10.0.0.156',
    action: 'تم الحظر',
    status: 'blocked',
  },
];

export const performanceMetrics: PerformanceMetric[] = [
  { timestamp: '06:00', cpu: 35, memory: 58, network: 45, throughput: 850 },
  { timestamp: '06:02', cpu: 42, memory: 62, network: 52, throughput: 920 },
  { timestamp: '06:04', cpu: 38, memory: 65, network: 48, throughput: 880 },
  { timestamp: '06:06', cpu: 45, memory: 68, network: 55, throughput: 1050 },
  { timestamp: '06:08', cpu: 48, memory: 70, network: 58, throughput: 1100 },
  { timestamp: '06:10', cpu: 45, memory: 68, network: 53, throughput: 1020 },
];

export const encryptionKeys: EncryptionKey[] = [
  {
    id: '1',
    name: 'المفتاح الرئيسي A',
    algorithm: 'AES-256',
    keySize: '256 بت',
    createdAt: '2025-10-15',
    expiresAt: '2026-10-15',
    status: 'active',
    usageCount: 1247,
  },
  {
    id: '2',
    name: 'مفتاح RSA التجريبي',
    algorithm: 'RSA-4096',
    keySize: '4096 بت',
    createdAt: '2025-09-20',
    expiresAt: '2026-09-20',
    status: 'active',
    usageCount: 856,
  },
  {
    id: '3',
    name: 'مفتاح ChaCha الاحتياطي',
    algorithm: 'ChaCha20',
    keySize: '256 بت',
    createdAt: '2025-08-10',
    expiresAt: '2026-08-10',
    status: 'active',
    usageCount: 423,
  },
  {
    id: '4',
    name: 'المفتاح القديم B',
    algorithm: 'AES-128',
    keySize: '128 بت',
    createdAt: '2024-11-01',
    expiresAt: '2025-11-01',
    status: 'expired',
    usageCount: 5678,
  },
];

// دالة لتحديث البيانات بشكل عشوائي (محاكاة التحديث المباشر)
export function getUpdatedSystemStats(): SystemStats {
  return {
    activeProcesses: systemStats.activeProcesses + Math.floor(Math.random() * 3 - 1),
    securityLevel: Math.max(75, Math.min(100, systemStats.securityLevel + Math.floor(Math.random() * 5 - 2))),
    threatsBlocked: systemStats.threatsBlocked + Math.floor(Math.random() * 2),
    processingRate: `${(parseFloat(systemStats.processingRate) + Math.random() * 0.2 - 0.1).toFixed(1)} جيجابايت/ساعة`,
    memoryUsage: Math.max(40, Math.min(90, systemStats.memoryUsage + Math.floor(Math.random() * 5 - 2))),
    cpuUsage: Math.max(20, Math.min(80, systemStats.cpuUsage + Math.floor(Math.random() * 10 - 5))),
  };
}

export function getUpdatedCoreStatuses(): CoreStatus[] {
  return coreStatuses.map(core => ({
    ...core,
    performance: Math.max(70, Math.min(100, core.performance + Math.floor(Math.random() * 6 - 3))),
    lastUpdate: new Date().toISOString().replace('T', ' ').slice(0, 19),
  }));
}
