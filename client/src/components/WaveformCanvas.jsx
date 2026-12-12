import React, { useEffect, useRef } from 'react';

export default function WaveformCanvas({ isRecording, analyserRef, peaksRef, peaks, theme }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId = null;

    const getPalette = () => {
      const cs = getComputedStyle(document.documentElement);
      return {
        primary: cs.getPropertyValue('--primary').trim() || '#0d6e6e',
        record: cs.getPropertyValue('--record').trim() || '#c84b31',
        border: cs.getPropertyValue('--border').trim() || '#dfdcd2'
      };
    };

    const prep = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(140, Math.round(rect.width));
      const h = 92;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w, h };
    };

    const drawStatic = () => {
      const { ctx, w, h } = prep();
      const { primary, border } = getPalette();
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, h / 2);
      ctx.lineTo(w - 8, h / 2);
      ctx.stroke();

      if (!peaks || !peaks.length) {
        const bars = 46;
        const step = (w - 20) / bars;
        ctx.fillStyle = border;
        for (let i = 0; i < bars; i++) {
          const bh = 4 + Math.abs(Math.sin(i * 0.48)) * 9;
          ctx.fillRect(10 + i * step, h / 2 - bh / 2, Math.max(2, step * 0.48), bh);
        }
        return;
      }

      const barCount = Math.min(72, Math.max(24, Math.floor((w - 16) / 5)));
      const step = (w - 16) / barCount;
      const binSize = Math.max(1, Math.floor(peaks.length / barCount));
      ctx.fillStyle = primary;

      for (let i = 0; i < barCount; i++) {
        let sum = 0;
        const start = i * binSize;
        const end = Math.min(peaks.length, start + binSize);
        for (let k = start; k < end; k++) sum += peaks[k];
        const avg = end > start ? sum / (end - start) : 0;
        const barH = Math.max(4, Math.min(h - 14, avg * (h - 12) * 1.9));
        const x = 8 + i * step;
        const bw = Math.max(2.5, step * 0.62);
        const by = (h - barH) / 2;
        if (typeof ctx.roundRect === 'function') {
          ctx.beginPath();
          ctx.roundRect(x, by, bw, barH, 2);
          ctx.fill();
        } else {
          ctx.fillRect(x, by, bw, barH);
        }
      }
    };

    const drawLive = () => {
      const analyser = analyserRef?.current;
      if (!analyser) {
        drawStatic();
        return;
      }
      const { ctx, w, h } = prep();
      const { record, border } = getPalette();
      const bufLen = analyser.fftSize;
      const data = new Uint8Array(bufLen);
      analyser.getByteTimeDomainData(data);

      let rms = 0;
      for (let i = 0; i < bufLen; i++) {
        const norm = (data[i] - 128) / 128;
        rms += norm * norm;
      }
      rms = Math.sqrt(rms / bufLen);
      if (peaksRef?.current) {
        peaksRef.current.push(Math.min(1, rms * 2.4));
      }

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      ctx.strokeStyle = record;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sliceW = w / bufLen;
      for (let i = 0; i < bufLen; i++) {
        const v = (data[i] - 128) / 128;
        const y = h / 2 + v * (h * 0.44);
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(i * sliceW, y);
      }
      ctx.stroke();

      rafId = requestAnimationFrame(drawLive);
    };

    if (isRecording) {
      drawLive();
    } else {
      drawStatic();
    }

    const onResize = () => {
      if (!isRecording) drawStatic();
    };
    window.addEventListener('resize', onResize);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [isRecording, analyserRef, peaksRef, peaks, theme]);

  return <canvas ref={canvasRef} className="acoustic-canvas" style={{ height: 92 }} />;
}
