export interface CoreStatus {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'warning' | 'error';
  performance: number;
  lastUpdate: string;
  description: string;
}

export interface SystemStats {
  activeProcesses: number;
  securityLevel: number;
  threatsBlocked: number;
  processingRate: string;
  memoryUsage: number;
  cpuUsage: number;
}

export interface EncryptionLog {
  id: string;
  timestamp: string;
  type: 'encrypt' | 'decrypt';
  algorithm: string;
  dataSize: string;
  status: 'success' | 'failed';
}

export interface SecurityThreat {
  id: string;
  timestamp: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: string;
  action: string;
  status: 'blocked' | 'investigating' | 'resolved';
}

export interface PerformanceMetric {
  timestamp: string;
  cpu: number;
  memory: number;
  network: number;
  throughput: number;
}

export interface EncryptionKey {
  id: string;
  name: string;
  algorithm: string;
  keySize: string;
  createdAt: string;
  expiresAt: string;
  status: 'active' | 'expired' | 'revoked';
  usageCount: number;
}
