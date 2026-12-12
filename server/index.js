import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { initDatabase, hydratePhraseRow, hydrateAttemptRow, UPLOADS_DIR } from './db.js';
import { ACCENTS, L1_PROFILES, SEED_MINIMAL_PAIRS, SEED_STRESS_DRILLS } from './seedData.js';
import { analyzeSpeech, cleanWord, getPhraseWords, getWordPronunciation } from './analyzer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function estimateCustomPhraseMeta(rawText, focusTitle) {
  const cleaned = String(rawText || '').trim().replace(/\s+/g, ' ');
  const words = getPhraseWords(cleaned);
  const stopWords = new Set([
    'a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'for', 'by', 'with', 'and', 'or', 'but',
    'is', 'are', 'was', 'were', 'be', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'this', 'that'
  ]);
  const stressed = words
    .map(word => {
      const clean = cleanWord(word);
      if (!clean || stopWords.has(clean)) return null;
      const pronunciation = getWordPronunciation(clean);
      if (pronunciation?.arpabet && /[12]/.test(pronunciation.arpabet)) return clean;
      return clean.length >= 4 ? clean : null;
    })
    .filter(Boolean);
  const isQuestion = cleaned.endsWith('?');
  const contour = words.map((w, idx) => {
    const isStr = stressed.includes(cleanWord(w));
    if (idx === words.length - 1) return isQuestion ? 0.84 : 0.36;
    return isStr ? 0.72 + ((idx % 3) * 0.05) : 0.32;
  });

  const pronunciations = words
    .map(word => getWordPronunciation(cleanWord(word)))
    .filter(Boolean);
  const ipa = pronunciations.length
    ? pronunciations.map(p => p.ipa).join(' ')
    : 'IPA unavailable for one or more words';
  const wordCount = words.length;
  const targetWpm = wordCount > 12 ? 150 : wordCount > 7 ? 145 : 140;

  return {
    focus: (focusTitle || '').trim() || 'Custom Practice Phrase',
    text: cleaned,
    stressed: [...new Set(stressed)],
    contour: contour.length ? contour : [0.5],
    contourNote: isQuestion ? 'Question rise at end' : 'Statement fall at end',
    targetWpm,
    accents: {
      'en-US': {
        ipa,
        tip: 'Listen at 0.88× first, tap difficult words to drill them individually, then record and compare Native → You.'
      },
      'en-GB': {
        ipa: 'Custom phrase · British RP model',
        tip: 'Keep crisp T sounds, relax post-vowel Rs, and reduce function words (to, for, the, of) into light schwas.'
      },
      'en-AU': {
        ipa: 'Custom phrase · Australian English model',
        tip: 'Focus on smooth vowel transitions, non-rhotic trailing Rs, and relaxed connected linking.'
      }
    },
    sounds: [
      { symbol: 'Custom', words: 'Tap any word chip', cue: 'Click any word above to isolate it at 0.7× speed.' }
    ]
  };
}

