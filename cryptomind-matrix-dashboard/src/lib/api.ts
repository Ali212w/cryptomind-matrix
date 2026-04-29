import {
  CoreStatus,
  SystemStats,
  SecurityThreat,
} from '../types';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
    /\/$/,
    ''
  ) || 'http://localhost:5000';

const API_KEY = (import.meta.env.VITE_API_KEY as string | undefined) ?? '';

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

function buildHeaders(extra?: HeadersInit): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }
  if (extra) {
    Object.assign(headers, extra as Record<string, string>);
  }
  return headers;
}

async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: buildHeaders(init.headers),
    });
  } catch (e) {
    throw new ApiError(
      `Network error contacting ${url}: ${(e as Error).message}`
    );
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await res.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError(`Invalid JSON response (HTTP ${res.status})`, res.status);
  }

  if (!res.ok || !body || body.success === false) {
    throw new ApiError(
      body?.error || `Request failed with HTTP ${res.status}`,
      res.status
    );
  }

  return body.data as T;
}

// ---------------- Types matching the backend payloads ----------------

export interface SystemStatusPayload {
  cores: CoreStatus[];
  stats: SystemStats;
  resources: ResourceMetrics;
  demo_mode: boolean;
  available_cores?: string[];
  core_errors?: Record<string, string>;
}

export interface CoreStatusDetails {
  initialized?: boolean;
  monitoring_active?: boolean;
  active_keys?: number;
  cache_size?: number;
  encryption_profiles?: string[];
  patterns_stored?: number;
  iteration_count?: number;
  current_threat_level?: number | string;
  security_events_count?: number;
  anomaly_events_count?: number;
  baseline_established?: boolean;
  metrics?: Record<string, unknown>;
  last_updated?: string;
  [key: string]: unknown;
}

export interface ResourceMetrics {
  cpu: { percent: number; cores: number; status: string };
  memory: {
    percent: number;
    used_gb: number;
    total_gb: number;
    status: string;
  };
  disk: {
    percent: number;
    used_gb: number;
    total_gb: number;
    status: string;
  };
  network: { bytes_sent: number; bytes_recv: number; status: string };
}

export interface EncryptResult {
  original_length: number;
  encrypted_data: string;
  algorithm: string;
  cipher_primitive: string;
}

export interface DecryptResult {
  decrypted_data: string;
  algorithm: string;
  cipher_primitive: string;
}

export interface SecurityScanResult {
  threats_detected: number;
  threats: SecurityThreat[];
  scan_time: string;
  security_level: string;
}

export interface AppSettings {
  systemName: string;
  sessionTimeout: number;
  logLevel: string;
  maxConnections: number;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  autoBackup: boolean;
  backupInterval: string;
}

export interface HealthResponse {
  status: string;
  cmm_available: boolean;
  demo_mode: boolean;
  psutil_available: boolean;
  timestamp: string;
}

// ---------------- API surface ----------------

export const api = {
  baseUrl: API_BASE_URL,

  health(): Promise<HealthResponse> {
    // /api/health is unwrapped (not enveloped) — fetch directly.
    return fetch(`${API_BASE_URL}/api/health`).then((r) => {
      if (!r.ok) throw new ApiError(`Health check failed (HTTP ${r.status})`, r.status);
      return r.json() as Promise<HealthResponse>;
    });
  },

  getStatus(): Promise<SystemStatusPayload> {
    return request<SystemStatusPayload>('/api/status');
  },

  getCoreStatus(coreId: string): Promise<CoreStatusDetails> {
    return request<CoreStatusDetails>(`/api/cores/${encodeURIComponent(coreId)}/status`);
  },

  getPerformanceMetrics(): Promise<ResourceMetrics> {
    return request<ResourceMetrics>('/api/performance/metrics');
  },

  encrypt(data: string, algorithm: string): Promise<EncryptResult> {
    return request<EncryptResult>('/api/encryption/encrypt', {
      method: 'POST',
      body: JSON.stringify({ data, algorithm }),
    });
  },

  decrypt(data: string, algorithm: string): Promise<DecryptResult> {
    return request<DecryptResult>('/api/encryption/decrypt', {
      method: 'POST',
      body: JSON.stringify({ data, algorithm }),
    });
  },

  securityScan(): Promise<SecurityScanResult> {
    return request<SecurityScanResult>('/api/security/scan', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  getSettings(): Promise<AppSettings> {
    return request<AppSettings>('/api/settings');
  },

  updateSettings(
    patch: Partial<AppSettings>
  ): Promise<{ message: string; settings: AppSettings }> {
    return request<{ message: string; settings: AppSettings }>(
      '/api/settings/update',
      {
        method: 'POST',
        body: JSON.stringify(patch),
      }
    );
  },

  restartSystem(): Promise<{ message: string; demo_mode: boolean }> {
    return request<{ message: string; demo_mode: boolean }>(
      '/api/system/restart',
      { method: 'POST', body: JSON.stringify({}) }
    );
  },
};
