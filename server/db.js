import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { SEED_PHRASES } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

export function initDatabase(customDbPath) {
  const dbPath = customDbPath || process.env.ACCENTLAB_DB_PATH || path.join(DATA_DIR, 'accentlab.db');
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      display_name TEXT NOT NULL DEFAULT 'Learner',
      target_accent TEXT NOT NULL DEFAULT 'en-US',
      native_language TEXT NOT NULL DEFAULT 'general',
      daily_goal INTEGER NOT NULL DEFAULT 10,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS phrases (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      focus TEXT NOT NULL,
      text TEXT NOT NULL,
      stressed_json TEXT NOT NULL,
      contour_json TEXT NOT NULL,
      contour_note TEXT NOT NULL,
      target_wpm INTEGER NOT NULL DEFAULT 140,
      accents_json TEXT NOT NULL,
      sounds_json TEXT NOT NULL,
      is_custom INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phrase_id TEXT NOT NULL,
      phrase_text TEXT NOT NULL,
      accent TEXT NOT NULL,
      transcript TEXT NOT NULL DEFAULT '',
      score INTEGER,
      verdict TEXT NOT NULL DEFAULT 'Recorded',
      matched_count INTEGER NOT NULL DEFAULT 0,
      total_words INTEGER NOT NULL DEFAULT 0,
      wpm INTEGER,
      duration_sec REAL NOT NULL DEFAULT 0,
      audio_filename TEXT,
      word_results_json TEXT NOT NULL DEFAULT '[]',
      diagnostics_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS minimal_pair_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pair_id TEXT NOT NULL,
      contrast TEXT NOT NULL,
      mode TEXT NOT NULL,
      target_word TEXT NOT NULL,
      selected_word TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      accent TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stress_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      drill_id TEXT NOT NULL,
      drill_type TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      selected_answer TEXT NOT NULL,
      expected_answer TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Seed default profile
  const now = new Date().toISOString();
  db.prepare(`
    INSERT OR IGNORE INTO profile (id, display_name, target_accent, native_language, daily_goal, updated_at)
    VALUES (1, 'Learner', 'en-US', 'general', 10, ?)
  `).run(now);

  // Seed curated phrases
  const insertPhrase = db.prepare(`
    INSERT OR IGNORE INTO phrases (
      id, category, focus, text, stressed_json, contour_json, contour_note,
      target_wpm, accents_json, sounds_json, is_custom, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
  `);

  for (const p of SEED_PHRASES) {
    insertPhrase.run(
      p.id,
      p.category,
      p.focus,
      p.text,
      JSON.stringify(p.stressed || []),
      JSON.stringify(p.contour || []),
      p.contourNote || 'Natural cadence',
      p.targetWpm || 140,
      JSON.stringify(p.accents || {}),
      JSON.stringify(p.sounds || []),
      now
    );
  }

  return db;
}

export function hydratePhraseRow(row) {
  return {
    id: row.id,
    category: row.category,
    focus: row.focus,
    text: row.text,
    stressed: JSON.parse(row.stressed_json || '[]'),
    contour: JSON.parse(row.contour_json || '[]'),
    contourNote: row.contour_note,
    targetWpm: row.target_wpm,
    accents: JSON.parse(row.accents_json || '{}'),
    sounds: JSON.parse(row.sounds_json || '[]'),
    isCustom: Boolean(row.is_custom),
    createdAt: row.created_at
  };
}

export function hydrateAttemptRow(row) {
  return {
    id: row.id,
    phraseId: row.phrase_id,
    phraseText: row.phrase_text,
    accent: row.accent,
    transcript: row.transcript,
    score: row.score,
    verdict: row.verdict,
    matchedCount: row.matched_count,
    totalWords: row.total_words,
    wpm: row.wpm,
    durationSec: row.duration_sec,
    audioUrl: row.audio_filename ? `/api/recordings/${encodeURIComponent(row.audio_filename)}` : null,
    wordResults: JSON.parse(row.word_results_json || '[]'),
    diagnostics: JSON.parse(row.diagnostics_json || '[]'),
    createdAt: row.created_at
  };
}
