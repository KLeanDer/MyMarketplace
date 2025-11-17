const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

export async function searchListings(query = "", filters = {}) {
  const clean = Object.fromEntries(
    Object.entries(filters).filter(([_, v]) => v !== undefined && v !== "")
  );

  const params = new URLSearchParams({ q: query, ...clean });
  const res = await fetch(`${API_BASE}/api/search?${params.toString()}`);
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return res.json();
}
