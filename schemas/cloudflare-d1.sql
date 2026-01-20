-- AI Bot Visits Table for Cloudflare D1 (SQLite)
-- Run: wrangler d1 execute <DATABASE_NAME> --file=./schemas/cloudflare-d1.sql

CREATE TABLE IF NOT EXISTS ai_bot_visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT DEFAULT (datetime('now')),
  user_agent TEXT NOT NULL,
  ip_address TEXT,
  country TEXT,
  url TEXT NOT NULL,
  method TEXT NOT NULL,
  referer TEXT,
  headers TEXT, -- JSON as TEXT in SQLite
  cf_ray TEXT,
  cf_connecting_ip TEXT
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_ai_bot_visits_created_at ON ai_bot_visits(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_bot_visits_country ON ai_bot_visits(country);
CREATE INDEX IF NOT EXISTS idx_ai_bot_visits_user_agent ON ai_bot_visits(user_agent);

-- Example queries for analytics
-- Total visits: SELECT COUNT(*) FROM ai_bot_visits;
-- Visits by country: SELECT country, COUNT(*) as count FROM ai_bot_visits GROUP BY country ORDER BY count DESC;
-- Recent visits: SELECT * FROM ai_bot_visits ORDER BY created_at DESC LIMIT 100;
