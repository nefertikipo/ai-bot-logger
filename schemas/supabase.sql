-- AI Bot Visits Table for Supabase
-- Run this in your Supabase SQL Editor to create the table

CREATE TABLE IF NOT EXISTS ai_bot_visits (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  user_agent TEXT NOT NULL,
  ip_address TEXT,
  country TEXT,
  url TEXT NOT NULL,
  method TEXT NOT NULL,
  referer TEXT,
  headers JSONB,
  cf_ray TEXT,
  cf_connecting_ip TEXT,

  -- Indexes for common queries
  CONSTRAINT ai_bot_visits_created_at_idx CHECK (created_at IS NOT NULL)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_ai_bot_visits_created_at ON ai_bot_visits(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_bot_visits_user_agent ON ai_bot_visits USING gin(to_tsvector('english', user_agent));
CREATE INDEX IF NOT EXISTS idx_ai_bot_visits_country ON ai_bot_visits(country);
CREATE INDEX IF NOT EXISTS idx_ai_bot_visits_url ON ai_bot_visits USING gin(to_tsvector('english', url));

-- Enable Row Level Security (optional, but recommended)
ALTER TABLE ai_bot_visits ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows service_role to insert (for the Worker)
CREATE POLICY "Allow service role to insert" ON ai_bot_visits
  FOR INSERT
  WITH CHECK (true);

-- Create a policy for reading (adjust based on your needs)
CREATE POLICY "Allow authenticated users to read" ON ai_bot_visits
  FOR SELECT
  USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Optional: Create a view for common analytics queries
CREATE OR REPLACE VIEW ai_bot_visits_summary AS
SELECT
  DATE_TRUNC('day', created_at) as date,
  COUNT(*) as total_visits,
  COUNT(DISTINCT ip_address) as unique_ips,
  COUNT(DISTINCT country) as countries_count,
  jsonb_object_agg(country, country_count) as visits_by_country
FROM (
  SELECT
    created_at,
    ip_address,
    country,
    COUNT(*) OVER (PARTITION BY country) as country_count
  FROM ai_bot_visits
) subquery
GROUP BY DATE_TRUNC('day', created_at)
ORDER BY date DESC;
