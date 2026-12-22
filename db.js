const { app } = require('electron');
const path = require('path');
const Database = require('better-sqlite3');

let db;

function initDb() {
  db = new Database(path.join(app.getPath('userData'), 'notes.db'));
  db.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      text        TEXT NOT NULL,
      happened_at TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    )
  `);
}

function listEntries(from, to) {
  return db.prepare(
    'SELECT * FROM entries WHERE happened_at >= ? AND happened_at < ? ORDER BY happened_at'
  ).all(from, to);
}

function getEntry(id) {
  return db.prepare('SELECT * FROM entries WHERE id = ?').get(id);
}

function addEntry(text, happenedAt) {
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO entries (text, happened_at, created_at, updated_at) VALUES (?, ?, ?, ?)'
  ).run(text, happenedAt, now, now);
}

function updateEntry(id, text, happenedAt) {
  db.prepare(
    'UPDATE entries SET text = ?, happened_at = ?, updated_at = ? WHERE id = ?'
  ).run(text, happenedAt, new Date().toISOString(), id);
}

function deleteEntry(id) {
  db.prepare('DELETE FROM entries WHERE id = ?').run(id);
}

// When the latest entry was written, in milliseconds (0 if there are none)
function getLastEntryTime() {
  const { time } = db.prepare('SELECT MAX(created_at) AS time FROM entries').get();
  return time ? new Date(time).getTime() : 0;
}

module.exports = { initDb, getLastEntryTime, listEntries, getEntry, addEntry, updateEntry, deleteEntry };