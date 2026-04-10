const API_BASE = "/api";

export async function fetchPieData({ date, days } = {}) {
  const params = new URLSearchParams();
  if (date) params.set("date", date);
  else if (days) params.set("days", days);
  const qs = params.toString();
  const res = await fetch(`${API_BASE}/dashboard/pie${qs ? `?${qs}` : ""}`);
  return res.json();
}

export async function fetchDailyData({ days, date } = {}) {
  const params = new URLSearchParams();
  if (date) params.set("date", date);
  else if (days) params.set("days", String(days));
  const qs = params.toString();
  const res = await fetch(`${API_BASE}/dashboard/daily${qs ? `?${qs}` : ""}`);
  return res.json();
}

export async function fetchSessions() {
  const res = await fetch(`${API_BASE}/sessions`);
  return res.json();
}
