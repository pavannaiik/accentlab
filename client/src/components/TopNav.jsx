import React from 'react';
import { Mic, Ear, Activity, BarChart3, User, Sun, Moon } from 'lucide-react';

const TABS = [
  { id: 'shadowing', label: 'Shadowing', icon: Mic },
  { id: 'minimal-pairs', label: 'Minimal Pairs', icon: Ear },
  { id: 'stress', label: 'Stress & Intonation', icon: Activity },
  { id: 'progress', label: 'Progress & History', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User }
];

const ACCENT_LIST = [
  { code: 'en-US', short: 'US' },
  { code: 'en-GB', short: 'UK' },
  { code: 'en-AU', short: 'AU' }
];

export default function TopNav({ activeTab, onTabChange, accent, onAccentChange, stats, theme, onToggleTheme }) {
  const today = stats?.todayCount || 0;
  const goal = stats?.dailyGoal || 10;

  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Mic size={18} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-title">AccentLab</div>
            <div className="brand-sub">English Speech Studio</div>
          </div>
        </div>

        <nav className="nav-tabs" role="tablist" aria-label="Primary sections">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`nav-tab-${tab.id}`}
                aria-selected={active}
                className={`nav-tab ${active ? 'active' : ''}`}
                onClick={() => onTabChange(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="nav-controls">
          <div className="accent-switcher" role="group" aria-label="Target English accent">
            {ACCENT_LIST.map(a => (
              <button
                key={a.code}
                type="button"
                id={`accent-btn-${a.short.toLowerCase()}`}
                className={`accent-btn ${accent === a.code ? 'active' : ''}`}
                onClick={() => onAccentChange(a.code)}
                title={`Switch target accent to ${a.code}`}
              >
                {a.short}
              </button>
            ))}
          </div>

          <span className="badge mono" title="Daily practice goal progress">
            {today}/{goal} today
          </span>

          <button
            type="button"
            id="theme-toggle-btn"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
