CREATE UNIQUE INDEX IF NOT EXISTS one_daily_ai ON issues (substr(published,1,10)) WHERE channel='ai';
