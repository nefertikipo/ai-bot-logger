import type { Env, LoggerBackend } from '../types';
import { SupabaseBackend } from './supabase';
import { D1Backend } from './d1';
import { PostgresBackend } from './postgres';
import { AnalyticsEngineBackend } from './analytics-engine';
import { WebhookBackend } from './webhook';

export function createBackend(env: Env): LoggerBackend {
  const backend = env.BACKEND || 'supabase';

  switch (backend) {
    case 'supabase':
      if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
        throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for Supabase backend');
      }
      return new SupabaseBackend(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

    case 'd1':
      if (!env.DB) {
        throw new Error('DB binding is required for D1 backend');
      }
      return new D1Backend(env.DB);

    case 'postgres':
      if (!env.POSTGRES_URL) {
        throw new Error('POSTGRES_URL is required for PostgreSQL backend');
      }
      return new PostgresBackend(env.POSTGRES_URL);

    case 'analytics-engine':
      if (!env.ANALYTICS) {
        throw new Error('ANALYTICS binding is required for Analytics Engine backend');
      }
      return new AnalyticsEngineBackend(env.ANALYTICS);

    case 'webhook':
      if (!env.WEBHOOK_URL) {
        throw new Error('WEBHOOK_URL is required for webhook backend');
      }
      return new WebhookBackend(env.WEBHOOK_URL, env.WEBHOOK_SECRET);

    default:
      throw new Error(`Unknown backend: ${backend}`);
  }
}
