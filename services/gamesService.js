import { API_CONFIG, DEFAULT_GAMES_PAGE_SIZE } from "../config/api.config";
import { httpClient } from "./httpClient";

export const gamesService = {
  async list({
    countryId,
    providerId,
    provider,
    q,
    mobile,
    desktop,
    page = 1,
    limit = DEFAULT_GAMES_PAGE_SIZE,
  } = {}) {
    const res = await httpClient.get(API_CONFIG.endpoints.games, {
      countryId: countryId && countryId !== "all" ? countryId : undefined,
      providerId: providerId && providerId !== "all" ? providerId : undefined,
      provider: provider && provider !== "all" ? provider : undefined,
      q: q?.trim() || undefined,
      mobile,
      desktop,
      page,
      limit,
    });
    return (
      res?.data ?? {
        items: [],
        total: 0,
        page: 1,
        limit,
        totalPages: 1,
      }
    );
  },

  async create(payload) {
    const res = await httpClient.post(API_CONFIG.endpoints.games, payload);
    return res?.data;
  },

  async bulkCreate({ countryId, countryIds, providerId, games }) {
    return httpClient.post(API_CONFIG.endpoints.gamesBulk, {
      countryId,
      countryIds,
      providerId: providerId || undefined,
      games,
    });
  },

  async update(id, payload) {
    const res = await httpClient.patch(API_CONFIG.endpoints.gameById(id), payload);
    return res?.data;
  },

  async remove(id) {
    return httpClient.del(API_CONFIG.endpoints.gameById(id));
  },

  async bulkRemove(ids) {
    return httpClient.post(API_CONFIG.endpoints.gamesBulkDelete, { ids });
  },
};
