# AI Bot Logger Setup Skill

**Automate the setup and deployment of the AI Bot Logger Cloudflare Worker.**

This skill guides users through configuring and deploying the AI Bot Logger Worker with their chosen backend.

## When to Activate

This skill should activate when:
- User runs `/setup-ai-bot-logger` or `/setup`
- User asks "how do I set this up?"
- User mentions deploying or configuring the AI Bot Logger

## What This Skill Does

1. **Checks Prerequisites**
   - Verifies Wrangler CLI is installed
   - Verifies user is logged into Cloudflare
   - Checks Node.js version

2. **Gathers Configuration**
   - Asks user which backend they want to use (Supabase, D1, Postgres, Analytics Engine, Webhook)
   - Collects domain information
   - Guides through backend-specific setup

3. **Configures Worker**
   - Updates `wrangler.toml` with user's domain
   - Sets the chosen backend
   - Configures backend-specific settings (D1 database, bindings, etc.)

4. **Sets Up Backend**
   - For **Supabase**: Guides through getting API keys and setting secrets
   - For **D1**: Creates database, runs schema, updates wrangler.toml
   - For **Postgres**: Guides through connection string setup
   - For **Analytics Engine**: Configures bindings
   - For **Webhook**: Sets webhook URL and optional secret

5. **Deploys Worker**
   - Runs `npm install`
   - Deploys with `npm run deploy`
   - Verifies deployment with health check

6. **Tests Configuration**
   - Tests `/health` endpoint
   - Optionally tests bot detection with curl

## Skill Behavior

### Step 1: Prerequisites Check

```bash
# Check if wrangler is installed
wrangler --version

# Check if logged in
wrangler whoami

# Check Node.js version
node --version
```

If any checks fail, guide the user to install/configure the missing tools.

### Step 2: Gather Configuration

Ask the user:

1. **What domain should this worker protect?**
   - Example: `example.com`
   - Update `wrangler.toml` routes

2. **Which backend do you want to use?**
   - Present options:
     - **Supabase** - Easy setup, full-featured database
     - **Cloudflare D1** - No external dependencies, built-in analytics API
     - **PostgreSQL** - Direct Postgres connection (Neon, Railway, etc.)
     - **Analytics Engine** - High-volume time-series analytics
     - **Webhook** - Send data to any HTTP endpoint

3. **Backend-specific questions** (based on selection)

### Step 3: Configure wrangler.toml

Update `wrangler.toml`:

```typescript
// Read current wrangler.toml
const config = await Deno.readTextFile('wrangler.toml');

// Update routes
const updatedConfig = config.replace(
  /pattern = ".*",/,
  `pattern = "${userDomain}/*",`
).replace(
  /zone_name = ".*"/,
  `zone_name = "${userDomain}"`
);

// Update BACKEND variable
const finalConfig = updatedConfig.replace(
  /BACKEND = ".*"/,
  `BACKEND = "${selectedBackend}"`
);

await Deno.writeTextFile('wrangler.toml', finalConfig);
```

### Step 4: Backend-Specific Setup

#### For Supabase:

1. Prompt user to create Supabase project
2. Guide them to get URL and service_role key
3. Run schema in Supabase SQL Editor
4. Set secrets:
   ```bash
   wrangler secret put SUPABASE_URL
   wrangler secret put SUPABASE_SERVICE_ROLE_KEY
   ```

#### For D1:

1. Create D1 database:
   ```bash
   npm run d1:create
   ```
2. Extract database_id from output
3. Update wrangler.toml with database_id (uncomment D1 section)
4. Run schema:
   ```bash
   npm run d1:execute
   ```
5. Optionally set API key:
   ```bash
   wrangler secret put API_KEY
   ```

#### For PostgreSQL:

1. Prompt user for connection string
2. Set secret:
   ```bash
   wrangler secret put POSTGRES_URL
   ```

#### For Analytics Engine:

1. Uncomment Analytics Engine section in wrangler.toml
2. No secrets needed

#### For Webhook:

1. Prompt for webhook URL
2. Set secrets:
   ```bash
   wrangler secret put WEBHOOK_URL
   wrangler secret put WEBHOOK_SECRET  # Optional
   ```

### Step 5: Deploy

```bash
# Install dependencies
npm install

# Deploy to Cloudflare
npm run deploy
```

### Step 6: Verify

```bash
# Test health endpoint
curl https://${userDomain}/health

# Test bot detection (optional)
curl -H "User-Agent: GPTBot/1.0" https://${userDomain}/
```

Show user how to view logs:
```bash
npm run tail
```

## Example Interaction

```
User: /setup-ai-bot-logger

Claude: I'll help you set up the AI Bot Logger! Let me first check your environment...

✓ Wrangler CLI installed (v3.x)
✓ Logged into Cloudflare
✓ Node.js v20.x

Great! Now let's configure your worker.

What domain should this worker protect?
> example.com

Which backend would you like to use?
1. Supabase (recommended for beginners)
2. Cloudflare D1 (recommended for simplicity)
3. PostgreSQL
4. Analytics Engine
5. Webhook

> 2

Perfect! I'll set up Cloudflare D1. This will create a database and configure everything automatically.

[Runs commands...]

✓ Created D1 database (ID: abc123...)
✓ Updated wrangler.toml
✓ Created database schema
✓ Installed dependencies
✓ Deployed worker

Your AI Bot Logger is live at https://example.com!

Test it with:
  curl https://example.com/health

View logs with:
  npm run tail

Query analytics at:
  curl "https://example.com/api/analytics?limit=10"
```

## Error Handling

- If wrangler not installed: Show installation link
- If not logged in: Run `wrangler login`
- If domain not on Cloudflare: Guide to add domain
- If deployment fails: Show error logs and suggest fixes
- If secrets fail to set: Verify wrangler login

## Success Criteria

The skill succeeds when:
1. Worker is deployed successfully
2. `/health` endpoint returns 200
3. User knows how to view logs and query analytics
4. Backend is properly configured and accessible

## Files Modified

- `wrangler.toml` - Routes and backend configuration
- No code changes (configuration only)

## Notes for Claude

- Be patient and guide step-by-step
- Always verify each step before moving to the next
- Show clear success/error messages
- Provide helpful next steps at the end
- If user gets stuck, offer to show the manual setup steps from README.md
