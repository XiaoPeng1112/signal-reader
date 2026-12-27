CREATE TABLE IF NOT EXISTS sge (
  date TEXT NOT NULL PRIMARY KEY,
  close REAL NOT NULL CHECK (close > 0 AND close = round(close, 2)),
  url TEXT NOT NULL,
  received TEXT NOT NULL
);
