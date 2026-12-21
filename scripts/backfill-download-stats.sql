-- One-time backfill for the download statistics aggregate tables.
-- Run after the daily D1 row-read limit resets or the account is upgraded:
--   npx wrangler d1 execute lut-studio-db --remote --file scripts/backfill-download-stats.sql
-- All reads happen once here; /api/stats afterwards reads only the small tables.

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
CREATE INDEX IF NOT EXISTS idx_events_name ON events(name);

-- Historical baseline (old click events, deduped by people).
INSERT OR REPLACE INTO download_history (key, people)
SELECT 'pack', COUNT(DISTINCT vid) FROM events WHERE name = 'download_pack';

INSERT OR REPLACE INTO download_history (key, people)
SELECT 'look:' || json_extract(meta, '$.d'), COUNT(DISTINCT vid)
FROM events
WHERE name = 'look_download' AND json_extract(meta, '$.d') IS NOT NULL
GROUP BY json_extract(meta, '$.d');

-- Successful downloads already logged under the new names.
INSERT INTO download_counts (key, vid, n, updated_at)
SELECT 'pack', vid, COUNT(*), MAX(ts)
FROM events WHERE name = 'pack_downloaded' AND vid != 'srv'
GROUP BY vid
ON CONFLICT(key, vid) DO UPDATE SET n = excluded.n, updated_at = excluded.updated_at;

INSERT INTO download_counts (key, vid, n, updated_at)
SELECT 'look:' || json_extract(meta, '$.d'), vid, COUNT(*), MAX(ts)
FROM events
WHERE name = 'look_downloaded'
  AND json_extract(meta, '$.d') IS NOT NULL
  AND vid != 'srv'
GROUP BY json_extract(meta, '$.d'), vid
ON CONFLICT(key, vid) DO UPDATE SET n = excluded.n, updated_at = excluded.updated_at;

INSERT OR REPLACE INTO download_totals (key, clicks, people, updated_at)
SELECT key, COALESCE(SUM(n), 0), COUNT(*), COALESCE(MAX(updated_at), 0)
FROM download_counts
GROUP BY key;
