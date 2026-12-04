import axios from "axios";

export const apiUrl = import.meta.env.VITE_API_URL;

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
    const error = new Error(requestError.response?.data?.message || "Request failed");
    error.status = requestError.response?.status;
    throw error;
  }
}

export function storeSession({ token, user }) {
  localStorage.setItem("pulseworks_logged_in", "true");
  localStorage.setItem("pulseworks_demo_email", user.email);
  if (token) localStorage.setItem("pulseworks_token", token);
}
