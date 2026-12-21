export const API_CONFIG = {
  baseUrl: (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  ),
  frontendUrl: (
    process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3002"
  ).replace(/\/+$/, ""),
  timeoutMs: 30000,
  endpoints: {
    health: "/api/health",
    countries: "/api/countries",
    countriesBulk: "/api/countries/bulk",
    countryBySlug: (slug) => `/api/countries/${encodeURIComponent(slug)}`,
    providers: "/api/providers",
    providersBulk: "/api/providers/bulk",
    providerBySlug: (slug) => `/api/providers/${encodeURIComponent(slug)}`,
    games: "/api/games",
    gamesBulk: "/api/games/bulk",
    gameById: (id) => `/api/games/${encodeURIComponent(id)}`,
    parsePdf: "/api/upload/parse-pdf",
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
