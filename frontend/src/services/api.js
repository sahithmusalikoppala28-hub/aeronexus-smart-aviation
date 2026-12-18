const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout || 4500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || `HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

export const aeroApi = {
  checkHealth: () => request('/health', { timeout: 2500 }),
  getState: (airportId = 'ALL') => request(`/dashboard?airport=${encodeURIComponent(airportId)}`),
  createDisruption: (payload) =>
    request('/disruptions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  analyseDisruption: (disruptionId) =>
    request(`/disruptions/${encodeURIComponent(disruptionId)}/analyse`, {
      method: 'POST',
      timeout: 25000,
    }),
  decideRecoveryPlan: (planId, decision) =>
    request(`/recovery-plans/${encodeURIComponent(planId)}/decision`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    }),
  getBaggage: (airportId = 'ALL') =>
    request(`/baggage?airport=${encodeURIComponent(airportId)}`),
  updateBaggageStatus: (bagId, status) =>
    request(`/baggage/${encodeURIComponent(bagId)}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),
  sendPassengerChat: (payload) =>
    request('/chatbot', {
      method: 'POST',
      body: JSON.stringify(payload),
      timeout: 12000,
    }),
  exportCsvUrl: (kind, airportId = 'ALL') =>
    `${API_BASE}/reports/export?type=${encodeURIComponent(kind)}&airport=${encodeURIComponent(airportId)}`,
};
