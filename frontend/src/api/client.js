import { getMockChatResponse, MOCK_SCHEMES } from "./mockData";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth() {
  if (USE_MOCK) return { ok: true, mode: "mock" };
  try {
    await fetchWithTimeout(`${API_BASE_URL}/api/health`, {}, 4000);
    return { ok: true, mode: "live" };
  } catch {
    return { ok: false, mode: "offline" };
  }
}

export async function sendChatMessage({ message, language, sessionId }) {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return getMockChatResponse(message, language);
  }

  return fetchWithTimeout(`${API_BASE_URL}/api/v1/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      language,
      session_id: sessionId,
    }),
  });
}

export async function fetchSchemes({ search = "", category = "All", government = "All" } = {}) {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return MOCK_SCHEMES.filter((scheme) => {
      const matchesSearch =
        !search.trim() ||
        scheme.name.toLowerCase().includes(search.toLowerCase()) ||
        scheme.benefits_summary.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || scheme.category === category;
      const matchesGov = government === "All" || scheme.government === government;
      return matchesSearch && matchesCategory && matchesGov;
    });
  }

  const params = new URLSearchParams();
  if (search.trim()) params.set("q", search.trim());
  if (category !== "All") params.set("category", category);
  if (government !== "All") params.set("government", government);

  const data = await fetchWithTimeout(
    `${API_BASE_URL}/api/v1/schemes?${params.toString()}`
  );
  // Supports both plain arrays and paginated { items: [...] } responses
  return Array.isArray(data) ? data : data.items || [];
}