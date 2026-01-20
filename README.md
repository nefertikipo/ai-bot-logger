# AI Bot Logger

**Cloudflare Worker that detects and logs AI bot visits to your website with support for multiple storage backends.**

Monitor which AI crawlers (GPT, Claude, Bard, Perplexity, etc.) are accessing your site, track their behavior, and analyze the data through built-in APIs.

## Features

- 🤖 **Automatic AI Bot Detection** - Detects all major AI crawlers and bots
- 📊 **Multiple Backend Support** - Choose from Supabase, Cloudflare D1, PostgreSQL, Analytics Engine, or Webhooks
- 🔌 **REST API** - Query analytics programmatically
- 🌍 **Geographic Data** - Tracks country, IP, and Cloudflare metadata
- ⚡ **Zero Performance Impact** - Non-blocking logging
- 🔒 **Optional API Authentication** - Protect analytics endpoints with API keys

## Supported Backends

| Backend | Best For | Setup Difficulty | Query Support |
|---------|----------|------------------|---------------|
| **Supabase** | Full-featured database | Easy | Via Supabase |
| **Cloudflare D1** | No external dependencies | Easy | ✅ Built-in API |
| **PostgreSQL** | Existing Postgres setup | Medium | Via your DB |
| **Analytics Engine** | Time-series analytics | Easy | Via Cloudflare |
| **Webhook** | Maximum flexibility | Easy | Custom |

## Quick Start

### Prerequisites

- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) (`npm install -g wrangler`)
- Node.js 18+
- Cloudflare account with Workers enabled

### Installation

```bash
# 1. Clone or download this repository
cd ai-bot-logger

# 2. Install dependencies
npm install

# 3. Login to Cloudflare
wrangler login
```

### Configuration

#### 1. Update `wrangler.toml`

Edit the routes to match your domain:

```toml
routes = [
  { pattern = "yourdomain.com/*", zone_name = "yourdomain.com" }
]
```

#### 2. Choose Your Backend

Edit the `BACKEND` variable in `wrangler.toml`:

```toml
[vars]
BACKEND = "supabase"  # or "d1", "postgres", "analytics-engine", "webhook"
```

Then follow the setup guide for your chosen backend below.

---

## Backend Setup Guides

### Option 1: Supabase (Recommended for Beginners)

