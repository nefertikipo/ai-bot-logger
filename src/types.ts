// Type definitions for the AI Bot Logger Worker

export interface BotVisit {
  userAgent: string;
  ipAddress: string | null;
  country: string | null;
  url: string;
  method: string;
  referer: string | null;
  headers: Record<string, string>;
  cfRay: string | null;
  cfConnectingIp: string | null;
  timestamp?: string;
}

export interface Env {
  // Backend selection
  BACKEND: 'supabase' | 'd1' | 'postgres' | 'analytics-engine' | 'webhook';

  // Supabase config
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;

  // Cloudflare D1
  DB?: D1Database;

  // PostgreSQL (direct connection)
  POSTGRES_URL?: string;

  // Analytics Engine
  ANALYTICS?: AnalyticsEngineDataset;

  // Webhook
  WEBHOOK_URL?: string;
  WEBHOOK_SECRET?: string;

  // Optional API key for querying analytics
  API_KEY?: string;
}

export interface LoggerBackend {
  log(visit: BotVisit): Promise<void>;
}

export interface AnalyticsQueryParams {
  startDate?: string;
  endDate?: string;
  country?: string;
  botType?: string;
  url?: string;
  limit?: number;
  offset?: number;
}

export interface AnalyticsResult {
  visits: BotVisit[];
  total: number;
  stats?: {
    totalVisits: number;
    uniqueIps: number;
    countries: Record<string, number>;
    botTypes: Record<string, number>;
    topUrls: Array<{ url: string; count: number }>;
  };
}
