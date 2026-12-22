-- First-party analytics for lut.openanthropic.com (D1: lut-studio-db).
--
-- Privacy boundary is enforced at write time in src/worker.js: no IP address is
-- ever stored, the user agent is reduced to a short family label, the referrer
-- to a bare hostname, and the visitor id is a random string the browser
-- generates (localStorage) that is not derived from anything about the device.
--
-- `day` is the ASIA/SHANGHAI (UTC+8) calendar day, computed by the worker, so a
-- report line matches what the machine's owner calls "yesterday".
--
-- Apply with:
--   npx wrangler d1 execute lut-studio-db --remote --file scripts/analytics-schema.sql

-- One row per pageview (a navigation, or a client-side route if one is ever added).
CREATE TABLE IF NOT EXISTS visits (
  day         TEXT    NOT NULL,     -- YYYY-MM-DD, UTC+8
  ts          INTEGER NOT NULL,     -- unix seconds
  vid         TEXT    NOT NULL,     -- random first-party visitor id
  path        TEXT    NOT NULL,     -- normalized pathname
  ref         TEXT    NOT NULL DEFAULT '',  -- referrer hostname, '' = direct
  country     TEXT    NOT NULL DEFAULT '',
  lang        TEXT    NOT NULL DEFAULT '',  -- zh-CN / en / ...
  device      TEXT    NOT NULL DEFAULT '',  -- desktop | tablet | mobile
  client      TEXT    NOT NULL DEFAULT 'browser',
  new_visitor INTEGER NOT NULL DEFAULT 0,
  vw          INTEGER,              -- viewport width, px
  ua          TEXT    NOT NULL DEFAULT ''   -- short family label, not the raw UA
);
CREATE INDEX IF NOT EXISTS idx_visits_day  ON visits(day);
CREATE INDEX IF NOT EXISTS idx_visits_vid  ON visits(day, vid);
CREATE INDEX IF NOT EXISTS idx_visits_path ON visits(day, path);

