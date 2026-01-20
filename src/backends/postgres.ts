import type { BotVisit, LoggerBackend } from '../types';

export class PostgresBackend implements LoggerBackend {
  private connectionString: string;

  constructor(connectionString: string) {
    this.connectionString = connectionString;
  }

  async log(visit: BotVisit): Promise<void> {
    // Using fetch to call a Postgres HTTP API or using a library like postgres
    // For Workers, we'll use Neon's serverless driver or Hyperdrive

    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(this.connectionString);

    await sql`
      INSERT INTO ai_bot_visits (
        user_agent, ip_address, country, url, method, referer, headers, cf_ray, cf_connecting_ip
      ) VALUES (
        ${visit.userAgent},
        ${visit.ipAddress},
        ${visit.country},
        ${visit.url},
        ${visit.method},
        ${visit.referer},
        ${JSON.stringify(visit.headers)},
        ${visit.cfRay},
        ${visit.cfConnectingIp}
      )
    `;
  }
}
