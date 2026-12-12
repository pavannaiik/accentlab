import React, { useMemo, useState } from 'react';
import { Volume2, Shuffle, Mic, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { api } from '../api.js';

const SpeechRecognitionCtor =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition || null : null;

export default function MinimalPairsLab({ minimalPairs, accent, speech, stats, onStatsUpdate }) {
  const contrasts = useMemo(() => {
    const map = new Map();
    for (const p of minimalPairs) {
      if (!map.has(p.contrast)) map.set(p.contrast, p.contrastLabel);
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [minimalPairs]);

  const [selectedContrast, setSelectedContrast] = useState(contrasts[0]?.id || 'i_long_short');
  const [mode, setMode] = useState('listen'); // 'listen' | 'compare'
  const [pairIdx, setPairIdx] = useState(0);
  const [mysterySide, setMysterySide] = useState(() => (Math.random() < 0.5 ? 'A' : 'B'));
  const [pickedSide, setPickedSide] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Speak check state
  const [speakTargetSide, setSpeakTargetSide] = useState('A');
  const [listeningMic, setListeningMic] = useState(false);
  const [speakResult, setSpeakResult] = useState(null);

  const pairsInContrast = useMemo(
    () => minimalPairs.filter(p => p.contrast === selectedContrast),
    [minimalPairs, selectedContrast]
  );

  const currentPair = pairsInContrast[pairIdx % Math.max(1, pairsInContrast.length)] || null;
  const masteryInfo = stats?.contrastMastery?.find(c => c.contrast === selectedContrast);

  const nextQuestion = (nextIdx = pairIdx + 1) => {
    setPairIdx(nextIdx % Math.max(1, pairsInContrast.length));
    setMysterySide(Math.random() < 0.5 ? 'A' : 'B');
    setPickedSide(null);
    setSpeakResult(null);
  };

  const handleSelectContrast = id => {
    setSelectedContrast(id);
    setPairIdx(0);
    setMysterySide(Math.random() < 0.5 ? 'A' : 'B');
    setPickedSide(null);
    setSpeakResult(null);
  };

  const playMystery = () => {
    if (!currentPair) return;
    const targetWord = mysterySide === 'A' ? currentPair.wordA : currentPair.wordB;
    speech.speak(targetWord, { rate: 0.88 });
  };

  const playBothContrast = async () => {
    if (!currentPair) return;
    await speech.speak(currentPair.wordA, { rate: 0.85 });
    await new Promise(r => setTimeout(r, 380));
    await speech.speak(currentPair.wordB, { rate: 0.85 });
  };

  const handlePickChoice = async side => {
    if (!currentPair || pickedSide || submitting) return;
    setPickedSide(side);
    setSubmitting(true);
    const targetWord = mysterySide === 'A' ? currentPair.wordA : currentPair.wordB;
    const selectedWord = side === 'A' ? currentPair.wordA : currentPair.wordB;
    try {
      const res = await api.logMinimalPairAttempt({
        pairId: currentPair.id,
        contrast: currentPair.contrast,
        mode: 'listen',
        targetWord,
        selectedWord,
        accent
      });
      onStatsUpdate(res.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSpeakCheck = () => {
    if (!currentPair || !SpeechRecognitionCtor || listeningMic) return;
    const targetWord = speakTargetSide === 'A' ? currentPair.wordA : currentPair.wordB;
    const rec = new SpeechRecognitionCtor();
    rec.lang = accent;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    setListeningMic(true);
    setSpeakResult(null);

    rec.onresult = async event => {
      const alts = Array.from(event.results[0]).map(r => r.transcript.trim().toLowerCase());
      const heard = alts[0] || '';
      const matched = alts.some(a => a.includes(targetWord.toLowerCase()));
      setSpeakResult({ heard, matched, targetWord });
      setListeningMic(false);
      try {
        const res = await api.logMinimalPairAttempt({
          pairId: currentPair.id,
          contrast: currentPair.contrast,
          mode: 'speak',
          targetWord,
          selectedWord: matched ? targetWord : (heard || 'missed'),
          accent
        });
        onStatsUpdate(res.stats);
      } catch (_) {}
    };

    rec.onerror = () => {
      setListeningMic(false);
      setSpeakResult({ error: 'Could not capture speech—check microphone permission or try Chrome/Edge/Safari.' });
    };
    rec.onend = () => setListeningMic(false);
    rec.start();
  };

  const isCorrect = pickedSide !== null && pickedSide === mysterySide;

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Minimal Pairs Lab</h1>
          <p className="page-subtitle">
            Train your ear and articulation on single-sound contrasts that frequently cause accent confusion.
          </p>
        </div>

        <div className="accent-switcher" role="tablist">
          <button
            type="button"
            className={`accent-btn ${mode === 'listen' ? 'active' : ''}`}
            onClick={() => setMode('listen')}
          >
            Ear Quiz
          </button>
          <button
            type="button"
            className={`accent-btn ${mode === 'compare' ? 'active' : ''}`}
            onClick={() => setMode('compare')}
          >
            Compare &amp; Speak
          </button>
        </div>
      </div>

      {/* Contrast Pack Pills */}
      <div className="pill-bar">
        {contrasts.map(c => {
          const info = stats?.contrastMastery?.find(m => m.contrast === c.id);
          return (
            <button
              key={c.id}
              type="button"
              className={`pill ${selectedContrast === c.id ? 'active' : ''}`}
              onClick={() => handleSelectContrast(c.id)}
            >
              {c.label}
              {info?.accuracy !== null && info?.accuracy !== undefined ? ` · ${info.accuracy}%` : ''}
            </button>
          );
        })}
      </div>

      {currentPair && (
        <div className="studio-grid">
          <section className="card stack-md">
            <div className="row-between">
              <div className="row-wrap">
                <span className="badge mono">
                  Pair {(pairIdx % pairsInContrast.length) + 1} / {pairsInContrast.length}
                </span>
                <span className="text-sm" style={{ fontWeight: 600 }}>{currentPair.contrastLabel}</span>
              </div>
              {masteryInfo?.attempts > 0 && (
                <span className="badge badge-primary">
                  Mastery: {masteryInfo.accuracy}% ({masteryInfo.correct}/{masteryInfo.attempts})
                </span>
              )}
            </div>

            {mode === 'listen' ? (
              <>
                <div className="panel-subtle row-between">
                  <div>
                    <div className="text-sm" style={{ fontWeight: 600 }}>Step 1 · Play the mystery word</div>
                    <div className="text-xs muted">Listen closely and pick which of the two words was spoken.</div>
                  </div>
                  <button type="button" id="play-mystery-word-btn" className="btn btn-primary" onClick={playMystery}>
                    <Volume2 size={16} />
                    Play Sound
                  </button>
                </div>

                <div className="pair-stage">
                  {['A', 'B'].map(side => {
                    const word = side === 'A' ? currentPair.wordA : currentPair.wordB;
                    const ipa = side === 'A' ? currentPair.ipaA : currentPair.ipaB;
                    let cls = '';
                    if (pickedSide) {
                      if (side === mysterySide) cls = 'correct';
                      else if (side === pickedSide) cls = 'wrong';
                    }
                    return (
                      <button
                        key={side}
                        type="button"
                        id={`pair-choice-${side.toLowerCase()}`}
                        className={`pair-choice ${cls}`}
                        disabled={Boolean(pickedSide)}
                        onClick={() => handlePickChoice(side)}
                      >
                        <div className="pair-word">{word}</div>
                        <div className="mono text-sm muted">{ipa}</div>
                      </button>
                    );
                  })}
                </div>

                {pickedSide && (
                  <div className="panel-subtle stack-sm">
                    <div className="row-between">
                      <div className="row-wrap" style={{ fontWeight: 600, color: isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                        {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                        <span>
                          {isCorrect
                            ? `Spot on! That was "${mysterySide === 'A' ? currentPair.wordA : currentPair.wordB}".`
                            : `That was "${mysterySide === 'A' ? currentPair.wordA : currentPair.wordB}". Replay both to hear the contrast.`}
                        </span>
                      </div>
                      <div className="row-wrap">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={playBothContrast}>
                          Hear Both
                        </button>
                        <button type="button" id="next-pair-btn" className="btn btn-primary btn-sm" onClick={() => nextQuestion()}>
                          Next Pair
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs muted" style={{ margin: 0 }}>{currentPair.cue}</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="text-sm muted" style={{ margin: 0 }}>
                  Click either word to hear it isolated, play both back-to-back, or speak one aloud to verify your distinction.
                </p>

                <div className="pair-stage">
                  {['A', 'B'].map(side => {
                    const word = side === 'A' ? currentPair.wordA : currentPair.wordB;
                    const ipa = side === 'A' ? currentPair.ipaA : currentPair.ipaB;
                    const selected = speakTargetSide === side;
                    return (
                      <div
                        key={side}
                        className="pair-choice"
                        style={{ borderColor: selected ? 'var(--primary)' : undefined }}
                        onClick={() => {
                          setSpeakTargetSide(side);
                          speech.speak(word, { rate: 0.82 });
                        }}
                      >
                        <div className="pair-word">{word}</div>
                        <div className="mono text-sm muted">{ipa}</div>
                        <div className="text-xs muted" style={{ marginTop: 8 }}>
                          {selected ? 'Selected target · click to hear' : 'Click to hear & select'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="row-between">
                  <div className="row-wrap">
                    <button type="button" className="btn btn-secondary" onClick={playBothContrast}>
                      <Volume2 size={15} />
                      Hear {currentPair.wordA} → {currentPair.wordB}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!SpeechRecognitionCtor || listeningMic}
                      onClick={handleSpeakCheck}
                    >
                      <Mic size={15} />
                      {listeningMic
                        ? 'Listening…'
                        : `Speak "${speakTargetSide === 'A' ? currentPair.wordA : currentPair.wordB}"`}
                    </button>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => nextQuestion()}>
                    <Shuffle size={14} />
                    Next Pair
                  </button>
                </div>

                {speakResult && (
                  <div className="panel-subtle text-sm">
                    {speakResult.error ? (
                      <span className="muted">{speakResult.error}</span>
                    ) : speakResult.matched ? (
                      <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                        Clear distinction! Speech recognition heard "{speakResult.heard}".
                      </span>
                    ) : (
                      <span style={{ color: 'var(--warning)', fontWeight: 600 }}>
                        Heard "{speakResult.heard || 'nothing'}" instead of "{speakResult.targetWord}". {currentPair.cue}
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </section>

          {/* Right Sidebar: Articulatory Cue & Pack Overview */}
          <aside className="card stack-md">
            <div>
              <span className="label-caps">Articulatory Cue</span>
              <p className="text-sm" style={{ margin: '8px 0 0' }}>{currentPair.cue}</p>
            </div>

            <hr className="divider" style={{ margin: 0 }} />

            <div className="stack-sm">
              <span className="label-caps">All Pairs in This Contrast</span>
              {pairsInContrast.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  className="panel-subtle row-between"
                  style={{
                    cursor: 'pointer',
                    textAlign: 'left',
                    borderColor: idx === pairIdx % pairsInContrast.length ? 'var(--primary)' : undefined
                  }}
                  onClick={() => nextQuestion(idx)}
                >
                  <span style={{ fontWeight: 600 }}>
                    {p.wordA} <span className="muted">vs</span> {p.wordB}
                  </span>
                  <span className="mono text-xs muted">{p.ipaA} · {p.ipaB}</span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
