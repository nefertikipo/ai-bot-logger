import type { BotVisit, LoggerBackend } from '../types';

export class D1Backend implements LoggerBackend {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  async log(visit: BotVisit): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO ai_bot_visits (user_agent, ip_address, country, url, method, referer, headers, cf_ray, cf_connecting_ip)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        visit.userAgent,
        visit.ipAddress,
        visit.country,
        visit.url,
        visit.method,
        visit.referer,
        JSON.stringify(visit.headers),
        visit.cfRay,
        visit.cfConnectingIp
      )
      .run();
  }

  async query(params: {
    startDate?: string;
    endDate?: string;
    country?: string;
    limit?: number;
    offset?: number;
  }) {
    let query = 'SELECT * FROM ai_bot_visits WHERE 1=1';
    const bindings: any[] = [];

    if (params.startDate) {
      query += ' AND created_at >= ?';
      bindings.push(params.startDate);
    }

    if (params.endDate) {
      query += ' AND created_at <= ?';
      bindings.push(params.endDate);
    }

    if (params.country) {
      query += ' AND country = ?';
      bindings.push(params.country);
    }

    query += ' ORDER BY created_at DESC';

    if (params.limit) {
      query += ' LIMIT ?';
      bindings.push(params.limit);
    }

    if (params.offset) {
      query += ' OFFSET ?';
      bindings.push(params.offset);
    }

    const stmt = this.db.prepare(query);
    return await stmt.bind(...bindings).all();
  }

  async getStats(params: { startDate?: string; endDate?: string }) {
    let query = `
      SELECT
        COUNT(*) as total_visits,
        COUNT(DISTINCT ip_address) as unique_ips,
        country,
        COUNT(*) as country_count
      FROM ai_bot_visits
      WHERE 1=1
    `;

    const bindings: any[] = [];

    if (params.startDate) {
      query += ' AND created_at >= ?';
      bindings.push(params.startDate);
    }

    if (params.endDate) {
      query += ' AND created_at <= ?';
      bindings.push(params.endDate);
    }

    query += ' GROUP BY country';

    const stmt = this.db.prepare(query);
    return await stmt.bind(...bindings).all();
  }
}
