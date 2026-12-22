import { API_CONFIG } from "../config/api.config";

export class ApiError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

let authTokenProvider = null;
let onUnauthorizedHandler = null;

/**
 * Register a token getter when connecting an authenticated backend.
 * Example: setAuthTokenProvider(() => localStorage.getItem("token"))
 */
export function setAuthTokenProvider(getter) {
  authTokenProvider = getter;
}

export function getAuthToken() {
  return typeof authTokenProvider === "function" ? authTokenProvider() : null;
}

export function setOnUnauthorizedHandler(handler) {
  onUnauthorizedHandler = handler;
}

function buildUrl(path, query = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  const base = API_CONFIG.baseUrl;
  return `${base}${path}${qs ? `?${qs}` : ""}`;
}

export async function request(path, options = {}) {
  const { query, headers = {}, body, method = "GET", ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

  const authHeaders = {};
  if (typeof authTokenProvider === "function") {
    const token = authTokenProvider();
    if (token) {
      authHeaders.Authorization = `Bearer ${token}`;
    }
  }

  try {
    const res = await fetch(buildUrl(path, query), {
      method,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    });

    const contentType = res.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await res.json().catch(() => null)
      : null;

    if (!res.ok) {
      if (
        res.status === 401 &&
        !path.startsWith("/api/auth/login") &&
        !path.startsWith("/api/auth/register") &&
        typeof onUnauthorizedHandler === "function"
      ) {
        onUnauthorizedHandler();
      }
      const message =
        payload?.error ||
        payload?.message ||
        `Request failed (${res.status} ${res.statusText})`;
      throw new ApiError(res.status, message, payload);
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err?.name === "AbortError") {
      throw new ApiError(408, "API request timed out.");
    }
    throw new ApiError(
      0,
      "Unable to reach BackEnd API server. Make sure BackEnd (server.js) is running."
    );
  } finally {
    clearTimeout(timer);
  }
}

export const httpClient = {
  get: (path, query, options = {}) =>
    request(path, { ...options, method: "GET", query }),
  post: (path, body, options = {}) =>
    request(path, { ...options, method: "POST", body }),
  patch: (path, body, options = {}) =>
    request(path, { ...options, method: "PATCH", body }),
  del: (path, query, options = {}) =>
    request(path, { ...options, method: "DELETE", query }),
};
