const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const ALLOW_RELATIVE_API = import.meta.env.DEV || import.meta.env.MODE === "fastapi";

function normalizePath(path) {
  return path.startsWith("/") ? path : `/${path}`;
}

export function apiUrl(path) {
  const normalized = normalizePath(path);
  if (API_BASE_URL) {
    return `${API_BASE_URL}${normalized}`;
  }
  if (ALLOW_RELATIVE_API) {
    return normalized;
  }
  throw new Error(
    "EventPass API is not configured. Set VITE_API_BASE_URL to your deployed FastAPI HTTPS URL in Vercel, then redeploy.",
  );
}

export function apiDocsUrl() {
  if (API_BASE_URL) {
    return `${API_BASE_URL}/docs`;
  }
  if (ALLOW_RELATIVE_API) {
    return "/docs";
  }
  return null;
}
