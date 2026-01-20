# Quick Setup with Claude Code

If you have [Claude Code](https://claude.com/claude-code) installed, you can automate the entire setup process!

## Prerequisites

1. Install [Claude Code](https://claude.com/claude-code)
2. Install [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/):
   ```bash
   npm install -g wrangler
   ```
3. Login to Cloudflare:
   ```bash
   wrangler login
   ```

## Automated Setup

1. Open this project in Claude Code:
   ```bash
   cd ai-bot-logger
   claude
   ```

2. Run the setup skill:
   ```
   /setup
   ```

3. Follow the prompts. Claude will:
   - Check your prerequisites
   - Ask for your domain and backend preference
   - Configure everything automatically
   - Deploy the worker
   - Test that it's working

That's it! Your AI Bot Logger will be live in under 5 minutes.

## What the Skill Does

The `/setup` skill automates all the manual steps from the README:

- ✅ Updates `wrangler.toml` with your domain
- ✅ Configures your chosen backend
- ✅ Creates databases (if using D1)
- ✅ Runs SQL schemas
- ✅ Sets secrets via Wrangler
- ✅ Installs dependencies
- ✅ Deploys the worker
- ✅ Verifies deployment

## Manual Setup

If you prefer to set up manually or don't have Claude Code, follow the comprehensive guide in [README.md](./README.md).

## Troubleshooting

If the skill encounters issues:

1. Check that Wrangler is installed and you're logged in:
   ```bash
   wrangler whoami
   ```

2. Verify your domain is added to Cloudflare

3. For detailed debugging, run:
   ```bash
   npm run dev
   ```

## Support

- Claude Code: https://claude.com/claude-code
- Wrangler Docs: https://developers.cloudflare.com/workers/wrangler/
- Issues: Open an issue on GitHub
