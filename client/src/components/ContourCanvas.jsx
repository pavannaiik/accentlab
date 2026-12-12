import React, { useEffect, useRef } from 'react';

export default function ContourCanvas({ contour = [], playhead = -1, height = 60, theme }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cs = getComputedStyle(document.documentElement);
    const primary = cs.getPropertyValue('--primary').trim() || '#0d6e6e';
    const border = cs.getPropertyValue('--border').trim() || '#dfdcd2';
    const muted = cs.getPropertyValue('--ink-muted').trim() || '#5b6066';
    const ink = cs.getPropertyValue('--ink').trim() || '#17181a';

    const pts = contour.length ? contour : [0.5, 0.5];
    const padX = 14;
    const padY = 10;
    const usableW = w - padX * 2;
    const usableH = h - padY * 2;

    // Dashed baseline
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(padX, h * 0.56);
    ctx.lineTo(w - padX, h * 0.56);
    ctx.stroke();
    ctx.setLineDash([]);

    const coords = pts.map((v, i) => ({
      x: padX + (pts.length === 1 ? usableW / 2 : (i / (pts.length - 1)) * usableW),
      y: padY + (1 - v) * usableH,
      v
    }));

    // Curve
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    coords.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else {
        const prev = coords[idx - 1];
        const midX = (prev.x + p.x) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, (prev.y + p.y) / 2);
        if (idx === coords.length - 1) ctx.lineTo(p.x, p.y);
      }
    });
    ctx.stroke();

    // Nodes
    coords.forEach(p => {
      const peak = p.v >= 0.68;
      ctx.beginPath();
      ctx.arc(p.x, p.y, peak ? 4 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = peak ? primary : muted;
      ctx.fill();
    });

    // Playhead
    if (playhead >= 0 && playhead <= 1) {
      const px = padX + playhead * usableW;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, 4);
      ctx.lineTo(px, h - 4);
      ctx.stroke();
    }
  }, [contour, playhead, height, theme]);

  return <canvas ref={canvasRef} className="acoustic-canvas" style={{ height }} />;
}
