import React, { useMemo, useState } from 'react';
import { Volume2, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import ContourCanvas from './ContourCanvas.jsx';
import { api } from '../api.js';

const INTONATION_OPTIONS = [
  { id: 'falling', label: 'Falling (↘)', desc: 'Statements, WH-questions, agreement tags' },
  { id: 'rising', label: 'Rising (↗)', desc: 'Yes/No questions, genuine uncertainty' },
  { id: 'rise-fall', label: 'Rising then Falling (↗ ↘)', desc: 'Choices ("A or B?") & lists' }
];

export default function StressIntonationLab({ stressDrills, speech, stats, theme, onStatsUpdate }) {
  const [subMode, setSubMode] = useState('word-stress'); // 'word-stress' | 'intonation'
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);

  const drills = useMemo(
    () => stressDrills.filter(d => d.type === subMode),
    [stressDrills, subMode]
  );

  const current = drills[idx % Math.max(1, drills.length)] || null;

  const switchMode = next => {
    setSubMode(next);
    setIdx(0);
    setSelected(null);
  };

  const handleNext = () => {
    setIdx(prev => (prev + 1) % Math.max(1, drills.length));
    setSelected(null);
  };

  const handleSelectSyllable = async sylIdx => {
    if (!current || selected !== null) return;
    setSelected(sylIdx);
    speech.speak(current.speakText || current.word, { rate: 0.85 });
    try {
      const res = await api.logStressAttempt({
        drillId: current.id,
        drillType: 'word-stress',
        selectedAnswer: String(sylIdx),
        expectedAnswer: String(current.stressIndex)
      });
      onStatsUpdate(res.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectIntonation = async patternId => {
    if (!current || selected !== null) return;
    setSelected(patternId);
    try {
      const res = await api.logStressAttempt({
        drillId: current.id,
        drillType: 'intonation',
        selectedAnswer: patternId,
        expectedAnswer: current.pattern
      });
      onStatsUpdate(res.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const isCorrect =
    selected !== null &&
    (subMode === 'word-stress' ? selected === current?.stressIndex : selected === current?.pattern);

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stress &amp; Intonation Coach</h1>
          <p className="page-subtitle">
            Master English rhythm by spotting primary syllable stress and natural sentence pitch melodies.
          </p>
        </div>

        <div className="accent-switcher" role="tablist">
          <button
            type="button"
            id="stress-mode-word"
            className={`accent-btn ${subMode === 'word-stress' ? 'active' : ''}`}
            onClick={() => switchMode('word-stress')}
          >
            Word Stress
          </button>
          <button
            type="button"
            id="stress-mode-intonation"
            className={`accent-btn ${subMode === 'intonation' ? 'active' : ''}`}
            onClick={() => switchMode('intonation')}
          >
            Intonation Patterns
          </button>
        </div>
      </div>

      {current && (
        <div className="studio-grid">
          <section className="card stack-md">
            <div className="row-between">
              <span className="badge mono">
                Drill {(idx % drills.length) + 1} / {drills.length}
              </span>
              <span className="text-xs muted">
                {subMode === 'word-stress'
                  ? stats?.stressStats?.wordStressAccuracy !== null && stats?.stressStats?.wordStressAccuracy !== undefined
                    ? `Word Stress Accuracy: ${stats.stressStats.wordStressAccuracy}%`
                    : 'Tap the primary stressed syllable'
                  : stats?.stressStats?.intonationAccuracy !== null && stats?.stressStats?.intonationAccuracy !== undefined
                    ? `Intonation Accuracy: ${stats.stressStats.intonationAccuracy}%`
                    : 'Match the sentence pitch contour'}
              </span>
            </div>

            {subMode === 'word-stress' ? (
              <>
                <div style={{ textAlign: 'center', paddingTop: 8 }}>
                  <div className="text-sm muted" style={{ marginBottom: 6 }}>{current.context}</div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => speech.speak(current.speakText || current.word, { rate: 0.85 })}
                  >
                    <Volume2 size={14} />
                    Hear Spoken Example
                  </button>
                </div>

                <div className="syllable-row">
                  {current.syllables.map((syl, sIdx) => {
                    let cls = '';
                    if (selected !== null) {
                      if (sIdx === current.stressIndex) cls = 'correct';
                      else if (sIdx === selected) cls = 'wrong';
                    }
                    return (
                      <button
                        key={`${syl}-${sIdx}`}
                        type="button"
                        id={`syllable-btn-${sIdx}`}
                        className={`syllable-btn ${cls}`}
                        disabled={selected !== null}
                        onClick={() => handleSelectSyllable(sIdx)}
                      >
                        {selected !== null && sIdx === current.stressIndex ? syl.toUpperCase() : syl}
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <div className="panel-subtle stack-sm">
                    <div className="row-between">
                      <div className="row-wrap" style={{ fontWeight: 600, color: isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                        {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                        <span>
                          {isCorrect ? 'Correct primary stress!' : 'Notice where the stress lands:'}{' '}
                          <span className="mono">{current.ipa}</span>
                        </span>
                      </div>
                      <button type="button" id="next-stress-btn" className="btn btn-primary btn-sm" onClick={handleNext}>
                        Next
                        <ArrowRight size={14} />
                      </button>
                    </div>
                    <p className="text-xs muted" style={{ margin: 0 }}>{current.rule}</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="panel-subtle stack-sm">
                  <div style={{ fontSize: 22, fontFamily: 'var(--font-serif)', lineHeight: 1.25 }}>
                    "{current.sentence}"
                  </div>
                  <div className="row-wrap">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => speech.speak(current.sentence, { rate: 0.92, trackWords: true })}
                    >
                      <Volume2 size={14} />
                      Listen &amp; Shadow
                    </button>
                  </div>
                  {selected !== null && (
                    <div style={{ paddingTop: 6 }}>
                      <div className="row-between text-xs muted" style={{ marginBottom: 4 }}>
                        <span>Melody Curve</span>
                        <strong>{current.patternLabel}</strong>
                      </div>
                      <ContourCanvas contour={current.contour} playhead={speech.playhead} theme={theme} />
                    </div>
                  )}
                </div>

                <div className="stack-sm">
                  {INTONATION_OPTIONS.map(opt => {
                    let style = { textAlign: 'left', justifyContent: 'space-between', padding: '12px 14px' };
                    if (selected !== null) {
                      if (opt.id === current.pattern) {
                        style = { ...style, borderColor: 'var(--success)', background: 'var(--success-soft)' };
                      } else if (opt.id === selected) {
                        style = { ...style, borderColor: 'var(--danger)', background: 'var(--danger-soft)' };
                      }
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className="btn btn-secondary"
                        style={style}
                        disabled={selected !== null}
                        onClick={() => handleSelectIntonation(opt.id)}
                      >
                        <div>
                          <div style={{ fontWeight: 700 }}>{opt.label}</div>
                          <div className="text-xs muted" style={{ fontWeight: 400 }}>{opt.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <div className="panel-subtle stack-sm">
                    <div className="row-between">
                      <span style={{ fontWeight: 600, color: isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                        {isCorrect ? `Correct — ${current.patternLabel}` : `Expected ${current.patternLabel}`}
                      </span>
                      <button type="button" className="btn btn-primary btn-sm" onClick={handleNext}>
                        Next Sentence
                        <ArrowRight size={14} />
                      </button>
                    </div>
                    <p className="text-xs muted" style={{ margin: 0 }}>{current.explanation}</p>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Right Guide Panel */}
          <aside className="card stack-md">
            <span className="label-caps">Why Rhythm Matters</span>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Native listeners rely on <strong>stressed syllables</strong> and <strong>pitch movement</strong> even more than individual consonants to recognize words quickly.
            </p>
            <div className="stack-sm">
              <div className="panel-subtle">
                <div className="text-xs" style={{ fontWeight: 700 }}>3 Ingredients of Stressed Syllables</div>
                <div className="text-xs muted" style={{ marginTop: 3 }}>
                  1. Slightly higher pitch · 2. Noticeably longer vowel duration · 3. Clearer, unreduced vowel quality.
                </div>
              </div>
              <div className="panel-subtle">
                <div className="text-xs" style={{ fontWeight: 700 }}>Noun vs. Verb Stress Shift</div>
                <div className="text-xs muted" style={{ marginTop: 3 }}>
                  Words like <em>present, record, project, contrast</em> stress syllable 1 as nouns (PRO-ject) and syllable 2 as verbs (pro-JECT).
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
