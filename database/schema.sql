-- CookCraft API — SQLite Database Schema
-- Matches the table initialized automatically by src/db/database.js

CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  ingredients TEXT NOT NULL,          -- JSON array of non-empty strings
  instructions TEXT NOT NULL,
  prep_time INTEGER NOT NULL CHECK (prep_time >= 0),
  cook_time INTEGER NOT NULL CHECK (cook_time >= 0),
  servings INTEGER NOT NULL CHECK (servings >= 1),
  created_at TEXT NOT NULL,           -- ISO-8601 UTC timestamp
  updated_at TEXT NOT NULL            -- ISO-8601 UTC timestamp
);
