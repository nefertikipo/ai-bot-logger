import { createClient } from '@supabase/supabase-js';
import type { BotVisit, LoggerBackend } from '../types';

export class SupabaseBackend implements LoggerBackend {
  private supabaseUrl: string;
  private supabaseKey: string;

  constructor(url: string, key: string) {
    this.supabaseUrl = url;
    this.supabaseKey = key;
  }

  async log(visit: BotVisit): Promise<void> {
    const supabase = createClient(this.supabaseUrl, this.supabaseKey);

    const { error } = await supabase.from('ai_bot_visits').insert({
      user_agent: visit.userAgent,
      ip_address: visit.ipAddress,
      country: visit.country,
      url: visit.url,
      method: visit.method,
      referer: visit.referer,
      headers: visit.headers,
      cf_ray: visit.cfRay,
      cf_connecting_ip: visit.cfConnectingIp,
    });

    if (error) {
      throw new Error(`Supabase insert failed: ${error.message}`);
    }
  }
}
