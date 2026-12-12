import React, { useState } from 'react';
import { Save, RotateCcw, Check } from 'lucide-react';
import { api } from '../api.js';

export default function ProfileSettings({ profile, l1Profiles, onProfileSaved, onStatsReset }) {
  const [displayName, setDisplayName] = useState(profile?.displayName || 'Learner');
  const [targetAccent, setTargetAccent] = useState(profile?.targetAccent || 'en-US');
  const [nativeLanguage, setNativeLanguage] = useState(profile?.nativeLanguage || 'general');
  const [dailyGoal, setDailyGoal] = useState(profile?.dailyGoal || 10);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedL1 = l1Profiles?.[nativeLanguage] || l1Profiles?.general;

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    setSavedFlag(false);
    try {
      const res = await api.updateProfile({
        displayName,
        targetAccent,
        nativeLanguage,
        dailyGoal: Number(dailyGoal)
      });
      onProfileSaved(res.profile, res.stats);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    try {
      const res = await api.resetStats();
      onStatsReset(res.stats);
      setConfirmReset(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Learner Profile &amp; L1 Roadmap</h1>
          <p className="page-subtitle">
            Personalize your target accent, daily cadence goal, and native-language interference coaching.
          </p>
        </div>
      </div>

      <div className="studio-grid">
        <form className="card stack-md" onSubmit={handleSave}>
          <div className="stack-sm">
            <label htmlFor="profile-name" className="text-xs" style={{ fontWeight: 600 }}>Display Name</label>
            <input
              id="profile-name"
              className="input"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              maxLength={60}
            />
          </div>

          <div className="stack-sm">
            <label htmlFor="profile-accent" className="text-xs" style={{ fontWeight: 600 }}>Default Target Accent</label>
            <select
              id="profile-accent"
              className="select"
              value={targetAccent}
              onChange={e => setTargetAccent(e.target.value)}
            >
              <option value="en-US">General American (en-US)</option>
              <option value="en-GB">British RP (en-GB)</option>
              <option value="en-AU">Australian English (en-AU)</option>
            </select>
          </div>

          <div className="stack-sm">
            <label htmlFor="profile-l1" className="text-xs" style={{ fontWeight: 600 }}>Native Language (L1 Tailored Tips)</label>
            <select
              id="profile-l1"
              className="select"
              value={nativeLanguage}
              onChange={e => setNativeLanguage(e.target.value)}
            >
              {Object.values(l1Profiles || {}).map(l1 => (
                <option key={l1.id} value={l1.id}>
                  {l1.label}
                </option>
              ))}
            </select>
          </div>

          <div className="stack-sm">
            <div className="row-between">
              <label htmlFor="profile-goal" className="text-xs" style={{ fontWeight: 600 }}>Daily Practice Goal</label>
              <strong className="mono text-sm">{dailyGoal} drills / day</strong>
            </div>
            <input
              id="profile-goal"
              type="range"
              min="3"
              max="30"
              value={dailyGoal}
              onChange={e => setDailyGoal(Number(e.target.value))}
              style={{ accentColor: 'var(--primary)' }}
            />
          </div>

          <div className="row-between" style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <button type="submit" id="save-profile-btn" className="btn btn-primary" disabled={saving}>
              {savedFlag ? <Check size={15} /> : <Save size={15} />}
              <span>{saving ? 'Saving…' : savedFlag ? 'Saved to Database' : 'Save Preferences'}</span>
            </button>

            {!confirmReset ? (
              <button type="button" className="btn btn-danger-ghost btn-sm" onClick={() => setConfirmReset(true)}>
                <RotateCcw size={14} />
                Reset Practice History
              </button>
            ) : (
              <div className="row-wrap">
                <button type="button" className="btn btn-record btn-sm" onClick={handleReset}>
                  Confirm Reset
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>

        {/* L1 Tailored Phonetic Roadmap */}
        {selectedL1 && (
          <aside className="card stack-md">
            <div>
              <span className="label-caps">Personalized Accent Roadmap</span>
              <h2 style={{ fontSize: 18, margin: '6px 0 4px' }}>{selectedL1.label}</h2>
              <p className="text-sm muted" style={{ margin: 0 }}>{selectedL1.rhythmTip}</p>
            </div>

            <div className="stack-sm">
              <span className="label-caps">High-Impact Focus Sounds</span>
              {selectedL1.focusSounds.map((sound, idx) => (
                <div key={idx} className="panel-subtle text-sm" style={{ fontWeight: 500 }}>
                  {sound}
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
