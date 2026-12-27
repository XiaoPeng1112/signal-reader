CREATE TABLE IF NOT EXISTS issues (issue_id TEXT PRIMARY KEY, published TEXT NOT NULL, channel TEXT NOT NULL, payload TEXT NOT NULL, received TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS flags (viewer TEXT NOT NULL, story_id TEXT NOT NULL, flag TEXT NOT NULL, PRIMARY KEY(viewer,story_id,flag));
