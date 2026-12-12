const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  bootstrap: () => request('/bootstrap'),

  updateProfile: payload =>
    request('/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),

  createPhrase: (text, focus) =>
    request('/phrases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, focus })
    }),

  deletePhrase: id =>
    request(`/phrases/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  submitAttempt: ({ phraseId, phraseText, accent, transcript, durationSec, confidence, targetWpm, audioBlob }) => {
    if (audioBlob) {
      const form = new FormData();
      form.append('audio', audioBlob, 'recording.webm');
      form.append('phraseId', phraseId);
      form.append('phraseText', phraseText);
      form.append('accent', accent);
      form.append('transcript', transcript || '');
      form.append('durationSec', String(durationSec || 0));
      if (confidence !== null && confidence !== undefined) {
        form.append('confidence', String(confidence));
      }
      form.append('targetWpm', String(targetWpm || 140));
      return request('/attempts', { method: 'POST', body: form });
    }
    return request('/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phraseId, phraseText, accent, transcript, durationSec, confidence, targetWpm })
    });
  },

  getAttempts: (limit = 40) => request(`/attempts?limit=${limit}`),

  deleteAttempt: id =>
    request(`/attempts/${id}`, { method: 'DELETE' }),

  logMinimalPairAttempt: payload =>
    request('/minimal-pairs/attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),

  logStressAttempt: payload =>
    request('/stress-drills/attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),

  getStats: () => request('/stats'),

  getPronunciation: word => request(`/pronunciation?word=${encodeURIComponent(word)}`),

  resetStats: () => request('/stats/reset', { method: 'POST' })
};
