import { useCallback, useEffect, useRef, useState } from 'react';

const SpeechRecognitionCtor =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition || null : null;

export function useRecorder({ accent, onComplete }) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [peaks, setPeaks] = useState([]);
  const [notice, setNotice] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const recognitionRef = useRef(null);
  const chunksRef = useRef([]);
  const peaksRef = useRef([]);
  const startTimeRef = useRef(0);
  const timerRef = useRef(null);
  const transcriptRef = useRef('');
  const confidenceRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const cleanupStreams = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
      analyserRef.current = null;
    }
  }, []);

  useEffect(() => () => {
    cleanupStreams();
  }, [cleanupStreams]);

  const reset = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch (_) {}
    }
    cleanupStreams();
    setIsRecording(false);
    setElapsedSec(0);
    setLiveTranscript('');
    setPeaks([]);
    peaksRef.current = [];
    transcriptRef.current = '';
    confidenceRef.current = null;
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setRecordedBlob(null);
  }, [cleanupStreams, recordedUrl]);

  const stopRecording = useCallback(() => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
      setIsRecording(false);
      cleanupStreams();
      return;
    }
    const durationSec = Math.max(0.4, (performance.now() - startTimeRef.current) / 1000);
    setElapsedSec(durationSec);
    setIsRecording(false);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
      recognitionRef.current = null;
    }
    try {
      mediaRecorderRef.current.stop();
    } catch (_) {
      cleanupStreams();
    }
  }, [cleanupStreams]);

  const startRecording = useCallback(async () => {
    setNotice('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setNotice('Microphone access is unavailable in this browser. You can still listen, loop, or test word alignment via text check.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        src.connect(analyser);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
      }

      chunksRef.current = [];
      peaksRef.current = [];
      transcriptRef.current = '';
      confidenceRef.current = null;
      setPeaks([]);
      setLiveTranscript('');

      const mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const chosenMime = window.MediaRecorder?.isTypeSupported
        ? mimes.find(m => MediaRecorder.isTypeSupported(m))
        : '';
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const durationSec = Math.max(0.4, (performance.now() - startTimeRef.current) / 1000);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(prev => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setRecordedBlob(blob);
        setPeaks([...peaksRef.current]);
        cleanupStreams();

        if (onCompleteRef.current) {
          onCompleteRef.current({
            audioBlob: blob,
            audioUrl: url,
            durationSec,
            transcript: transcriptRef.current.trim(),
            confidence: confidenceRef.current
          });
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(100);
      startTimeRef.current = performance.now();
      setIsRecording(true);
      setElapsedSec(0);

      if (SpeechRecognitionCtor) {
        try {
          const rec = new SpeechRecognitionCtor();
          rec.lang = accent || 'en-US';
          rec.continuous = true;
          rec.interimResults = true;
          rec.maxAlternatives = 1;
          rec.onresult = event => {
            let fin = '';
            let interim = '';
            let confSum = 0;
            let confCount = 0;
            for (let i = 0; i < event.results.length; i++) {
              const r = event.results[i];
              if (r.isFinal) {
                fin += r[0].transcript + ' ';
                if (typeof r[0].confidence === 'number' && r[0].confidence > 0) {
                  confSum += r[0].confidence;
                  confCount++;
                }
              } else {
                interim += r[0].transcript;
              }
            }
            const combined = (fin + interim).trim();
            transcriptRef.current = combined;
            if (confCount > 0) confidenceRef.current = confSum / confCount;
            setLiveTranscript(combined);
          };
          rec.onerror = err => {
            if (err.error !== 'no-speech' && err.error !== 'aborted') {
              setNotice('Audio recording is active; live speech-to-text is unavailable in this browser. Compare Native → You or use the text self-check.');
            }
          };
          rec.start();
          recognitionRef.current = rec;
        } catch (_) {}
      } else {
        setNotice('Audio recording works here! Automatic speech-to-text requires Chrome/Edge/Safari SpeechRecognition — you can also type a transcript below to score.');
      }

      timerRef.current = setInterval(() => {
        const sec = (performance.now() - startTimeRef.current) / 1000;
        setElapsedSec(sec);
        if (sec >= 25) stopRecording();
      }, 100);
    } catch (err) {
      setNotice(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow mic access in your browser, or use the text self-check fallback below.'
          : `Microphone unavailable (${err?.message || 'no input device'}). You can still practice with playback and text self-check.`
      );
      cleanupStreams();
    }
  }, [accent, cleanupStreams, stopRecording]);

  return {
    isRecording,
    elapsedSec,
    liveTranscript,
    recordedUrl,
    recordedBlob,
    peaks,
    peaksRef,
    analyserRef,
    notice,
    startRecording,
    stopRecording,
    reset
  };
}
