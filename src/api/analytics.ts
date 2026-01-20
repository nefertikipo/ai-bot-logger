import type { Env, AnalyticsQueryParams, AnalyticsResult } from '../types';
import { D1Backend } from '../backends/d1';

export async function handleAnalyticsQuery(
  request: Request,
  env: Env
): Promise<Response> {
  // Check API key if provided
  if (env.API_KEY) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || authHeader !== `Bearer ${env.API_KEY}`) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // Only D1 backend supports querying for now
  if (env.BACKEND !== 'd1' || !env.DB) {
    return new Response(
      JSON.stringify({
        error: 'Analytics queries are only supported with D1 backend',
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const url = new URL(request.url);
  const params: AnalyticsQueryParams = {
    startDate: url.searchParams.get('startDate') || undefined,
    endDate: url.searchParams.get('endDate') || undefined,
    country: url.searchParams.get('country') || undefined,
    limit: url.searchParams.get('limit')
      ? parseInt(url.searchParams.get('limit')!)
      : 100,
    offset: url.searchParams.get('offset')
      ? parseInt(url.searchParams.get('offset')!)
      : 0,
  };

  const backend = new D1Backend(env.DB);

  try {
    const { results } = await backend.query(params);
    const statsData = await backend.getStats({
      startDate: params.startDate,
      endDate: params.endDate,
    });

    // Parse headers JSON in results
    const visits = results.map((row: any) => ({
      ...row,
      headers: row.headers ? JSON.parse(row.headers) : {},
    }));

    const result: AnalyticsResult = {
      visits,
      total: visits.length,
      stats: {
        totalVisits: statsData.results?.[0]?.total_visits || 0,
        uniqueIps: statsData.results?.[0]?.unique_ips || 0,
        countries: statsData.results?.reduce(
          (acc: Record<string, number>, row: any) => {
            acc[row.country || 'unknown'] = row.country_count;
            return acc;
          },
          {}
        ),
        botTypes: {},
        topUrls: [],
      },
    };

    return new Response(JSON.stringify(result), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*', // Allow CORS for API access
      },
    });
  } catch (error) {
    console.error('Analytics query error:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to query analytics',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

export async function handleAnalyticsStats(
  request: Request,
  env: Env
): Promise<Response> {
  // Check API key if provided
  if (env.API_KEY) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || authHeader !== `Bearer ${env.API_KEY}`) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  if (env.BACKEND !== 'd1' || !env.DB) {
    return new Response(
      JSON.stringify({
        error: 'Analytics queries are only supported with D1 backend',
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const url = new URL(request.url);
  const startDate = url.searchParams.get('startDate') || undefined;
  const endDate = url.searchParams.get('endDate') || undefined;

  const backend = new D1Backend(env.DB);

  try {
    const statsData = await backend.getStats({ startDate, endDate });

    const stats = {
      totalVisits: statsData.results?.[0]?.total_visits || 0,
      uniqueIps: statsData.results?.[0]?.unique_ips || 0,
      countries: statsData.results?.reduce(
        (acc: Record<string, number>, row: any) => {
          acc[row.country || 'unknown'] = row.country_count;
          return acc;
        },
        {}
      ),
    };

    return new Response(JSON.stringify(stats), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('Stats query error:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to query stats',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
