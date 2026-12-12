# AccentLab — Full-Stack English Accent Improver Studio

A full-stack English pronunciation, shadowing, ear-training, and rhythm coaching application built with **React 19 + Vite** (frontend), **Express 5** (REST API + audio uploads), and **Node 22 built-in SQLite (`node:sqlite`)** for zero-config persistence.

## Features

- **Multi-Accent Engine (`US · General American`, `UK · British RP`, `AU · Australian`)**: Accent-specific IPA, articulatory coaching tips, auto-ranked browser voices, adjustable speed (`0.7×`–`1.15×`), and one-click `US → UK → AU` comparison.
- **Shadowing Studio**: 20 curated phrases across *Accent Shifters*, *Everyday & Linking*, *Workplace*, and *Tricky Sounds*, plus a **Custom Phrases** library saved to SQLite. Includes clickable word chips, live pitch/stress contour canvas, Shadow Loop mode, live microphone waveform recording, `Native → You` playback comparison, and server-side phonetic alignment & phoneme confusion diagnostics (`TH`, `R/L`, `V/W`, `/iː/ vs /ɪ/`, dropped final consonants).
- **Minimal Pairs Lab**: 24 contrast pairs across 6 tricky sound pairs with **Ear Quiz** and **Compare & Speak** modes plus persisted contrast mastery.
- **Stress & Intonation Coach**: Interactive syllable-stress tapping drills and sentence melody pattern recognition with visual pitch curves.
- **Progress & Recording History**: SQLite-backed daily goal tracker, streak counter, clarity trend chart, recurring phoneme diagnostics, and playable archived recordings streamed from `/api/recordings/:filename`.
- **Learner Profile & L1 Roadmap**: Persisted target accent, daily cadence goal, and native-language interference coaching across 9 L1 profiles.

## Running Locally

```bash
# Install dependencies
npm install && npm run install:all

# Development mode (Express API on :4000 + Vite client on :5173)
npm run dev

# Production build & single-port server (http://localhost:4000)
npm run build
npm start

# Run backend API tests
npm test
```

## Production Improvements

- Arbitrary custom sentences up to 1,000 characters are supported.
- Custom words are matched against an offline 134,000+ word CMU pronunciation dictionary.
- Speech text is normalized for punctuation, contractions, ordinal numbers, cardinal numbers, and percentages.
- Word alignment and scoring are performed server-side and support unknown words without requiring a fixed curriculum.
- API requests have file-size, field-count, MIME-type, origin, payload, and route validation.
- Node 22.5 or newer is required for built-in SQLite.

## Features Still Missing for a Public, Real-World Release

- User accounts, authentication, authorization, and isolated per-user data
- Managed database migrations and a production database such as PostgreSQL
- Server-side automatic speech recognition (ASR) instead of browser-dependent recognition
- Accent/voice coverage verification across devices and real locale-specific audio models
- Audio quality, signal/noise, loudness, and spectral pronunciation analysis
- Personal language packs and continuous custom-phrase generation/import
- Instructor dashboards, classes, assignments, subscriptions, and billing
- Cloud audio storage, retention policies, privacy controls, and account deletion
- Observability, telemetry, rate limiting, backups, audit logs, and deployment health checks
