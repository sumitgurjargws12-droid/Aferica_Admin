export const API_CONFIG = {
  baseUrl: ("http://localhost:5606" || process.env.NEXT_PUBLIC_API_URL).replace(/\/+$/, ""),
  //baseUrl: ("https://aferica-backend.vercel.app/" || process.env.LIVE_BACKEND_URL).replace(/\/+$/, ""),
  timeoutMs: 30000,
  endpoints: {
    health: "/api/health",
    authStatus: "/api/auth/status",
    authRegister: "/api/auth/register",
    authLogin: "/api/auth/login",
    authMe: "/api/auth/me",
    countries: "/api/countries",
    countryFlag: "/api/countries/flag",
    countriesBulk: "/api/countries/bulk",
    countryBySlug: (slug) => `/api/countries/${encodeURIComponent(slug)}`,
    providers: "/api/providers",
    providersBulk: "/api/providers/bulk",
    providersBulkDelete: "/api/providers/bulk-delete",
    providerBySlug: (slug) => `/api/providers/${encodeURIComponent(slug)}`,
    games: "/api/games",
    gamesBulk: "/api/games/bulk",
    gamesBulkDelete: "/api/games/bulk-delete",
    gameById: (id) => `/api/games/${encodeURIComponent(id)}`,
    parsePdf: "/api/upload/parse-pdf",
    analytics: "/api/analytics",
  },
};

export const MAX_UPLOAD_MB = 15;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const REGIONS = [
  "West Africa",
  "North Africa",
  "East Africa",
  "Central Africa",
  "Southern Africa",
];

export const PROVIDER_GROUPS = ["0-9", "A-C", "D-F", "G-L", "M-Z"];

export const DEFAULT_GAMES_PAGE_SIZE = 24;
