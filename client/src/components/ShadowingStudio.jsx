import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  Repeat,
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
  Trash2,
  Volume2,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import ContourCanvas from './ContourCanvas.jsx';
import WaveformCanvas from './WaveformCanvas.jsx';
import { useRecorder } from '../hooks/useRecorder.js';
import { api } from '../api.js';

const CATEGORIES = [
  { id: 'shifters', label: 'Accent Shifters' },
  { id: 'everyday', label: 'Everyday & Linking' },
  { id: 'workplace', label: 'Workplace' },
  { id: 'tricky', label: 'Tricky Sounds' },
  { id: 'custom', label: 'Custom Phrases' }
];

const ACCENT_META = {
  'en-US': { short: 'US', name: 'General American' },
  'en-GB': { short: 'UK', name: 'British RP' },
  'en-AU': { short: 'AU', name: 'Australian' }
};

function cleanWord(w) {
  return String(w || '').toLowerCase().replace(/[^a-z']/g, '').replace(/^'+|'+$/g, '');
}

export default function ShadowingStudio({
  phrases,
  accent,
  onAccentChange,
  l1Profile,
  speech,
  theme,
  onAttemptSaved,
  onPhraseCreated,
  onPhraseDeleted
}) {
  const [category, setCategory] = useState('shifters');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const [isLooping, setIsLooping] = useState(false);
  const [loopStatus, setLoopStatus] = useState('');
  const [comparingAccents, setComparingAccents] = useState(false);
  const [comparingTake, setComparingTake] = useState(false);

  // Custom phrase form
  const [customText, setCustomText] = useState('');
  const [customFocus, setCustomFocus] = useState('');
  const [customError, setCustomError] = useState('');
  const [creatingPhrase, setCreatingPhrase] = useState(false);

  // Last server-analyzed take
  const [analysis, setAnalysis] = useState(null);
  const [savedTranscript, setSavedTranscript] = useState('');
  const [savingTake, setSavingTake] = useState(false);
  const [manualText, setManualText] = useState('');

  const loopRef = useRef({ active: false, timer: null });
  const playbackAudioRef = useRef(null);

  const categoryPhrases = useMemo(
    () => phrases.filter(p => p.category === category),
    [phrases, category]
  );

  const currentPhrase = categoryPhrases[Math.min(phraseIdx, Math.max(0, categoryPhrases.length - 1))] || null;

  const stopLoop = () => {
    loopRef.current.active = false;
    if (loopRef.current.timer) clearTimeout(loopRef.current.timer);
    loopRef.current.timer = null;
    setIsLooping(false);
    setLoopStatus('');
    speech.stop();
  };

  const handleRecordingComplete = async ({ audioBlob, durationSec, transcript, confidence }) => {
    if (!currentPhrase) return;
    setSavingTake(true);
    try {
      const res = await api.submitAttempt({
        phraseId: currentPhrase.id,
        phraseText: currentPhrase.text,
        accent,
        transcript,
        durationSec,
        confidence,
        targetWpm: currentPhrase.targetWpm,
        audioBlob
      });
      setAnalysis(res.analysis);
      setSavedTranscript(transcript);
      onAttemptSaved(res.attempt, res.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingTake(false);
    }
  };

  const recorder = useRecorder({
    accent,
    onComplete: handleRecordingComplete
  });

  // Cleanup loop on unmount or phrase change
  useEffect(() => () => stopLoop(), []);

  const switchCategory = nextCat => {
    if (nextCat === category) return;
    stopLoop();
    recorder.reset();
    setCategory(nextCat);
    setPhraseIdx(0);
    setAnalysis(null);
    setSavedTranscript('');
    setSelectedWord(null);
  };

  const goToPhrase = nextIdx => {
    if (!categoryPhrases.length) return;
    stopLoop();
    recorder.reset();
    const wrapped = (nextIdx + categoryPhrases.length) % categoryPhrases.length;
    setPhraseIdx(wrapped);
    setAnalysis(null);
    setSavedTranscript('');
    setSelectedWord(null);
  };

  const handleListen = async () => {
    if (!currentPhrase) return;
    if (isLooping) stopLoop();
    await speech.speak(currentPhrase.text, { trackWords: true });
  };

  const runLoopCycle = async phrase => {
    if (!loopRef.current.active || !phrase) return;
    setLoopStatus('Listening to native model…');
    await speech.speak(phrase.text, { trackWords: true });
    if (!loopRef.current.active) return;

    const words = phrase.text.trim().split(/\s+/).length;
    let remaining = Math.max(3, Math.ceil(words / (2.0 * speech.rate)));
    setLoopStatus(`Your turn — shadow aloud (${remaining}s)…`);

    const tick = () => {
      if (!loopRef.current.active) return;
      remaining -= 1;
      if (remaining > 0) {
        setLoopStatus(`Your turn — shadow aloud (${remaining}s)…`);
        loopRef.current.timer = setTimeout(tick, 1000);
      } else {
        runLoopCycle(phrase);
      }
    };
    loopRef.current.timer = setTimeout(tick, 1000);
  };

  const toggleShadowLoop = () => {
    if (!currentPhrase) return;
    if (isLooping) {
      stopLoop();
    } else {
      if (recorder.isRecording) recorder.stopRecording();
      loopRef.current.active = true;
      setIsLooping(true);
      runLoopCycle(currentPhrase);
    }
  };

  const handleAccentCompare = async () => {
    if (!currentPhrase || comparingAccents) return;
    if (isLooping) stopLoop();
    setComparingAccents(true);
    const prevAccent = accent;
    for (const code of ['en-US', 'en-GB', 'en-AU']) {
      onAccentChange(code, { silent: true });
      await speech.speak(currentPhrase.text, { accent: code, trackWords: true, autoVoice: true });
      await new Promise(r => setTimeout(r, 420));
    }
    onAccentChange(prevAccent, { silent: true });
    setComparingAccents(false);
  };

  const playUserAudio = () =>
    new Promise(resolve => {
      if (!recorder.recordedUrl) {
        resolve();
        return;
      }
      speech.stop();
      if (playbackAudioRef.current) {
        playbackAudioRef.current.pause();
      }
      const audio = new Audio(recorder.recordedUrl);
      playbackAudioRef.current = audio;
      audio.onended = resolve;
      audio.onerror = resolve;
      audio.play().catch(resolve);
    });

  const handleNativeVsYou = async () => {
    if (!currentPhrase || !recorder.recordedUrl || comparingTake) return;
    if (isLooping) stopLoop();
    setComparingTake(true);
    await speech.speak(currentPhrase.text, { trackWords: true });
    await new Promise(r => setTimeout(r, 340));
    await playUserAudio();
    setComparingTake(false);
  };

  const handleManualScore = async e => {
    e.preventDefault();
    if (!currentPhrase || !manualText.trim()) return;
    setSavingTake(true);
    try {
      const res = await api.submitAttempt({
        phraseId: currentPhrase.id,
        phraseText: currentPhrase.text,
        accent,
        transcript: manualText.trim(),
        durationSec: 0,
        targetWpm: currentPhrase.targetWpm
      });
      setAnalysis(res.analysis);
      setSavedTranscript(manualText.trim());
      setManualText('');
      onAttemptSaved(res.attempt, res.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingTake(false);
    }
  };

  const handleCreateCustomPhrase = async e => {
    e.preventDefault();
    setCustomError('');
    if (customText.trim().length < 3) {
      setCustomError('Enter a sentence of at least 3 characters.');
      return;
    }
    setCreatingPhrase(true);
    try {
      const res = await api.createPhrase(customText.trim(), customFocus.trim());
      onPhraseCreated(res.phrase, res.stats);
      setCustomText('');
      setCustomFocus('');
      setCategory('custom');
      setPhraseIdx(0);
      setAnalysis(null);
      recorder.reset();
    } catch (err) {
      setCustomError(err.message);
    } finally {
      setCreatingPhrase(false);
    }
  };

  const handleDeleteCustom = async id => {
    try {
      const res = await api.deletePhrase(id);
      onPhraseDeleted(id, res.stats);
      setPhraseIdx(0);
      setAnalysis(null);
      recorder.reset();
    } catch (err) {
      console.error(err);
    }
  };

  const words = currentPhrase ? currentPhrase.text.trim().split(/\s+/).filter(Boolean) : [];
  const stressedSet = new Set((currentPhrase?.stressed || []).map(cleanWord));
  const accentInfo = currentPhrase?.accents?.[accent] || currentPhrase?.accents?.['en-US'] || { ipa: '', tip: '' };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shadowing Studio</h1>
          <p className="page-subtitle">
            Listen to {ACCENT_META[accent]?.name}, echo aloud, record your take, and inspect server-scored phonetic alignment.
          </p>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            id="toggle-phrase-drawer-btn"
            className="btn btn-secondary btn-sm"
            onClick={() => setDrawerOpen(o => !o)}
          >
            <List size={14} />
            <span>{drawerOpen ? 'Hide List' : `Phrase List (${categoryPhrases.length})`}</span>
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="pill-bar" role="tablist" aria-label="Phrase categories">
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={category === c.id}
            className={`pill ${category === c.id ? 'active' : ''}`}
            onClick={() => switchCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Custom Phrase Composer */}
      {category === 'custom' && (
        <form className="card stack-sm" onSubmit={handleCreateCustomPhrase}>
          <div className="row-between">
            <div>
              <strong>Add Custom Phrase to Your Library</strong>
              <p className="text-xs muted" style={{ margin: '2px 0 0' }}>
                Saved permanently to SQLite so you can drill presentation lines, interview answers, or tricky sentences anytime.
              </p>
            </div>
          </div>
          <div className="two-col-grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
            <input
              id="custom-phrase-text"
              className="input"
              placeholder="e.g., Add any sentence or paragraph you want to practice."
              value={customText}
              onChange={e => setCustomText(e.target.value)}
              maxLength={260}
            />
            <input
              id="custom-phrase-focus"
              className="input"
              placeholder="Optional tag (e.g., Interview)"
              value={customFocus}
              onChange={e => setCustomFocus(e.target.value)}
              maxLength={60}
            />
          </div>
          <div className="row-between">
            {customError ? <span className="text-xs" style={{ color: 'var(--danger)' }}>{customError}</span> : <span />}
            <button type="submit" id="save-custom-phrase-btn" className="btn btn-primary btn-sm" disabled={creatingPhrase}>
              <Plus size={14} />
              <span>{creatingPhrase ? 'Saving…' : 'Save & Practice'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Collapsible Phrase Drawer */}
      {drawerOpen && (
        <section className="card stack-sm">
          <div className="row-between">
            <span className="label-caps">Phrases in {CATEGORIES.find(c => c.id === category)?.label}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDrawerOpen(false)}>Close</button>
          </div>
          {categoryPhrases.length === 0 ? (
            <p className="text-sm muted">No custom phrases saved yet. Create one above to begin.</p>
          ) : (
            <div className="two-col-grid">
              {categoryPhrases.map((p, i) => (
                <div
                  key={p.id}
                  className="panel-subtle row-between"
                  style={{
                    cursor: 'pointer',
                    borderColor: i === phraseIdx ? 'var(--primary)' : undefined
                  }}
                  onClick={() => {
                    goToPhrase(i);
                    setDrawerOpen(false);
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="text-xs" style={{ fontWeight: 600, marginBottom: 3 }}>{p.focus}</div>
                    <div className="text-sm muted">{p.text}</div>
                  </div>
                  {p.isCustom && (
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      title="Delete custom phrase"
                      onClick={e => {
                        e.stopPropagation();
                        handleDeleteCustom(p.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Main Studio Two-Column Workspace */}
      {!currentPhrase ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            Add your first custom phrase above to start practicing in US, UK, and AU English.
          </p>
        </div>
      ) : (
        <div className="studio-grid">
          {/* Left Column: Phrase Model & Coaching */}
          <div className="stack-md">
            <article className="card stack-md">
              <div className="row-between">
                <div className="row-wrap">
                  <span className="badge mono">
                    {phraseIdx + 1} / {categoryPhrases.length}
                  </span>
                  <span className="text-sm" style={{ fontWeight: 600 }}>{currentPhrase.focus}</span>
                </div>
                <div className="row-wrap">
                  <button
                    type="button"
                    id="prev-phrase-btn"
                    className="btn btn-secondary btn-sm"
                    disabled={categoryPhrases.length <= 1}
                    onClick={() => goToPhrase(phraseIdx - 1)}
                  >
                    <ChevronLeft size={14} />
                    Prev
                  </button>
                  <button
                    type="button"
                    id="next-phrase-btn"
                    className="btn btn-secondary btn-sm"
                    disabled={categoryPhrases.length <= 1}
                    onClick={() => goToPhrase(phraseIdx + 1)}
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {/* Clickable Word Chips */}
              <div>
                <div className="word-chips-wrap">
                  {words.map((word, idx) => {
                    const isStressed = stressedSet.has(cleanWord(word));
                    const res = analysis?.wordResults?.[idx];
                    const statusCls =
                      res?.status === 'ok'
                        ? 'status-ok'
                        : res?.status === 'close'
                          ? 'status-close'
                          : res?.status === 'miss'
                            ? 'status-miss'
                            : '';
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        className={`word-chip ${isStressed ? 'stressed' : ''} ${speech.activeWordIdx === idx ? 'speaking' : ''} ${statusCls}`}
                        onClick={() => {
                          setSelectedWord({ word, isStressed, result: res || null });
                          speech.speak(cleanWord(word) || word, { rate: 0.72 });
                        }}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs muted" style={{ margin: 0 }}>
                  Bold words carry primary sentence stress. Click any word to isolate it at 0.72× speed.
                </p>
              </div>

              {/* IPA + Pitch Contour */}
              <div className="panel-subtle stack-sm">
                <div className="row-between">
                  <div>
                    <span className="label-caps" style={{ marginRight: 8 }}>IPA</span>
                    <span className="mono text-sm">{accentInfo.ipa}</span>
                  </div>
                  <button
                    type="button"
                    id="compare-accents-btn"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--primary)' }}
                    disabled={comparingAccents}
                    onClick={handleAccentCompare}
                  >
                    <ArrowRightLeft size={13} />
                    <span>{comparingAccents ? 'Playing US → UK → AU…' : 'Hear US → UK → AU'}</span>
                  </button>
                </div>
                <div>
                  <div className="row-between text-xs muted" style={{ marginBottom: 4 }}>
                    <span>Pitch &amp; Stress Contour</span>
                    <span>{currentPhrase.contourNote}</span>
                  </div>
                  <ContourCanvas contour={currentPhrase.contour} playhead={speech.playhead} theme={theme} />
                </div>
              </div>

              {/* Accent Tip */}
              <div className="row-wrap" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                <span className="badge badge-primary" style={{ flexShrink: 0 }}>
                  {ACCENT_META[accent]?.short} Coach
                </span>
                <p className="text-sm muted" style={{ margin: 0 }}>{accentInfo.tip}</p>
              </div>

              {/* Playback & Speed Row */}
              <div className="row-between" style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                <div className="row-wrap">
                  <button type="button" id="listen-btn" className="btn btn-primary" onClick={handleListen}>
                    <Play size={15} fill="currentColor" />
                    <span>{speech.isSpeaking && !isLooping ? 'Playing…' : 'Listen'}</span>
                  </button>
                  <button
                    type="button"
                    id="shadow-loop-btn"
                    className="btn btn-secondary"
                    style={isLooping ? { borderColor: 'var(--primary)', color: 'var(--primary)' } : undefined}
                    onClick={toggleShadowLoop}
                  >
                    <Repeat size={15} />
                    <span>{isLooping ? 'Stop Loop' : 'Shadow Loop'}</span>
                  </button>
                </div>

                <div className="row-wrap">
                  <span className="text-xs muted">Speed</span>
                  {[0.7, 0.88, 1.0, 1.15].map(r => (
                    <button
                      key={r}
                      type="button"
                      className={`btn btn-sm ${speech.rate === r ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => speech.setRate(r)}
                    >
                      {r}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Selector & Loop Status */}
              <div className="row-between">
                <label className="row-wrap text-xs muted" style={{ flex: 1 }}>
                  <span>Voice:</span>
                  <select
                    className="select"
                    style={{ maxWidth: 260, padding: '5px 8px', fontSize: 12 }}
                    value={speech.selectedVoiceURI}
                    onChange={e => speech.setSelectedVoiceURI(e.target.value)}
                  >
                    {speech.accentVoices.length === 0 ? (
                      <option value="">Default system voice ({accent})</option>
                    ) : (
                      speech.accentVoices.map(v => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))
                    )}
                  </select>
                </label>
                {loopStatus && (
                  <span className="text-xs" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                    {loopStatus}
                  </span>
                )}
              </div>
            </article>

            {/* Word Focus Inspector */}
            {selectedWord && (
              <section className="card row-between">
                <div className="stack-sm" style={{ gap: 4 }}>
                  <div className="row-wrap">
                    <strong style={{ fontSize: 16 }}>{selectedWord.word}</strong>
                    <span className="badge">{selectedWord.isStressed ? 'Stressed' : 'Unstressed / Linking'}</span>
                    {selectedWord.result && (
                      <span
                        className={`badge ${
                          selectedWord.result.status === 'ok'
                            ? 'badge-success'
                            : selectedWord.result.status === 'close'
                              ? 'badge-warning'
                              : 'badge-danger'
                        }`}
                      >
                        {selectedWord.result.status === 'ok'
                          ? 'Matched clearly'
                          : selectedWord.result.heard
                            ? `Heard "${selectedWord.result.heard}"`
                            : 'Not picked up'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs muted" style={{ margin: 0 }}>
                    {selectedWord.isStressed
                      ? 'Hold this vowel slightly longer with clear pitch lift.'
                      : 'Keep this word relaxed and quick so stressed syllables stand out.'}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => speech.speak(cleanWord(selectedWord.word) || selectedWord.word, { rate: 0.7 })}
                >
                  <Volume2 size={14} />
                  Hear 0.7×
                </button>
              </section>
            )}

            {/* Sound Drills + L1 Tailored Note */}
            <section className="card stack-sm">
              <span className="label-caps">Key Articulatory Focus</span>
              <div className="stack-sm">
                {(currentPhrase.sounds || []).map((s, idx) => (
                  <div key={idx} className="panel-subtle row-wrap" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                    <span className="badge badge-primary mono" style={{ flexShrink: 0 }}>{s.symbol}</span>
                    <div>
                      <div className="text-sm" style={{ fontWeight: 600 }}>{s.words}</div>
                      <div className="text-xs muted">{s.cue}</div>
                    </div>
                  </div>
                ))}
              </div>
              {l1Profile && l1Profile.id !== 'general' && (
                <div className="panel-subtle" style={{ borderLeft: '3px solid var(--primary)' }}>
                  <div className="text-xs" style={{ fontWeight: 600, marginBottom: 2 }}>
                    Tailored for {l1Profile.label}
                  </div>
                  <div className="text-xs muted">{l1Profile.rhythmTip}</div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Recording, Waveform & Server Pronunciation Analysis */}
          <div className="stack-md">
            <section className="card stack-md">
              <div className="row-between">
                <div>
                  <h2 style={{ fontSize: 16, margin: 0 }}>Record &amp; Compare</h2>
                  <p className="text-xs muted" style={{ margin: '2px 0 0' }}>
                    Saved automatically to your History with acoustic analysis.
                  </p>
                </div>
                <span className="mono text-sm muted">{recorder.elapsedSec.toFixed(1)}s</span>
              </div>

              {/* Waveform */}
              <div className="panel-subtle stack-sm">
                <WaveformCanvas
                  isRecording={recorder.isRecording}
                  analyserRef={recorder.analyserRef}
                  peaksRef={recorder.peaksRef}
                  peaks={recorder.peaks}
                  theme={theme}
                />
                <div className="row-between text-xs muted">
                  <span>
                    {recorder.isRecording
                      ? recorder.liveTranscript
                        ? `Hearing: "${recorder.liveTranscript}"`
                        : 'Recording… speak naturally'
                      : savingTake
                        ? 'Analyzing & saving recording…'
                        : recorder.recordedUrl
                          ? 'Take saved to history'
                          : 'Press Start Recording and shadow the phrase'}
                  </span>
                  {analysis?.wpm && <strong className="mono">{analysis.wpm} WPM</strong>}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="row-wrap">
                <button
                  type="button"
                  id="record-btn"
                  className={`btn ${recorder.isRecording ? 'btn-record' : 'btn-primary'}`}
                  style={{ flex: 1 }}
                  onClick={() => {
                    if (isLooping) stopLoop();
                    if (recorder.isRecording) recorder.stopRecording();
                    else {
                      speech.stop();
                      recorder.startRecording();
                    }
                  }}
                >
                  {recorder.isRecording ? (
                    <>
                      <Square size={14} fill="currentColor" />
                      <span>Stop Recording</span>
                    </>
                  ) : (
                    <>
                      <span className="rec-dot" />
                      <span>{recorder.recordedUrl ? 'Record Again' : 'Start Recording'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  id="play-mine-btn"
                  className="btn btn-secondary"
                  disabled={!recorder.recordedUrl || recorder.isRecording}
                  onClick={playUserAudio}
                >
                  Play Mine
                </button>

                <button
                  type="button"
                  id="compare-take-btn"
                  className="btn btn-secondary"
                  disabled={!recorder.recordedUrl || recorder.isRecording || comparingTake}
                  onClick={handleNativeVsYou}
                >
                  {comparingTake ? 'Comparing…' : 'Native → You'}
                </button>
              </div>

              {/* Capability Notice if mic/STT unavailable */}
              {recorder.notice && (
                <div className="panel-subtle text-xs muted" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{recorder.notice}</span>
                </div>
              )}

              {/* Server-Scored Feedback Card */}
              {analysis && (
                <div className="stack-sm" style={{ paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                  <div className="row-between">
                    <div>
                      <div className="text-xs muted">Server Phonetic Clarity Score</div>
                      <div className="row-wrap" style={{ alignItems: 'baseline', gap: 10 }}>
                        <span className="metric-value" style={{ margin: 0 }}>
                          {analysis.score !== null ? `${analysis.score}%` : 'Saved'}
                        </span>
                        <span
                          className={`badge ${
                            analysis.score >= 76
                              ? 'badge-success'
                              : analysis.score >= 56
                                ? 'badge-warning'
                                : analysis.score !== null
                                  ? 'badge-danger'
                                  : 'badge-primary'
                          }`}
                        >
                          {analysis.verdict}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs muted" style={{ textAlign: 'right' }}>
                      <div>
                        Matched: <strong className="mono">{analysis.matchedCount}/{analysis.totalWords}</strong>
                      </div>
                      <div>{analysis.wpm ? `${analysis.wpm} WPM` : 'Text check'}</div>
                    </div>
                  </div>

                  {analysis.score !== null && (
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${analysis.score}%`,
                          background:
                            analysis.score >= 76
                              ? 'var(--success)'
                              : analysis.score >= 56
                                ? 'var(--warning)'
                                : 'var(--danger)'
                        }}
                      />
                    </div>
                  )}

                  <p className="text-xs muted" style={{ margin: 0 }}>{analysis.paceFeedback}</p>

                  {savedTranscript && (
                    <div className="panel-subtle">
                      <div className="text-xs muted" style={{ marginBottom: 3 }}>Recognized transcript:</div>
                      <div className="text-sm">"{savedTranscript}"</div>
                    </div>
                  )}

                  {/* Phoneme Diagnostics */}
                  {analysis.diagnostics?.length > 0 ? (
                    <div className="stack-sm">
                      <span className="label-caps">Detected Phoneme Focus</span>
                      {analysis.diagnostics.map((d, idx) => (
                        <div key={idx} className="panel-subtle" style={{ borderLeft: '3px solid var(--warning)' }}>
                          <div className="text-xs" style={{ fontWeight: 700 }}>{d.sound} · {d.example}</div>
                          <div className="text-xs muted" style={{ marginTop: 2 }}>{d.tip}</div>
                        </div>
                      ))}
                    </div>
                  ) : analysis.score !== null && analysis.score >= 90 ? (
                    <div className="row-wrap text-xs" style={{ color: 'var(--success)', fontWeight: 600 }}>
                      <CheckCircle2 size={15} />
                      <span>Crisp articulation! Compare Native → You to refine intonation melody.</span>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Always-available text alignment tester */}
              <form
                onSubmit={handleManualScore}
                className="stack-sm"
                style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}
              >
                <label htmlFor="manual-transcript-input" className="text-xs muted">
                  Quick Text Alignment Check (or fallback without mic)
                </label>
                <div className="row-wrap" style={{ flexWrap: 'nowrap' }}>
                  <input
                    id="manual-transcript-input"
                    className="input"
                    placeholder="Type what you spoke to test unlimited-word alignment…"
                    value={manualText}
                    onChange={e => setManualText(e.target.value)}
                  />
                  <button
                    type="submit"
                    id="manual-score-btn"
                    className="btn btn-secondary"
                    disabled={savingTake || !manualText.trim()}
                  >
                    Score
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
