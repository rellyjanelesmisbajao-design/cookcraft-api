const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

let dbInstance = null;

function getDbPath() {
  return process.env.DB_PATH || path.join(__dirname, "..", "..", "cookcraft.db");
}

function getDb() {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(getDbPath());
    dbInstance.exec("PRAGMA journal_mode = WAL;");
    initDatabase(dbInstance);
  }
  return dbInstance;
}

function initDatabase(db = getDb()) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      ingredients TEXT NOT NULL,
      instructions TEXT NOT NULL,
      prep_time INTEGER NOT NULL CHECK (prep_time >= 0),
      cook_time INTEGER NOT NULL CHECK (cook_time >= 0),
      servings INTEGER NOT NULL CHECK (servings >= 1),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  getDb,
  initDatabase,
  closeDb,
};
