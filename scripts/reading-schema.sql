CREATE TABLE IF NOT EXISTS reading_counts (
  day TEXT NOT NULL,
  article TEXT NOT NULL,
  language TEXT NOT NULL,
  event TEXT NOT NULL,
  source TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, article, language, event, source)
) WITHOUT ROWID;
