import type { BotVisit, LoggerBackend } from '../types';

export class WebhookBackend implements LoggerBackend {
  private webhookUrl: string;
  private secret?: string;

  constructor(webhookUrl: string, secret?: string) {
    this.webhookUrl = webhookUrl;
    this.secret = secret;
  }

  async log(visit: BotVisit): Promise<void> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add HMAC signature if secret is provided
    if (this.secret) {
      const encoder = new TextEncoder();
      const data = encoder.encode(JSON.stringify(visit));
      const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(this.secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const signature = await crypto.subtle.sign('HMAC', key, data);
      const hexSignature = Array.from(new Uint8Array(signature))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
      headers['X-Signature'] = hexSignature;
    }

    const response = await fetch(this.webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        event: 'ai_bot_visit',
        data: visit,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Webhook failed: ${response.status} ${response.statusText}`);
    }
  }
}
