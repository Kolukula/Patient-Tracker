const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw { status: res.status, data };
  return data;
}

export const getDailyIntake = () => request('/analytics/daily-intake');
export const getFlowEfficiency = () => request('/analytics/flow-efficiency');
export const getTodayAnalytics = () => request('/analytics/today');

export const searchPatients = (phone) =>
  request(`/patients?phone=${encodeURIComponent(phone)}`);

export const createPatient = (payload) =>
  request('/patients', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// ✅ Missing one — now FIXED
export const getAllPatients = () => request('/patients/all');

export const createInbound = (payload) =>
  request('/inbound', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getTodaysInbound = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/inbound/today?${qs}`);
};

export const updateInboundStatus = (id, body) =>
  request(`/inbound/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

export default { request };
