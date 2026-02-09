const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");
const defaultSettings = require("./defaultSettings");

const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "bmw-assistant.sqlite"));
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS guild_settings (
  guild_id TEXT PRIMARY KEY,
  json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS warnings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  moderator_id TEXT NOT NULL,
  reason TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_warnings_guild_user ON warnings(guild_id, user_id);
`);

const getStmt = db.prepare("SELECT json FROM guild_settings WHERE guild_id = ?");
const setStmt = db.prepare("INSERT INTO guild_settings (guild_id, json) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET json = excluded.json");

function getSettings(guildId) {
  const row = getStmt.get(guildId);
  if (!row) return { ...defaultSettings };
  try {
    const parsed = JSON.parse(row.json);
    return { ...defaultSettings, ...parsed };
  } catch {
    return { ...defaultSettings };
  }
}

function setSettings(guildId, partial) {
  const current = getSettings(guildId);
  const next = { ...current, ...partial };
  setStmt.run(guildId, JSON.stringify(next));
  return next;
}

function addWarning(guildId, userId, moderatorId, reason) {
  db.prepare("INSERT INTO warnings (guild_id, user_id, moderator_id, reason, created_at) VALUES (?, ?, ?, ?, ?)").run(
    guildId, userId, moderatorId, reason || null, Date.now()
  );
}

function listWarnings(guildId, userId, limit = 10) {
  return db.prepare("SELECT id, moderator_id, reason, created_at FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT ?")
    .all(guildId, userId, limit);
}

function clearWarnings(guildId, userId) {
  return db.prepare("DELETE FROM warnings WHERE guild_id = ? AND user_id = ?").run(guildId, userId).changes;
}

module.exports = { db, getSettings, setSettings, addWarning, listWarnings, clearWarnings };