-- Named interaction events: the product funnel (photo opened, look applied,
-- export finished, ...). `meta` is a small JSON object, truncated at write time.
CREATE TABLE IF NOT EXISTS events (
  day      TEXT    NOT NULL,
  ts       INTEGER NOT NULL,
  vid      TEXT    NOT NULL,
  name     TEXT    NOT NULL,
  path     TEXT    NOT NULL DEFAULT '',
  meta     TEXT    NOT NULL DEFAULT '',
  country  TEXT    NOT NULL DEFAULT '',
  device   TEXT    NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_events_day  ON events(day, name);
CREATE INDEX IF NOT EXISTS idx_events_name ON events(name);
CREATE INDEX IF NOT EXISTS idx_events_name_vid ON events(name, vid);
CREATE INDEX IF NOT EXISTS idx_events_name_look ON events(name, json_extract(meta, '$.d'), vid) WHERE meta != '';
CREATE INDEX IF NOT EXISTS idx_events_vid  ON events(day, vid);

-- One row per pageview, emitted on pagehide: this is the field data that says
-- whether the site actually feels fast for real visitors on real networks.
CREATE TABLE IF NOT EXISTS vitals (
  day     TEXT    NOT NULL,
  ts      INTEGER NOT NULL,
  vid     TEXT    NOT NULL,
  path    TEXT    NOT NULL,
  device  TEXT    NOT NULL DEFAULT '',
  country TEXT    NOT NULL DEFAULT '',
  lcp     INTEGER,                  -- ms
  inp     INTEGER,                  -- ms
  cls     INTEGER,                  -- CLS * 1000
  ttfb    INTEGER,                  -- ms
  fcp     INTEGER                   -- ms
);
CREATE INDEX IF NOT EXISTS idx_vitals_day ON vitals(day, path);

-- Crawler fetches. This is how we find out whether Googlebot/Bingbot/AI
-- crawlers actually visit us, and which pages they refuse to spend on.
CREATE TABLE IF NOT EXISTS bot_hits (
  day    TEXT    NOT NULL,
  ts     INTEGER NOT NULL,
  bot    TEXT    NOT NULL,          -- googlebot / bingbot / gptbot / other ...
  path   TEXT    NOT NULL,
  status INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_bot_day ON bot_hits(day, bot);

-- Custom-service enquiries submitted through /services. Text only: the visitor's
-- photos are never uploaded to this endpoint. Contact details are voluntary and
-- used only to reply.
CREATE TABLE IF NOT EXISTS leads (
  day      TEXT    NOT NULL,         -- YYYY-MM-DD, UTC+8
  ts       INTEGER NOT NULL,         -- unix seconds
  name     TEXT    NOT NULL,
  contact  TEXT    NOT NULL,         -- email or WeChat the visitor chose to leave
  kind     TEXT    NOT NULL DEFAULT 'other', -- custom_lut | grading | other
  app      TEXT    NOT NULL DEFAULT '',
  link     TEXT    NOT NULL DEFAULT '',      -- reference / portfolio URL
  message  TEXT    NOT NULL,
  lang     TEXT    NOT NULL DEFAULT '',
  country  TEXT    NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_leads_day ON leads(day);

-- Short-lived download rate-limit keys: SHA-256(salt|IP|path), never a raw IP.
CREATE TABLE IF NOT EXISTS download_limits (
  key        TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL   -- unix seconds
);
CREATE INDEX IF NOT EXISTS idx_download_limits_expires ON download_limits(expires_at);

-- Optional update/service notification contacts left by visitors (email or WeChat).
CREATE TABLE IF NOT EXISTS subscribers (
  day      TEXT    NOT NULL,         -- YYYY-MM-DD, UTC+8
  ts       INTEGER NOT NULL,
  contact  TEXT    NOT NULL,         -- email or WeChat the visitor chose to leave
  lang     TEXT    NOT NULL DEFAULT '',
  country  TEXT    NOT NULL DEFAULT '',
  source   TEXT    NOT NULL DEFAULT '' -- download | support
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_subscribers_contact ON subscribers(contact);
CREATE INDEX IF NOT EXISTS idx_subscribers_day ON subscribers(day);

-- Accounts for the login-required .cube downloads. Passwords are stored as a
-- salted PBKDF2-HMAC-SHA-256 hash; sessions store only SHA-256(session token).
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  salt          TEXT NOT NULL,
  created_at    INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Short-lived auth attempt counters keyed by SHA-256(action|IP).
CREATE TABLE IF NOT EXISTS auth_limits (
  key        TEXT PRIMARY KEY,
  count      INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_auth_limits_expires ON auth_limits(expires_at);

-- Short-lived OAuth state values (one row per login attempt).
CREATE TABLE IF NOT EXISTS oauth_states (
  state      TEXT PRIMARY KEY,
  provider   TEXT NOT NULL,
  next       TEXT NOT NULL DEFAULT '',
  return_to  TEXT NOT NULL DEFAULT '',
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_oauth_states_expires ON oauth_states(expires_at);

-- Provider identity link (GitHub/Google/Microsoft/Apple) -> local user.
CREATE TABLE IF NOT EXISTS oauth_accounts (
  provider         TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  user_id          TEXT NOT NULL,
  email            TEXT NOT NULL DEFAULT '',
  created_at       INTEGER NOT NULL,
  PRIMARY KEY (provider, provider_user_id)
);
CREATE INDEX IF NOT EXISTS idx_oauth_accounts_user ON oauth_accounts(user_id);

-- OAuth logins without an email (TikTok, sometimes X/Facebook) must supply
-- one before a new account is created.
CREATE TABLE IF NOT EXISTS oauth_pending (
  token            TEXT PRIMARY KEY,
  provider         TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  expires_at       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_oauth_pending_expires ON oauth_pending(expires_at);


-- Download statistics aggregates. /api/stats reads only these small tables.
-- download_history: one-time historical baseline of unique people, keyed by
-- 'pack' or 'look:<id>'. download_counts: one row per (key, signed-in account)
-- with the number of successful downloads; populated on every success.
-- download_totals: one row per key (small, bounded by 65 keys), recomputed from
-- that key's download_counts rows after each successful download, so /api/stats
-- never scans the per-account table.
CREATE TABLE IF NOT EXISTS download_history (
  key    TEXT PRIMARY KEY,
  people INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS download_counts (
  key        TEXT NOT NULL,
  vid        TEXT NOT NULL,
  n          INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, vid)
);
CREATE INDEX IF NOT EXISTS idx_download_counts_key ON download_counts(key);

CREATE TABLE IF NOT EXISTS download_totals (
  key        TEXT PRIMARY KEY,
  clicks     INTEGER NOT NULL DEFAULT 0,
  people     INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0
);
