import type { Env, BotVisit } from './types';
import { createBackend } from './backends/factory';
import { handleAnalyticsQuery, handleAnalyticsStats } from './api/analytics';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // API routes for analytics (if enabled)
    if (url.pathname === '/api/analytics') {
      return handleAnalyticsQuery(request, env);
    }

    if (url.pathname === '/api/analytics/stats') {
      return handleAnalyticsStats(request, env);
    }

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(
        JSON.stringify({
          status: 'ok',
          backend: env.BACKEND || 'supabase',
        }),
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // AI Bot detection and logging
    const userAgent = request.headers.get('User-Agent') || '';

    // Expanded AI bot detection patterns
    const isAIAgent = /ai|bot|agent|gpt|claude|anthropic|openai|chatgpt|bard|gemini|llama|mistral|crawler|spider|scraper|perplexity|cohere|meta-ai|bing|google-extended/i.test(
      userAgent
    );

    if (isAIAgent) {
      console.log('🤖 AI Agent/Bot detected!');
      console.log('User-Agent:', userAgent);

      // Collect all headers
      const headers: Record<string, string> = {};
      for (const [key, value] of request.headers.entries()) {
        headers[key] = value;
        console.log(`  ${key}: ${value}`);
      }

      // Create visit object
      const visit: BotVisit = {
        userAgent,
        ipAddress:
          request.headers.get('cf-connecting-ip') ||
          request.headers.get('x-real-ip') ||
          null,
        country: request.headers.get('cf-ipcountry') || null,
        url: request.url,
        method: request.method,
        referer: request.headers.get('referer') || null,
        headers,
        cfRay: request.headers.get('cf-ray') || null,
        cfConnectingIp: request.headers.get('cf-connecting-ip') || null,
        timestamp: new Date().toISOString(),
      };

      // Log to backend (non-blocking)
      ctx.waitUntil(
        (async () => {
          try {
            const backend = createBackend(env);
            await backend.log(visit);
            console.log('✅ Logged to backend successfully');
          } catch (err) {
            console.error('Error logging to backend:', err);
          }
        })()
      );
    }

    // Forward the request to the origin
    return fetch(request);
  },
} satisfies ExportedHandler<Env>;
