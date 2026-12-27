CREATE TABLE IF NOT EXISTS public_digests (
  issue_id TEXT PRIMARY KEY,
  published TEXT NOT NULL,
  payload TEXT NOT NULL,
  received TEXT NOT NULL
);
