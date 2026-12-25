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

  // Templates: ready-made texts that can be added to many days at once
  db.exec(`
    CREATE TABLE IF NOT EXISTS templates (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      text       TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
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
function addEntry(text, happenedAt, minutes) {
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

// ---------- Templates ----------

// Newest first
function listTemplates() {
  return db.prepare('SELECT * FROM templates ORDER BY id DESC').all();
}

function getTemplate(id) {
  return db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
}

function addTemplate(text) {
  const now = new Date().toISOString();
  db.prepare('INSERT INTO templates (text, created_at, updated_at) VALUES (?, ?, ?)').run(text, now, now);
}

function updateTemplate(id, text) {
  db.prepare('UPDATE templates SET text = ?, updated_at = ? WHERE id = ?').run(text, new Date().toISOString(), id);
}

function deleteTemplate(id) {
  db.prepare('DELETE FROM templates WHERE id = ?').run(id);
}

function deleteAllTemplates() {
  db.prepare('DELETE FROM templates').run();
}

// ---------- Templates: add an entry to many days ----------

// An entry of the same day with the same text, written by hand (calendar meetings are never touched)
function findOwnEntry(text, from, to) {
  return db.prepare(
    'SELECT id FROM entries WHERE text = ? AND source_id IS NULL AND happened_at >= ? AND happened_at < ? ORDER BY happened_at LIMIT 1'
  ).get(text, from, to);
}

// For the confirmation: how many entries will be added and how many will be overwritten.
// days: [{ happenedAt, from, to }] from templates.js
function previewTemplateApply(text, days) {
  const overwrite = days.filter((day) => findOwnEntry(text, day.from, day.to)).length;
  return { add: days.length - overwrite, overwrite };
}

// Writes the text on every day. If the day already has this text, that entry gets the new time and minutes
// (it is overwritten, not duplicated). Transaction: either all days are written or none.
// Returns { added, updated }
function applyTemplateEntries(text, days, minutes) {
  const now = new Date().toISOString();
  const insert = db.prepare(
    'INSERT INTO entries (text, happened_at, minutes, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  );
  const update = db.prepare('UPDATE entries SET happened_at = ?, minutes = ?, updated_at = ? WHERE id = ?');

  return db.transaction(() => {
    const result = { added: 0, updated: 0 };
    days.forEach((day) => {
      const existing = findOwnEntry(text, day.from, day.to);
      if (existing) {
        update.run(day.happenedAt, minutes, now, existing.id);
        result.updated += 1;
      } else {
        insert.run(text, day.happenedAt, minutes, now, now);
        result.added += 1;
      }
    });
    return result;
  })();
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

module.exports = { initDb, addMeetings, getLastEntryTime, listEntries, getEntry, addEntry, updateEntry, deleteEntry, deleteEntries,
  listTemplates, getTemplate, addTemplate, updateTemplate, deleteTemplate, deleteAllTemplates,
  previewTemplateApply, applyTemplateEntries,
};