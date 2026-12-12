import { useCallback, useEffect, useRef, useState } from 'react';

function rankVoice(v) {
  const n = (v.name || '').toLowerCase();
  let s = 0;
  if (n.includes('natural') || n.includes('enhanced') || n.includes('premium')) s += 5;
  if (n.includes('google')) s += 4;
  if (n.includes('samantha') || n.includes('daniel') || n.includes('karen') || n.includes('serena') || n.includes('alex')) s += 3;
  if (!v.localService) s += 1;
  return s;
}

export function useSpeech(accent) {
  const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [rate, setRate] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [playhead, setPlayhead] = useState(-1);
  const playheadRaf = useRef(null);

  const loadVoices = useCallback(() => {
    if (!hasTTS) return;
    const all = window.speechSynthesis.getVoices() || [];
    setVoices(all);
  }, [hasTTS]);

  useEffect(() => {
    if (!hasTTS) return;
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [hasTTS, loadVoices]);

  // Filter voices prioritizing exact accent locale
  const accentVoices = (() => {
    const pref = (accent || 'en-US').toLowerCase();
    const exact = voices
      .filter(v => (v.lang || '').toLowerCase().replace('_', '-').startsWith(pref))
      .sort((a, b) => rankVoice(b) - rankVoice(a));
    const otherEn = voices.filter(
      v => !exact.includes(v) && (v.lang || '').toLowerCase().startsWith('en')
    );
    return [...exact, ...otherEn];
  })();

  // Auto-select top voice whenever accent or voice list changes
  useEffect(() => {
    if (accentVoices.length > 0) {
      setSelectedVoiceURI(accentVoices[0].voiceURI);
    } else {
      setSelectedVoiceURI('');
    }
  }, [accent, voices.length]);

  const stopPlayhead = useCallback(() => {
    if (playheadRaf.current) cancelAnimationFrame(playheadRaf.current);
    playheadRaf.current = null;
    setPlayhead(-1);
  }, []);

  const stop = useCallback(() => {
    if (hasTTS) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setActiveWordIdx(-1);
    stopPlayhead();
  }, [hasTTS, stopPlayhead]);

  const pickVoice = useCallback(
    (targetAccent, autoVoice = false) => {
      if (!voices.length) return null;
      if (!autoVoice && targetAccent === accent && selectedVoiceURI) {
        const chosen = voices.find(v => v.voiceURI === selectedVoiceURI);
        if (chosen) return chosen;
      }
      const pref = (targetAccent || 'en-US').toLowerCase();
      const matches = voices
        .filter(v => (v.lang || '').toLowerCase().replace('_', '-').startsWith(pref))
        .sort((a, b) => rankVoice(b) - rankVoice(a));
      if (matches.length) return matches[0];
      return voices.find(v => (v.lang || '').toLowerCase().startsWith('en')) || null;
    },
    [voices, accent, selectedVoiceURI]
  );

  const speak = useCallback(
    (text, opts = {}) =>
      new Promise(resolve => {
        if (!hasTTS || !text) {
          resolve();
          return;
        }
        window.speechSynthesis.cancel();
        stopPlayhead();

        const targetAccent = opts.accent || accent;
        const targetRate = opts.rate || rate;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetAccent;
        utter.rate = targetRate;
        const voice = pickVoice(targetAccent, Boolean(opts.autoVoice));
        if (voice) utter.voice = voice;

        setIsSpeaking(true);

        const words = text.trim().split(/\s+/).filter(Boolean);
        const estMs = Math.max(450, (words.length / (2.4 * targetRate)) * 1000);

        if (opts.trackWords) {
          const start = performance.now();
          const tick = now => {
            const p = Math.min(1, (now - start) / estMs);
            setPlayhead(p);
            if (p < 1) {
              playheadRaf.current = requestAnimationFrame(tick);
            } else {
              setPlayhead(-1);
            }
          };
          playheadRaf.current = requestAnimationFrame(tick);

          const offsets = [];
          let pos = 0;
          words.forEach((w, idx) => {
            const found = text.indexOf(w, pos);
            offsets.push({ start: found >= 0 ? found : pos, idx });
            pos = (found >= 0 ? found : pos) + w.length;
          });
          utter.onboundary = e => {
            if (e.name === 'word' || e.charIndex !== undefined) {
              let idx = 0;
              for (let k = 0; k < offsets.length; k++) {
                if (e.charIndex >= offsets[k].start) idx = offsets[k].idx;
              }
              setActiveWordIdx(idx);
            }
          };
        }

        const finish = () => {
          setIsSpeaking(false);
          setActiveWordIdx(-1);
          stopPlayhead();
          resolve();
        };
        utter.onend = finish;
        utter.onerror = finish;
        window.speechSynthesis.speak(utter);
      }),
    [hasTTS, accent, rate, pickVoice, stopPlayhead]
  );

  return {
    hasTTS,
    accentVoices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    rate,
    setRate,
    isSpeaking,
    activeWordIdx,
    playhead,
    speak,
    stop
  };
}