function computeStats(db) {
  const profileRow = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  const attemptRows = db.prepare('SELECT * FROM attempts ORDER BY created_at DESC LIMIT 200').all();
  const mpRows = db.prepare('SELECT * FROM minimal_pair_attempts ORDER BY created_at DESC LIMIT 500').all();
  const stressRows = db.prepare('SELECT * FROM stress_attempts ORDER BY created_at DESC LIMIT 500').all();
  const phraseRows = db.prepare('SELECT id, category FROM phrases').all();

  const scoredAttempts = attemptRows.filter(r => typeof r.score === 'number');
  const averageScore = scoredAttempts.length
    ? Math.round(scoredAttempts.reduce((acc, r) => acc + r.score, 0) / scoredAttempts.length)
    : null;
  const bestScore = scoredAttempts.length
    ? Math.max(...scoredAttempts.map(r => r.score))
    : null;

  const practicedPhraseIds = new Set(attemptRows.map(r => r.phrase_id));

  // Today count & streak across all activity types
  const allDates = [
    ...attemptRows.map(r => r.created_at),
    ...mpRows.map(r => r.created_at),
    ...stressRows.map(r => r.created_at)
  ];
  const dayKey = iso => String(iso || '').slice(0, 10);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCount = allDates.filter(d => dayKey(d) === todayStr).length;

  const activeDays = new Set(allDates.map(dayKey).filter(Boolean));
  let streakDays = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (activeDays.has(key)) {
      streakDays++;
    } else if (i > 0) {
      break;
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  // Score trend (oldest -> newest of last 16 scored takes)
  const scoreTrend = scoredAttempts
    .slice(0, 16)
    .reverse()
    .map((r, idx) => ({
      index: idx + 1,
      score: r.score,
      accent: r.accent,
      createdAt: r.created_at
    }));

  // Category progress
  const categories = ['shifters', 'everyday', 'workplace', 'tricky', 'custom'];
  const categoryProgress = categories.map(cat => {
    const inCat = phraseRows.filter(p => p.category === cat);
    const done = inCat.filter(p => practicedPhraseIds.has(p.id)).length;
    return { category: cat, practiced: done, total: inCat.length };
  });

  // Minimal-pair mastery by contrast
  const contrastMap = new Map();
  for (const pair of SEED_MINIMAL_PAIRS) {
    if (!contrastMap.has(pair.contrast)) {
      contrastMap.set(pair.contrast, {
        contrast: pair.contrast,
        label: pair.contrastLabel,
        attempts: 0,
        correct: 0
      });
    }
  }
  for (const r of mpRows) {
    const entry = contrastMap.get(r.contrast);
    if (entry) {
      entry.attempts++;
      if (r.is_correct) entry.correct++;
    }
  }
  const contrastMastery = Array.from(contrastMap.values()).map(c => ({
    ...c,
    accuracy: c.attempts ? Math.round((c.correct / c.attempts) * 100) : null
  }));

  // Stress & intonation mastery
  const wordStressRows = stressRows.filter(r => r.drill_type === 'word-stress');
  const intonationRows = stressRows.filter(r => r.drill_type === 'intonation');
  const stressStats = {
    wordStressAttempts: wordStressRows.length,
    wordStressAccuracy: wordStressRows.length
      ? Math.round((wordStressRows.filter(r => r.is_correct).length / wordStressRows.length) * 100)
      : null,
    intonationAttempts: intonationRows.length,
    intonationAccuracy: intonationRows.length
      ? Math.round((intonationRows.filter(r => r.is_correct).length / intonationRows.length) * 100)
      : null
  };

  // Top recurring phoneme diagnostics
  const diagCounts = new Map();
  for (const r of attemptRows) {
    const diags = JSON.parse(r.diagnostics_json || '[]');
    for (const d of diags) {
      const prev = diagCounts.get(d.sound) || { sound: d.sound, tip: d.tip, count: 0 };
      prev.count++;
      diagCounts.set(d.sound, prev);
    }
  }
  const topDiagnostics = Array.from(diagCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return {
    totalSessions: attemptRows.length + mpRows.length + stressRows.length,
    shadowingTakes: attemptRows.length,
    uniquePhrasesPracticed: practicedPhraseIds.size,
    totalPhrases: phraseRows.length,
    averageScore,
    bestScore,
    streakDays,
    todayCount,
    dailyGoal: profileRow ? profileRow.daily_goal : 10,
    scoreTrend,
    categoryProgress,
    contrastMastery,
    stressStats,
    topDiagnostics
  };
}

export function createApp({ dbPath } = {}) {
  const db = initDatabase(dbPath);
  const app = express();

  const allowedOrigins = String(process.env.ACCENTLAB_ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
  app.use(cors(allowedOrigins.length ? {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin not allowed'));
    }
  } : {}));
  app.use(express.json({ limit: '2mb' }));

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      cb(null, UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const extMap = {
        'audio/webm': '.webm',
        'audio/mp4': '.m4a',
        'audio/ogg': '.ogg',
        'audio/wav': '.wav',
        'audio/mpeg': '.mp3'
      };
      const baseMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
      const ext = extMap[baseMime] || '.webm';
      cb(null, `take-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
    }
  });

  const upload = multer({
    storage,
    limits: { fileSize: 12 * 1024 * 1024, files: 1, fields: 20 }, // 12 MB cap
    fileFilter: (_req, file, cb) => {
      const type = String(file.mimetype || '').toLowerCase();
      if (/^audio\/(webm|mp4|ogg|wav|mpeg|x-wav|x-m4a)$/.test(type)) return cb(null, true);
      return cb(new Error('Only audio uploads are supported.'));
    }
  });

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Single bootstrap endpoint
  app.get('/api/bootstrap', (_req, res) => {
    const profileRow = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    const phrases = db.prepare('SELECT * FROM phrases ORDER BY is_custom DESC, rowid ASC').all().map(hydratePhraseRow);
    const attempts = db.prepare('SELECT * FROM attempts ORDER BY created_at DESC LIMIT 40').all().map(hydrateAttemptRow);

    res.json({
      profile: {
        displayName: profileRow.display_name,
        targetAccent: profileRow.target_accent,
        nativeLanguage: profileRow.native_language,
        dailyGoal: profileRow.daily_goal,
        updatedAt: profileRow.updated_at
      },
      accents: ACCENTS,
      l1Profiles: L1_PROFILES,
      phrases,
      minimalPairs: SEED_MINIMAL_PAIRS,
      stressDrills: SEED_STRESS_DRILLS,
      attempts,
      stats: computeStats(db)
    });
  });

  // Profile
  app.get('/api/profile', (_req, res) => {
    const row = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json({
      displayName: row.display_name,
      targetAccent: row.target_accent,
      nativeLanguage: row.native_language,
      dailyGoal: row.daily_goal,
      updatedAt: row.updated_at
    });
  });

  app.patch('/api/profile', (req, res) => {
    const current = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    const displayName = typeof req.body.displayName === 'string' && req.body.displayName.trim()
      ? req.body.displayName.trim().slice(0, 60)
      : current.display_name;
    const targetAccent = ACCENTS[req.body.targetAccent] ? req.body.targetAccent : current.target_accent;
    const nativeLanguage = L1_PROFILES[req.body.nativeLanguage] ? req.body.nativeLanguage : current.native_language;
    const dailyGoal = Number.isFinite(Number(req.body.dailyGoal))
      ? Math.max(3, Math.min(50, Math.round(Number(req.body.dailyGoal))))
      : current.daily_goal;
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE profile
      SET display_name = ?, target_accent = ?, native_language = ?, daily_goal = ?, updated_at = ?
      WHERE id = 1
    `).run(displayName, targetAccent, nativeLanguage, dailyGoal, now);

    res.json({
      profile: { displayName, targetAccent, nativeLanguage, dailyGoal, updatedAt: now },
      stats: computeStats(db)
    });
  });

  // Phrases CRUD
  app.get('/api/phrases', (req, res) => {
    const { category } = req.query;
    const rows = category
      ? db.prepare('SELECT * FROM phrases WHERE category = ? ORDER BY is_custom DESC, rowid ASC').all(String(category))
      : db.prepare('SELECT * FROM phrases ORDER BY is_custom DESC, rowid ASC').all();
    res.json({ phrases: rows.map(hydratePhraseRow) });
  });

  app.post('/api/phrases', (req, res) => {
    const text = String(req.body.text || '').trim();
    if (text.length < 3 || text.length > 1000) {
      return res.status(400).json({ error: 'Phrase text must be between 3 and 1000 characters.' });
    }
    const meta = estimateCustomPhraseMeta(text, req.body.focus);
    const id = `custom-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO phrases (
        id, category, focus, text, stressed_json, contour_json, contour_note,
        target_wpm, accents_json, sounds_json, is_custom, created_at
      ) VALUES (?, 'custom', ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `).run(
      id,
      meta.focus,
      meta.text,
      JSON.stringify(meta.stressed),
      JSON.stringify(meta.contour),
      meta.contourNote,
      meta.targetWpm,
      JSON.stringify(meta.accents),
      JSON.stringify(meta.sounds),
      now
    );

    const saved = db.prepare('SELECT * FROM phrases WHERE id = ?').get(id);
    return res.status(201).json({ phrase: hydratePhraseRow(saved), stats: computeStats(db) });
  });

  app.delete('/api/phrases/:id', (req, res) => {
    const row = db.prepare('SELECT id, is_custom FROM phrases WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Phrase not found.' });
    if (!row.is_custom) return res.status(400).json({ error: 'Built-in curriculum phrases cannot be deleted.' });
    db.prepare('DELETE FROM phrases WHERE id = ?').run(req.params.id);
    return res.json({ deleted: req.params.id, stats: computeStats(db) });
  });

  // Stateless Speech Analysis
  app.post('/api/analyze', (req, res) => {
    const { targetText, transcript, durationSec, confidence, targetWpm } = req.body || {};
    if (!targetText) return res.status(400).json({ error: 'targetText is required.' });
    const analysis = analyzeSpeech({
      targetText,
      transcript: transcript || '',
      durationSec: Number(durationSec) || 0,
      confidence: confidence !== undefined && confidence !== null ? Number(confidence) : null,
      targetWpm: Number(targetWpm) || 140
    });
    return res.json({ analysis });
  });

  // Shadowing Attempts (supports multipart audio upload OR JSON)
  app.post('/api/attempts', upload.single('audio'), (req, res) => {
    const body = req.body || {};
    const phraseId = String(body.phraseId || 'unknown');
    const phraseText = String(body.phraseText || '').trim();
    if (!phraseText) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({ error: 'phraseText is required.' });
    }

    const accent = ACCENTS[body.accent] ? body.accent : 'en-US';
    const transcript = String(body.transcript || '').trim();
    const durationSec = Math.max(0, Number(body.durationSec) || 0);
    const confidence = body.confidence !== undefined && body.confidence !== '' ? Number(body.confidence) : null;
    const targetWpm = Number(body.targetWpm) || 140;

    const analysis = analyzeSpeech({
      targetText: phraseText,
      transcript,
      durationSec,
      confidence,
      targetWpm
    });

    const audioFilename = req.file ? req.file.filename : null;
    const now = new Date().toISOString();

    const info = db.prepare(`
      INSERT INTO attempts (
        phrase_id, phrase_text, accent, transcript, score, verdict,
        matched_count, total_words, wpm, duration_sec, audio_filename,
        word_results_json, diagnostics_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      phraseId,
      phraseText,
      accent,
      transcript,
      analysis.score,
      analysis.verdict,
      analysis.matchedCount,
      analysis.totalWords,
      analysis.wpm,
      durationSec,
      audioFilename,
      JSON.stringify(analysis.wordResults),
      JSON.stringify(analysis.diagnostics),
      now
    );

    const saved = db.prepare('SELECT * FROM attempts WHERE id = ?').get(info.lastInsertRowid);
    return res.status(201).json({
      attempt: hydrateAttemptRow(saved),
      analysis,
      stats: computeStats(db)
    });
  });

  app.get('/api/attempts', (req, res) => {
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 40));
    const rows = db.prepare('SELECT * FROM attempts ORDER BY created_at DESC LIMIT ?').all(limit);
    res.json({ attempts: rows.map(hydrateAttemptRow) });
  });

  app.delete('/api/attempts/:id', (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT * FROM attempts WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Attempt not found.' });
    db.prepare('DELETE FROM attempts WHERE id = ?').run(id);
    if (row.audio_filename) {
      const safePath = path.join(UPLOADS_DIR, path.basename(row.audio_filename));
      fs.unlink(safePath, () => {});
    }
    return res.json({ deleted: id, stats: computeStats(db) });
  });

  // Stream uploaded recording safely
  app.get('/api/recordings/:filename', (req, res) => {
    const safeName = path.basename(String(req.params.filename || ''));
    const fullPath = path.join(UPLOADS_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'Recording not found.' });
    }
    return res.sendFile(fullPath);
  });

  // Minimal Pairs
  app.get('/api/minimal-pairs', (_req, res) => {
    res.json({ minimalPairs: SEED_MINIMAL_PAIRS });
  });

  app.post('/api/minimal-pairs/attempt', (req, res) => {
    const { pairId, contrast, mode, targetWord, selectedWord, accent } = req.body || {};
    if (!pairId || !contrast || !targetWord || !selectedWord) {
      return res.status(400).json({ error: 'Missing required minimal pair fields.' });
    }
    const isCorrect = cleanWord(targetWord) === cleanWord(selectedWord) ? 1 : 0;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO minimal_pair_attempts (
        pair_id, contrast, mode, target_word, selected_word, is_correct, accent, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      String(pairId),
      String(contrast),
      String(mode || 'listen'),
      String(targetWord),
      String(selectedWord),
      isCorrect,
      ACCENTS[accent] ? accent : 'en-US',
      now
    );

    return res.status(201).json({
      isCorrect: Boolean(isCorrect),
      stats: computeStats(db)
    });
  });

  // Word Stress & Intonation Drills
  app.get('/api/stress-drills', (_req, res) => {
    res.json({ stressDrills: SEED_STRESS_DRILLS });
  });

  app.post('/api/stress-drills/attempt', (req, res) => {
    const { drillId, drillType, selectedAnswer, expectedAnswer } = req.body || {};
    if (!drillId || !drillType || selectedAnswer === undefined || expectedAnswer === undefined) {
      return res.status(400).json({ error: 'Missing required drill fields.' });
    }
    const isCorrect = String(selectedAnswer) === String(expectedAnswer) ? 1 : 0;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO stress_attempts (
        drill_id, drill_type, is_correct, selected_answer, expected_answer, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      String(drillId),
      String(drillType),
      isCorrect,
      String(selectedAnswer),
      String(expectedAnswer),
      now
    );

    return res.status(201).json({
      isCorrect: Boolean(isCorrect),
      stats: computeStats(db)
    });
  });

  // Stats & Reset
  app.get('/api/stats', (_req, res) => {
    res.json({ stats: computeStats(db) });
  });

  app.get('/api/pronunciation', (req, res) => {
    const word = cleanWord(req.query.word);
    if (!word) return res.status(400).json({ error: 'word is required.' });
    if (word.length > 80) return res.status(400).json({ error: 'word must be 80 characters or fewer.' });
    const pronunciation = getWordPronunciation(word);
    if (!pronunciation) {
      return res.status(404).json({ error: 'Word was not found in the offline pronunciation dictionary.' });
    }
    return res.json({ word, ...pronunciation });
  });

  app.post('/api/stats/reset', (_req, res) => {
    const audioFiles = db.prepare('SELECT audio_filename FROM attempts WHERE audio_filename IS NOT NULL').all();
    db.exec('DELETE FROM attempts; DELETE FROM minimal_pair_attempts; DELETE FROM stress_attempts;');
    for (const row of audioFiles) {
      const safePath = path.join(UPLOADS_DIR, path.basename(row.audio_filename));
      fs.unlink(safePath, () => {});
    }
    res.json({ reset: true, stats: computeStats(db) });
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` });
  });

  app.use((err, _req, res, _next) => {
    const status = err?.statusCode >= 400 && err.statusCode < 500 ? err.statusCode : 500;
    const message = status === 500 ? 'Internal server error.' : err.message;
    if (status === 500) console.error(err);
    res.status(status).json({ error: message });
  });

  // Production SPA static serving
  const clientDist = path.resolve(__dirname, '../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  return { app, db };
}

// Start server if run directly
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const PORT = Number(process.env.PORT) || 4000;
  const { app } = createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AccentLab API running on http://localhost:${PORT}`);
  });
}
