import axios from "axios";

// Base URL is provided via environment variable (Vite). Falls back to the
// local backend during development. Never hardcode production credentials.
const baseURL =
  (import.meta.env.VITE_API_URL || "http://localhost:8000") + "/api";

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Normalize backend error responses into a readable message.
export function extractErrorMessage(error) {
  const detail = error?.response?.data?.error?.detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`)
      .join("; ");
  }
  if (typeof detail === "string") return detail;
  if (error?.message) return error.message;
  return "An unexpected error occurred.";
}

export default api;
