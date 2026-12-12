import { dictionary } from 'cmu-pronouncing-dictionary';

export function cleanWord(w) {
  return String(w || '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}']/gu, '')
    .replace(/&/g, 'and')
    .replace(/^'+|'+$/g, '');
}

export function getPhraseWords(text) {
  return normalizeSpokenText(text).split(/\s+/).filter(Boolean);
}

const ARPABET_IPA = {
  AA: 'ɑ', AE: 'æ', AH: 'ə', AO: 'ɔ', AW: 'aʊ', AY: 'aɪ',
  B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', EH: 'ɛ', ER: 'ɜ',
  EY: 'eɪ', F: 'f', G: 'ɡ', HH: 'h', IH: 'ɪ', IY: 'i',
  JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ',
  OW: 'oʊ', OY: 'ɔɪ', P: 'p', R: 'r', S: 's', SH: 'ʃ',
  T: 't', TH: 'θ', UH: 'ʊ', UW: 'u', V: 'v', W: 'w',
  Y: 'j', Z: 'z', ZH: 'ʒ'
};

export function getWordPronunciation(word) {
  const key = cleanWord(word);
  if (!key) return null;
  const arpabet = dictionary[key] || dictionary[`${key}(1)`] || null;
  if (!arpabet) return null;
  const tokens = String(arpabet).trim().split(/\s+/);
  const ipa = tokens.map(token => {
    const stress = token.match(/[012]$/)?.[0];
    const phone = token.replace(/[012]$/, '');
    const symbol = ARPABET_IPA[phone] || phone.toLowerCase();
    if (stress === '1') return `ˈ${symbol}`;
    if (stress === '2') return `ˌ${symbol}`;
    return symbol;
  }).join('');
  return { arpabet: String(arpabet), ipa: `/${ipa}/` };
}

const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen'
];
const TENS_WORDS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function expandInteger(value) {
  if (!Number.isFinite(value) || value < 0) return String(value);
  if (value < 20) return NUMBER_WORDS[value];
  if (value < 100) {
    const tens = TENS_WORDS[Math.floor(value / 10)];
    const remainder = value % 10;
    return remainder ? `${tens} ${NUMBER_WORDS[remainder]}` : tens;
  }
  if (value < 1000) {
    const hundreds = Math.floor(value / 100);
    const remainder = value % 100;
    return `${NUMBER_WORDS[hundreds]} hundred${remainder ? ` ${expandInteger(remainder)}` : ''}`;
  }
  if (value < 1_000_000) {
    const thousands = Math.floor(value / 1000);
    const remainder = value % 1000;
    return `${expandInteger(thousands)} thousand${remainder ? ` ${expandInteger(remainder)}` : ''}`;
  }
  return String(value);
}

const CONTRACTIONS = {
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "can't": 'can not',
  "won't": 'will not',
  "wouldn't": 'would not',
  "couldn't": 'could not',
  "shouldn't": 'should not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
  "i'm": 'i am',
  "you're": 'you are',
  "we're": 'we are',
  "they're": 'they are',
  "i've": 'i have',
  "you've": 'you have',
  "we've": 'we have',
  "they've": 'they have',
  "i'll": 'i will',
  "you'll": 'you will',
  "we'll": 'we will',
  "they'll": 'they will',
  "it's": 'it is',
  "that's": 'that is',
  "there's": 'there is',
  "what's": 'what is'
};

