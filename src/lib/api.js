import axios from "axios";

export const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  if (!apiUrl) throw new Error("API is not configured");
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const token = localStorage.getItem("pulseworks_token");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  try {
    const response = await axios({
      url: `${apiUrl}${path}`,
      method: options.method || "GET",
      headers: Object.fromEntries(headers.entries()),
      data: options.body instanceof FormData ? options.body : options.body ? JSON.parse(options.body) : undefined,
    });
    return response.data;
  } catch (requestError) {
    if (requestError.response?.status === 401 && token) {
      ["pulseworks_logged_in", "pulseworks_demo_email", "pulseworks_demo_name", "pulseworks_role", "pulseworks_token"].forEach((key) => localStorage.removeItem(key));
      if (!window.location.pathname.startsWith("/login")) window.location.assign("/login?expired=1");
    }
    const message = requestError.response?.data?.message
      || (requestError.request ? "Cannot reach the PulseWorks API. Start the server or check VITE_API_URL." : "Request failed");
    const error = new Error(message);
    error.status = requestError.response?.status;
    throw error;
  }
}

export function storeSession({ token, user }) {
  localStorage.setItem("pulseworks_logged_in", "true");
  localStorage.setItem("pulseworks_demo_email", user.email);
  localStorage.setItem("pulseworks_demo_name", user.fullName || "");
  localStorage.setItem("pulseworks_role", user.role === "admin" || user.role === "manager" ? "manager" : "employee");
  if (token) localStorage.setItem("pulseworks_token", token);
}
