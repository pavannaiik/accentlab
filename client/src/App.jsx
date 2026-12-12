import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import { useSpeech } from './hooks/useSpeech.js';
import TopNav from './components/TopNav.jsx';
import ShadowingStudio from './components/ShadowingStudio.jsx';
import MinimalPairsLab from './components/MinimalPairsLab.jsx';
import StressIntonationLab from './components/StressIntonationLab.jsx';
import ProgressHistory from './components/ProgressHistory.jsx';
import ProfileSettings from './components/ProfileSettings.jsx';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('shadowing');
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('accentlab_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [profile, setProfile] = useState(null);
  const [l1Profiles, setL1Profiles] = useState({});
  const [phrases, setPhrases] = useState([]);
  const [minimalPairs, setMinimalPairs] = useState([]);
  const [stressDrills, setStressDrills] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [stats, setStats] = useState(null);
  const [accent, setAccent] = useState('en-US');

  const speech = useSpeech(accent);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('accentlab_theme', theme);
    } catch (_) {}
  }, [theme]);

  useEffect(() => {
    let active = true;
    api
      .bootstrap()
      .then(data => {
        if (!active) return;
        setProfile(data.profile);
        setAccent(data.profile?.targetAccent || 'en-US');
        setL1Profiles(data.l1Profiles || {});
        setPhrases(data.phrases || []);
        setMinimalPairs(data.minimalPairs || []);
        setStressDrills(data.stressDrills || []);
        setAttempts(data.attempts || []);
        setStats(data.stats || null);
        setLoading(false);
      })
      .catch(err => {
        if (!active) return;
        setError(err.message || 'Could not connect to AccentLab server.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAccentChange = async (nextAccent, opts = {}) => {
    setAccent(nextAccent);
    if (!opts.silent) {
      speech.stop();
      try {
        const res = await api.updateProfile({ targetAccent: nextAccent });
        setProfile(res.profile);
      } catch (_) {}
    }
  };

  if (loading) {
    return (
      <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <p className="muted">Loading AccentLab Studio…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <div className="card stack-sm" style={{ maxWidth: 440 }}>
          <h2 style={{ margin: 0 }}>Backend Unavailable</h2>
          <p className="text-sm muted" style={{ margin: 0 }}>{error}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const activeL1Profile = l1Profiles[profile?.nativeLanguage || 'general'] || l1Profiles.general;

  return (
    <div className="app-shell">
      <TopNav
        activeTab={activeTab}
        onTabChange={tab => {
          speech.stop();
          setActiveTab(tab);
        }}
        accent={accent}
        onAccentChange={handleAccentChange}
        stats={stats}
        theme={theme}
        onToggleTheme={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
      />

      <main className="main-container">
        {activeTab === 'shadowing' && (
          <ShadowingStudio
            phrases={phrases}
            accent={accent}
            onAccentChange={handleAccentChange}
            l1Profile={activeL1Profile}
            speech={speech}
            theme={theme}
            onAttemptSaved={(newAttempt, newStats) => {
              setAttempts(prev => [newAttempt, ...prev]);
              setStats(newStats);
            }}
            onPhraseCreated={(newPhrase, newStats) => {
              setPhrases(prev => [newPhrase, ...prev]);
              setStats(newStats);
            }}
            onPhraseDeleted={(deletedId, newStats) => {
              setPhrases(prev => prev.filter(p => p.id !== deletedId));
              setStats(newStats);
            }}
          />
        )}

        {activeTab === 'minimal-pairs' && (
          <MinimalPairsLab
            minimalPairs={minimalPairs}
            accent={accent}
            speech={speech}
            stats={stats}
            onStatsUpdate={setStats}
          />
        )}

        {activeTab === 'stress' && (
          <StressIntonationLab
            stressDrills={stressDrills}
            speech={speech}
            stats={stats}
            theme={theme}
            onStatsUpdate={setStats}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressHistory
            stats={stats}
            attempts={attempts}
            onAttemptDeleted={(deletedId, newStats) => {
              setAttempts(prev => prev.filter(a => a.id !== deletedId));
              setStats(newStats);
            }}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSettings
            profile={profile}
            l1Profiles={l1Profiles}
            onProfileSaved={(updatedProfile, newStats) => {
              setProfile(updatedProfile);
              setAccent(updatedProfile.targetAccent);
              setStats(newStats);
            }}
            onStatsReset={newStats => {
              setAttempts([]);
              setStats(newStats);
            }}
          />
        )}
      </main>
    </div>
  );
}
