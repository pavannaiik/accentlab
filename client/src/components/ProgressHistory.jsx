import React from 'react';
import { Trash2, Flame, Target, Award, Mic } from 'lucide-react';
import { api } from '../api.js';

function ScoreTrendChart({ trend = [] }) {
  if (!trend.length) {
    return (
      <div className="panel-subtle text-sm muted" style={{ textAlign: 'center', padding: '28px 16px' }}>
        Record or score a shadowing take to see your clarity trend over time.
      </div>
    );
  }

  const w = 520;
  const h = 150;
  const padX = 28;
  const padY = 18;
  const usableW = w - padX * 2;
  const usableH = h - padY * 2;

  const pts = trend.map((item, i) => {
    const x = padX + (trend.length === 1 ? usableW / 2 : (i / (trend.length - 1)) * usableW);
    const y = padY + (1 - Math.max(0, Math.min(100, item.score)) / 100) * usableH;
    return { x, y, ...item };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    pts.length > 1
      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`
      : '';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Clarity score trend">
      {[0, 50, 100].map(val => {
        const y = padY + (1 - val / 100) * usableH;
        return (
          <g key={val}>
            <line x1={padX} x2={w - padX} y1={y} y2={y} stroke="var(--border)" strokeDasharray="3 4" />
            <text x={4} y={y + 4} fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
              {val}
            </text>
          </g>
        );
      })}
      {areaPath && <path d={areaPath} fill="var(--primary-soft)" />}
      {pts.length > 1 && <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
      {pts.map(p => (
        <g key={p.index}>
          <circle cx={p.x} cy={p.y} r="4.2" fill="var(--primary)" />
          <title>{`Take #${p.index}: ${p.score}% (${p.accent})`}</title>
        </g>
      ))}
    </svg>
  );
}