**1. Create Supabase Project**
- Go to [supabase.com](https://supabase.com)
- Create a new project
- Get your API URL and `service_role` key from Settings → API

**2. Create the database table**
- Open SQL Editor in Supabase
- Run the schema from `schemas/supabase.sql`

**3. Set secrets in Wrangler**
```bash
wrangler secret put SUPABASE_URL
# Paste your Supabase URL when prompted

wrangler secret put SUPABASE_SERVICE_ROLE_KEY
# Paste your service_role key when prompted
```

**4. Update `wrangler.toml`**
```toml
[vars]
BACKEND = "supabase"
```

---

### Option 2: Cloudflare D1 (Recommended for Simplicity)

**1. Create D1 database**
```bash
npm run d1:create
# Copy the database_id from output
```

**2. Update `wrangler.toml`**

Uncomment and configure the D1 section:

```toml
[vars]
BACKEND = "d1"

[[d1_databases]]
binding = "DB"
database_name = "ai-bot-visits"
database_id = "your-database-id-here"  # From step 1
```

**3. Create the table**
```bash
npm run d1:execute
```

**4. (Optional) Set API key for analytics endpoints**
```bash
wrangler secret put API_KEY
# Enter a secure random string
```

---

### Option 3: PostgreSQL (Direct Connection)

**1. Prepare your PostgreSQL database**

Run the schema (compatible with any Postgres):

```sql
CREATE TABLE ai_bot_visits (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  user_agent TEXT NOT NULL,
  ip_address TEXT,
  country TEXT,
  url TEXT NOT NULL,
  method TEXT NOT NULL,
  referer TEXT,
  headers JSONB,
  cf_ray TEXT,
  cf_connecting_ip TEXT
);

CREATE INDEX idx_created_at ON ai_bot_visits(created_at DESC);
CREATE INDEX idx_country ON ai_bot_visits(country);
```

**2. Set connection string**

For Neon, Railway, Supabase, or any Postgres:

```bash
wrangler secret put POSTGRES_URL
# Enter: postgresql://user:password@host:port/database
```

**3. Update `wrangler.toml`**
```toml
[vars]
BACKEND = "postgres"
```

---

### Option 4: Cloudflare Analytics Engine

Perfect for high-volume time-series analytics.

**1. Update `wrangler.toml`**

Uncomment the Analytics Engine section:

```toml
[vars]
BACKEND = "analytics-engine"

[[analytics_engine_datasets]]
binding = "ANALYTICS"
dataset = "ai_bot_visits"
```

**2. Deploy**
```bash
npm run deploy
```

Note: Analytics Engine data is queryable via Cloudflare's GraphQL API.

---

### Option 5: Webhook (Maximum Flexibility)

Send bot visit data to any HTTP endpoint (Zapier, Make, custom API, Discord, etc.)

**1. Set webhook URL**
```bash
wrangler secret put WEBHOOK_URL
# Enter your webhook endpoint URL

# Optional: Add HMAC signature verification
wrangler secret put WEBHOOK_SECRET
# Enter a secret key for signature verification
```

**2. Update `wrangler.toml`**
```toml
[vars]
BACKEND = "webhook"
```

**3. Webhook payload format**
```json
{
  "event": "ai_bot_visit",
  "timestamp": "2025-01-20T12:00:00.000Z",
  "data": {
    "userAgent": "GPTBot/1.0",
    "ipAddress": "1.2.3.4",
    "country": "US",
    "url": "https://example.com/page",
    "method": "GET",
    "referer": null,
    "headers": { ... },
    "cfRay": "abc123",
    "cfConnectingIp": "1.2.3.4"
  }
}
```

If you set `WEBHOOK_SECRET`, an `X-Signature` header will be included with HMAC-SHA256 signature.

---

## Deployment

```bash
npm run deploy
```

Wrangler will:
- Upload your Worker to Cloudflare
- Bind it to the configured routes
- Apply all secrets and configurations

## Testing

### Local Development
```bash
npm run dev
```

Visit `http://localhost:8787/health` to verify the worker is running.

### Production Logs
```bash
npm run tail
```

Watch live logs from your deployed worker.

## Analytics API (D1 Backend Only)

When using the D1 backend, the worker exposes REST API endpoints for querying analytics.

### Endpoints

**GET `/api/analytics`** - Query bot visits

Query Parameters:
- `startDate` (ISO 8601) - Filter by start date
- `endDate` (ISO 8601) - Filter by end date
- `country` (string) - Filter by country code
- `limit` (number) - Max results (default: 100)
- `offset` (number) - Pagination offset (default: 0)

Example:
```bash
curl "https://example.com/api/analytics?country=US&limit=50"
```

**GET `/api/analytics/stats`** - Get aggregated statistics

Query Parameters:
- `startDate` (ISO 8601)
- `endDate` (ISO 8601)

Example:
```bash
curl "https://example.com/api/analytics/stats?startDate=2025-01-01"
```

### API Authentication

Protect your analytics endpoints by setting an API key:

```bash
wrangler secret put API_KEY
```

Then include it in requests:

```bash
curl -H "Authorization: Bearer your-api-key" \
  "https://example.com/api/analytics"
```

## Bot Detection

The worker automatically detects these patterns in User-Agent headers:

- OpenAI (GPTBot, ChatGPT-User)
- Anthropic (Claude-Web, ClaudeBot)
- Google (Google-Extended, Bard)
- Perplexity (PerplexityBot)
- Meta (Meta-ExternalAgent)
- Cohere, Mistral, etc.
- Generic patterns: `ai`, `bot`, `crawler`, `spider`, `scraper`

You can customize detection in `src/index.ts` by modifying the regex.

## Project Structure

```
ai-bot-logger/
├── src/
│   ├── index.ts              # Main worker entry point
│   ├── types.ts              # TypeScript type definitions
│   ├── backends/
│   │   ├── factory.ts        # Backend factory
│   │   ├── supabase.ts       # Supabase backend
│   │   ├── d1.ts             # Cloudflare D1 backend
│   │   ├── postgres.ts       # PostgreSQL backend
│   │   ├── analytics-engine.ts # Analytics Engine backend
│   │   └── webhook.ts        # Webhook backend
│   └── api/
│       └── analytics.ts      # Analytics query API
├── schemas/
│   ├── supabase.sql          # Supabase table schema
│   └── cloudflare-d1.sql     # D1 table schema
├── wrangler.toml             # Cloudflare Worker config
├── package.json
└── README.md
```

## Troubleshooting

### "Supabase API keys errors"
- Verify secrets are set: `wrangler secret list`
- Re-run `wrangler secret put SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

### "DB binding is undefined"
- Make sure D1 database is created: `npm run d1:create`
- Verify `database_id` in `wrangler.toml` matches your D1 database
- Uncomment the `[[d1_databases]]` section

### "Worker not intercepting traffic"
- Check `routes` in `wrangler.toml` match your domain
- Verify the domain is added to your Cloudflare account
- Check Cloudflare dashboard → Workers & Pages → Routes

### "No data being logged"
- Check worker logs: `npm run tail`
- Verify bot detection is working (test with curl and custom User-Agent)
- Check backend connection (test `/health` endpoint)

## Distribution to Clients

### As a GitHub Repository

1. Create a GitHub repo with this code
2. Clients can fork/clone
3. They follow the setup guide above

### As a Downloadable Package

1. Zip the project: `zip -r ai-bot-logger.zip . -x "node_modules/*" ".git/*"`
2. Share with clients along with this README
3. Clients extract, run `npm install`, and follow setup

### Using Claude Skill (Automated Setup)

Coming soon: A Claude Code skill that automates the entire setup process.

## Waniwani Integration (Future)

This worker is designed to integrate with [waniwani](https://github.com/yourusername/waniwani) for displaying analytics in a dashboard. Integration guide coming soon.

## License

MIT License - Feel free to use and modify for your clients.

## Support

For issues, questions, or feature requests, open an issue on GitHub or contact support.

---

**Built for easy distribution to clients. Ready to deploy in 5 minutes!**