export function normalizeSpokenText(text) {
  let normalized = String(text || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/%/g, ' percent ')
    .replace(/\$/g, ' dollars ')
    .replace(/(\d),(\d)/g, '$1$2')
    .replace(/\b(\d+)(st|nd|rd|th)\b/g, (_match, value) => expandInteger(Number(value)))
    .replace(/\b\d+\b/g, match => expandInteger(Number(match)))
    .trim();

  for (const [contraction, expansion] of Object.entries(CONTRACTIONS)) {
    normalized = normalized.replaceAll(contraction, expansion);
  }
  normalized = normalized
    .replace(/[“”"()[\]{},:;!?./—–-]/g, ' ')
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized.replace(/\s+/g, ' ').trim();
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

// Lightweight English phonetic skeleton to detect phonetic near-misses
function phoneticSkeleton(word) {
  let s = cleanWord(word).replace(/'/g, '');
  if (!s) return '';
  s = s
    .replace(/^kn/, 'n')
    .replace(/^wr/, 'r')
    .replace(/^wh/, 'w')
    .replace(/ph/g, 'f')
    .replace(/tion$/g, 'shn')
    .replace(/sion$/g, 'shn')
    .replace(/igh/g, 'i')
    .replace(/ough/g, 'o')
    .replace(/ck/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/q/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/ee|ea/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1');
  return s;
}

export function wordSimilarity(target, spoken) {
  const a = cleanWord(target);
  const b = cleanWord(spoken);
  if (!a || !b) return 0;
  if (a === b) return 1;
  const commonWords = new Set([
    'to', 'too', 'two', 'for', 'four', 'there', 'their', 'theyre',
    'your', 'youre', 'its', 'it', 'weather', 'whether', 'right', 'write',
    'write', 'no', 'know', 'new', 'knew', 'hear', 'here', 'sea', 'see'
  ]);
  if (commonWords.has(a) && commonWords.has(b) && phoneticSkeleton(a) === phoneticSkeleton(b)) {
    return 0.96;
  }
  const normA = a.replace(/'/g, '');
  const normB = b.replace(/'/g, '');
  if (normA === normB) return 0.97;

  const charDist = levenshtein(normA, normB);
  const charSim = Math.max(0, 1 - charDist / Math.max(normA.length, normB.length));

  const skA = phoneticSkeleton(a);
  const skB = phoneticSkeleton(b);
  const phonDist = levenshtein(skA, skB);
  const phonSim = skA && skB ? Math.max(0, 1 - phonDist / Math.max(skA.length, skB.length)) : 0;

  return Math.max(charSim, phonSim * 0.92);
}

// Sequence alignment (Needleman-Wunsch style) between target phrase and spoken transcript
export function alignTranscript(targetText, spokenText) {
  const targetRaw = getPhraseWords(targetText);
  const spokenRaw = getPhraseWords(spokenText);
  const m = targetRaw.length;
  const n = spokenRaw.length;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  const bt = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) { dp[i][0] = -i * 0.5; bt[i][0] = 2; }
  for (let j = 1; j <= n; j++) { dp[0][j] = -j * 0.35; bt[0][j] = 3; }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const sim = wordSimilarity(targetRaw[i - 1], spokenRaw[j - 1]);
      const matchScore = sim >= 0.85 ? 2.0 : (sim >= 0.55 ? 0.95 : -0.6);
      const diag = dp[i - 1][j - 1] + matchScore;
      const up = dp[i - 1][j] - 0.5;
      const left = dp[i][j - 1] - 0.35;
      if (diag >= up && diag >= left) {
        dp[i][j] = diag; bt[i][j] = 1;
      } else if (up >= left) {
        dp[i][j] = up; bt[i][j] = 2;
      } else {
        dp[i][j] = left; bt[i][j] = 3;
      }
    }
  }

  const results = new Array(m);
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    const step = bt[i][j];
    if (i > 0 && j > 0 && step === 1) {
      const sim = wordSimilarity(targetRaw[i - 1], spokenRaw[j - 1]);
      results[i - 1] = {
        target: targetRaw[i - 1],
        heard: spokenRaw[j - 1],
        similarity: Number(sim.toFixed(2)),
        status: sim >= 0.85 ? 'ok' : (sim >= 0.55 ? 'close' : 'miss')
      };
      i--; j--;
    } else if (i > 0 && (j === 0 || step === 2)) {
      results[i - 1] = { target: targetRaw[i - 1], heard: null, similarity: 0, status: 'miss' };
      i--;
    } else {
      j--;
    }
  }
  return results;
}

// Detect specific phoneme confusion patterns for actionable coaching
function detectPhonemeDiagnostics(wordResults) {
  const diagnostics = [];
  const seen = new Set();

  const addDiag = (key, sound, tip, example) => {
    if (seen.has(key)) return;
    seen.add(key);
    diagnostics.push({ sound, tip, example });
  };

  for (const item of wordResults) {
    if (item.status === 'ok') continue;
    const t = cleanWord(item.target);
    const h = cleanWord(item.heard || '');

    // TH confusion (/θ, ð/ -> s, z, t, d, f)
    if (t.includes('th') && (!h.includes('th') && (/[sztdbf]/.test(h) || !h))) {
      addDiag(
        'th',
        'TH (/θ, ð/)',
        'Place your tongue tip gently between your upper and lower front teeth instead of behind them.',
        h ? `"${item.target}" was heard as "${item.heard}"` : `Focus on the TH in "${item.target}"`
      );
    }

    // R / L confusion
    if ((t.includes('r') && h.includes('l') && !h.includes('r')) || (t.includes('l') && h.includes('r') && !h.includes('l'))) {
      addDiag(
        'rl',
        'R /r/ vs L /l/',
        'Keep the tongue tip completely off the roof of your mouth for /r/, and press it firmly behind your upper teeth for /l/.',
        `"${item.target}" → heard "${item.heard}"`
      );
    }

    // V / W / B confusion
    if ((t.includes('v') && (h.includes('w') || h.includes('b'))) || (t.includes('w') && h.includes('v'))) {
      addDiag(
        'vw',
        'V /v/ vs W /w/',
        'Rest top front teeth lightly on your lower lip for /v/; round both lips tightly without tooth contact for /w/.',
        `"${item.target}" → heard "${item.heard}"`
      );
    }

    // Tense /iː/ vs Lax /ɪ/ confusion
    if (/(ee|ea)/.test(t) && h && !/(ee|ea)/.test(h) && h.includes('i')) {
      addDiag(
        'ii',
        'Tense /iː/ vs Lax /ɪ/',
        'Hold tense /iː/ longer with a slight smile so it stays distinct from short relaxed /ɪ/.',
        `"${item.target}" → heard "${item.heard}"`
      );
    }

    // Dropped final consonant (-s, -z, -d, -t, -ed)
    if (h && t.length > h.length && t.startsWith(h) && /[sdztkpg]$/.test(t)) {
      addDiag(
        'final',
        'Word-Final Consonants',
        'Finish the ending consonant cleanly rather than dropping it before the next word.',
        `"${item.target}" → heard "${item.heard}"`
      );
    }
  }

  return diagnostics;
}

export function analyzeSpeech({ targetText, transcript, durationSec = 0, confidence = null, targetWpm = 140 }) {
  const words = getPhraseWords(targetText);
  const wpm = durationSec > 0.5 ? Math.round((words.length / durationSec) * 60) : null;

  let paceStatus = 'unknown';
  let paceFeedback = 'Record with your microphone to measure speaking pace.';
  if (wpm !== null) {
    if (wpm < targetWpm - 32) {
      paceStatus = 'slow';
      paceFeedback = `${wpm} WPM — deliberate drill pace; try linking words together on your next take.`;
    } else if (wpm > targetWpm + 35) {
      paceStatus = 'fast';
      paceFeedback = `${wpm} WPM — slightly rushed; hold stressed vowels a touch longer.`;
    } else {
      paceStatus = 'target';
      paceFeedback = `${wpm} WPM — right in the natural native cadence range.`;
    }
  }

  const trimmed = String(transcript || '').trim();
  if (!trimmed) {
    return {
      score: null,
      verdict: 'Recorded',
      matchedCount: 0,
      totalWords: words.length,
      wpm,
      paceStatus,
      paceFeedback,
      wordResults: words.map(w => ({ target: w, heard: null, similarity: 0, status: 'unscored' })),
      diagnostics: []
    };
  }

  const wordResults = alignTranscript(targetText, trimmed);
  const okCount = wordResults.filter(r => r.status === 'ok').length;
  const closeCount = wordResults.filter(r => r.status === 'close').length;
  const rawRatio = (okCount + closeCount * 0.58) / Math.max(1, wordResults.length);

  let score = Math.round(rawRatio * 100);
  if (typeof confidence === 'number' && confidence > 0 && confidence <= 1) {
    score = Math.round(score * 0.82 + confidence * 100 * 0.18);
  }
  score = Math.max(0, Math.min(100, score));

  let verdict = 'Keep practicing';
  if (score >= 90) verdict = 'Crisp & Natural';
  else if (score >= 76) verdict = 'Very Clear';
  else if (score >= 56) verdict = 'Getting Close';

  const diagnostics = detectPhonemeDiagnostics(wordResults);

  return {
    score,
    verdict,
    matchedCount: okCount,
    totalWords: wordResults.length,
    wpm,
    paceStatus,
    paceFeedback,
    wordResults,
    diagnostics
  };
}