export default function ProgressHistory({ stats, attempts, onAttemptDeleted }) {
  const handleDeleteAttempt = async id => {
    try {
      const res = await api.deleteAttempt(id);
      onAttemptDeleted(id, res.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const dailyPct = Math.min(100, Math.round(((stats?.todayCount || 0) / Math.max(1, stats?.dailyGoal || 10)) * 100));

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Progress &amp; Recording History</h1>
          <p className="page-subtitle">
            All scores, minimal-pair accuracy, and recorded takes persisted in your local SQLite database.
          </p>
        </div>
      </div>

      {/* Top Metric Strip */}
      <section className="stats-row">
        <div className="metric-card">
          <div className="row-between text-xs muted">
            <span>Daily Goal</span>
            <Target size={15} />
          </div>
          <div className="metric-value">
            {stats?.todayCount || 0} / {stats?.dailyGoal || 10}
          </div>
          <div className="progress-track" style={{ marginTop: 8 }}>
            <div className="progress-fill" style={{ width: `${dailyPct}%` }} />
          </div>
        </div>

        <div className="metric-card">
          <div className="row-between text-xs muted">
            <span>Average Clarity</span>
            <Award size={15} />
          </div>
          <div className="metric-value">
            {stats?.averageScore !== null && stats?.averageScore !== undefined ? `${stats.averageScore}%` : '—'}
          </div>
          <div className="text-xs muted">
            Best: {stats?.bestScore !== null && stats?.bestScore !== undefined ? `${stats.bestScore}%` : '—'}
          </div>
        </div>

        <div className="metric-card">
          <div className="row-between text-xs muted">
            <span>Active Streak</span>
            <Flame size={15} />
          </div>
          <div className="metric-value">{stats?.streakDays || 0}d</div>
          <div className="text-xs muted">{stats?.totalSessions || 0} total drills logged</div>
        </div>

        <div className="metric-card">
          <div className="row-between text-xs muted">
            <span>Phrases Practiced</span>
            <Mic size={15} />
          </div>
          <div className="metric-value">
            {stats?.uniquePhrasesPracticed || 0} / {stats?.totalPhrases || 0}
          </div>
          <div className="text-xs muted">{stats?.shadowingTakes || 0} shadowing takes</div>
        </div>
      </section>

      {/* Charts & Mastery */}
      <div className="two-col-grid">
        <section className="card stack-sm">
          <span className="label-caps">Clarity Trend (Last 16 Takes)</span>
          <ScoreTrendChart trend={stats?.scoreTrend || []} />

          {stats?.topDiagnostics?.length > 0 && (
            <div className="stack-sm" style={{ paddingTop: 10 }}>
              <span className="label-caps">Recurring Sounds to Drill</span>
              {stats.topDiagnostics.map((d, i) => (
                <div key={i} className="panel-subtle">
                  <div className="row-between text-xs" style={{ fontWeight: 700 }}>
                    <span>{d.sound}</span>
                    <span className="mono muted">{d.count}× detected</span>
                  </div>
                  <div className="text-xs muted" style={{ marginTop: 2 }}>{d.tip}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card stack-sm">
          <span className="label-caps">Minimal Pair &amp; Rhythm Mastery</span>
          <div className="stack-sm">
            {(stats?.contrastMastery || []).map(c => (
              <div key={c.contrast} className="stack-sm" style={{ gap: 4 }}>
                <div className="row-between text-xs">
                  <span style={{ fontWeight: 600 }}>{c.label}</span>
                  <span className="mono muted">
                    {c.accuracy !== null ? `${c.accuracy}% (${c.correct}/${c.attempts})` : 'Not tried yet'}
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${c.accuracy || 0}%`,
                      background: c.accuracy >= 80 ? 'var(--success)' : c.accuracy >= 55 ? 'var(--warning)' : 'var(--primary)'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <hr className="divider" />

          <div className="row-between text-xs">
            <span>Word Stress Drills</span>
            <strong className="mono">
              {stats?.stressStats?.wordStressAccuracy !== null && stats?.stressStats?.wordStressAccuracy !== undefined
                ? `${stats.stressStats.wordStressAccuracy}% (${stats.stressStats.wordStressAttempts} tries)`
                : 'No attempts yet'}
            </strong>
          </div>
          <div className="row-between text-xs">
            <span>Intonation Drills</span>
            <strong className="mono">
              {stats?.stressStats?.intonationAccuracy !== null && stats?.stressStats?.intonationAccuracy !== undefined
                ? `${stats.stressStats.intonationAccuracy}% (${stats.stressStats.intonationAttempts} tries)`
                : 'No attempts yet'}
            </strong>
          </div>
        </section>
      </div>

      {/* Playable Recording History */}
      <section className="card stack-md">
        <div className="row-between">
          <div>
            <h2 style={{ fontSize: 17, margin: 0 }}>Saved Shadowing Takes</h2>
            <p className="text-xs muted" style={{ margin: '2px 0 0' }}>
              Replay older takes alongside recent ones to hear your vowel clarity and rhythm evolve.
            </p>
          </div>
          <span className="badge mono">{attempts.length} saved</span>
        </div>

        {attempts.length === 0 ? (
          <div className="panel-subtle text-sm muted" style={{ textAlign: 'center', padding: 24 }}>
            No saved takes yet. Head to the Shadowing Studio to record or score your first phrase.
          </div>
        ) : (
          <div className="stack-sm">
            {attempts.map(att => (
              <div key={att.id} className="history-item">
                <div style={{ flex: 1, minWidth: 220 }} className="stack-sm">
                  <div className="row-wrap">
                    <span className="badge badge-primary mono">{att.accent}</span>
                    {att.score !== null ? (
                      <span
                        className={`badge mono ${
                          att.score >= 76 ? 'badge-success' : att.score >= 56 ? 'badge-warning' : 'badge-danger'
                        }`}
                      >
                        {att.score}% · {att.verdict}
                      </span>
                    ) : (
                      <span className="badge">Audio Take</span>
                    )}
                    {att.wpm && <span className="text-xs mono muted">{att.wpm} WPM</span>}
                    <span className="text-xs muted">
                      {new Date(att.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-sm" style={{ fontWeight: 600 }}>{att.phraseText}</div>
                  {att.transcript && (
                    <div className="text-xs muted">Recognized: "{att.transcript}"</div>
                  )}
                </div>

                <div className="row-wrap">
                  {att.audioUrl && (
                    <audio controls preload="none" src={att.audioUrl} style={{ height: 34, maxWidth: 220 }} />
                  )}
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    title="Delete take"
                    onClick={() => handleDeleteAttempt(att.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
