import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../index.js';
import { alignTranscript, normalizeSpokenText, getWordPronunciation } from '../analyzer.js';

function startTestServer() {
  const { app, db } = createApp({ dbPath: ':memory:' });
  return new Promise(resolve => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, db, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('Arbitrary-word normalization and offline pronunciation lookup', () => {
  assert.equal(normalizeSpokenText("I can't meet 2 people at 25%"), 'i can not meet two people at twenty five percent');
  const pronunciation = getWordPronunciation('architecture');
  assert.ok(pronunciation?.ipa.startsWith('/'));
  const results = alignTranscript('We need forty rooms tomorrow.', 'we need forty rooms yesterday');
  assert.equal(results.length, 5);
  assert.equal(results.find(r => r.target === 'tomorrow')?.status, 'miss');
});

test('Full-stack API lifecycle: bootstrap, custom phrase, analysis, attempts, minimal pairs, stress drills, profile', async () => {
  const { server, db, baseUrl } = await startTestServer();
  try {
    // 1. Bootstrap
    const bootRes = await fetch(`${baseUrl}/api/bootstrap`);
    assert.equal(bootRes.status, 200);
    const boot = await bootRes.json();
    assert.equal(boot.phrases.length, 20);
    assert.equal(boot.minimalPairs.length, 24);
    assert.equal(boot.stressDrills.length, 14);
    assert.equal(boot.profile.targetAccent, 'en-US');

    // 2. Update profile
    const profRes = await fetch(`${baseUrl}/api/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName: 'Alex', targetAccent: 'en-GB', nativeLanguage: 'spanish', dailyGoal: 12 })
    });
    assert.equal(profRes.status, 200);
    const prof = await profRes.json();
    assert.equal(prof.profile.displayName, 'Alex');
    assert.equal(prof.profile.targetAccent, 'en-GB');
    assert.equal(prof.profile.nativeLanguage, 'spanish');

    // 3. Create custom phrase
    const phraseRes = await fetch(`${baseUrl}/api/phrases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Could we review the architecture proposal tomorrow?', focus: 'Interview Prep' })
    });
    assert.equal(phraseRes.status, 201);
    const { phrase } = await phraseRes.json();
    assert.equal(phrase.isCustom, true);
    assert.equal(phrase.category, 'custom');

    // 4. Submit shadowing attempt with phoneme diagnostic trigger (TH -> S)
    const attemptRes = await fetch(`${baseUrl}/api/attempts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phraseId: 'tr-1',
        phraseText: 'I think this Thursday is the third birthday this month.',
        accent: 'en-GB',
        transcript: 'I sink this Thursday is the third birthday this month',
        durationSec: 4.5,
        confidence: 0.91
      })
    });
    assert.equal(attemptRes.status, 201);
    const attemptData = await attemptRes.json();
    assert.ok(attemptData.analysis.score >= 75 && attemptData.analysis.score < 100);
    assert.ok(attemptData.analysis.diagnostics.some(d => d.sound.includes('TH')));
    assert.equal(attemptData.stats.shadowingTakes, 1);

    // 5. Log minimal pair attempt
    const mpRes = await fetch(`${baseUrl}/api/minimal-pairs/attempt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pairId: 'mp-1',
        contrast: 'i_long_short',
        mode: 'listen',
        targetWord: 'sheep',
        selectedWord: 'sheep',
        accent: 'en-GB'
      })
    });
    assert.equal(mpRes.status, 201);
    const mpData = await mpRes.json();
    assert.equal(mpData.isCorrect, true);

    // 6. Log stress drill attempt
    const stRes = await fetch(`${baseUrl}/api/stress-drills/attempt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        drillId: 'st-2',
        drillType: 'word-stress',
        selectedAnswer: '1',
        expectedAnswer: '1'
      })
    });
    assert.equal(stRes.status, 201);
    const stData = await stRes.json();
    assert.equal(stData.isCorrect, true);
    assert.equal(stData.stats.stressStats.wordStressAccuracy, 100);

    // 7. Delete custom phrase
    const delRes = await fetch(`${baseUrl}/api/phrases/${phrase.id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);
  } finally {
    server.close();
    db.close();
  }
});
