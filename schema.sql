CREATE TABLE IF NOT EXISTS gifts(id TEXT PRIMARY KEY, secret TEXT, name TEXT, title TEXT, story TEXT, amount INTEGER, got INTEGER DEFAULT 0, upi TEXT, link TEXT, ip TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS marks(wish TEXT, ip TEXT, type TEXT, PRIMARY KEY(wish, ip, type));
