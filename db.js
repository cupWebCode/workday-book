const { app } = require('electron');
const path = require('path');
const Database = require('better-sqlite3');

let db;

// ---------- Database: open and prepare the table ----------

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

  // Migration: older databases do not have the column for calendar meetings yet
  const columns = db.pragma('table_info(entries)').map((column) => column.name);
  if (!columns.includes('source_id')) db.exec('ALTER TABLE entries ADD COLUMN source_id TEXT');
  // Migration: time spent on the entry in minutes, empty if it is not set
  if (!columns.includes('minutes')) db.exec('ALTER TABLE entries ADD COLUMN minutes INTEGER');
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS entries_source_id ON entries (source_id)');
}

// ---------- Entries: read, add, update, delete ----------

function listEntries(from, to) {
  return db.prepare(
    'SELECT * FROM entries WHERE happened_at >= ? AND happened_at < ? ORDER BY happened_at'
  ).all(from, to);
}

function getEntry(id) {
  return db.prepare('SELECT * FROM entries WHERE id = ?').get(id);
}

// The quick window does not send minutes, so they are empty by default
function addEntry(text, happenedAt, minutes = null) {
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO entries (text, happened_at, minutes, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(text, happenedAt, minutes, now, now);
}

function updateEntry(id, text, happenedAt, minutes) {
  db.prepare(
    'UPDATE entries SET text = ?, happened_at = ?, minutes = ?, updated_at = ? WHERE id = ?'
  ).run(text, happenedAt, minutes, new Date().toISOString(), id);
}

function deleteEntry(id) {
  db.prepare('DELETE FROM entries WHERE id = ?').run(id);
}

// Deletes several entries at once.
// Transaction: either all of them are deleted or none
function deleteEntries(ids) {
  const remove = db.prepare('DELETE FROM entries WHERE id = ?');
  db.transaction(() => ids.forEach((id) => remove.run(id)))();
}

// ---------- Reminder ----------

// When the latest own entry was written (not from the calendar), in milliseconds (0 if there are none)
function getLastEntryTime() {
  const { time } = db.prepare('SELECT MAX(created_at) AS time FROM entries WHERE source_id IS NULL').get();
  return time ? new Date(time).getTime() : 0;
}

// ---------- Calendar meetings ----------

// Adds calendar meetings and returns how many are new.
// OR IGNORE skips meetings that were added before, so your edits stay
function addMeetings(meetings) {
  const now = new Date().toISOString();
  const insert = db.prepare(
    'INSERT OR IGNORE INTO entries (text, happened_at, created_at, updated_at, source_id) VALUES (?, ?, ?, ?, ?)'
  );
  // Transaction: either all meetings are saved or none
  return db.transaction(() => meetings.reduce(
    (count, meeting) => count + insert.run(meeting.text, meeting.happenedAt, now, now, meeting.sourceId).changes, 0
  ))();
}

module.exports = { initDb, addMeetings, getLastEntryTime, listEntries, getEntry, addEntry, updateEntry, deleteEntry, deleteEntries };