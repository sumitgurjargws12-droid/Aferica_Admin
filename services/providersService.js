import { API_CONFIG } from "../config/api.config";
import { httpClient } from "./httpClient";

export const providersService = {
  async list({ countryId, group, q, hasGames } = {}) {
    const res = await httpClient.get(API_CONFIG.endpoints.providers, {
      countryId: countryId && countryId !== "all" ? countryId : undefined,
      group: group && group !== "All providers" ? group : undefined,
      q: q?.trim() || undefined,
      hasGames,
    });
    return {
      items: res?.data ?? [],
      total: res?.meta?.total ?? (res?.data?.length || 0),
      totalGames: res?.meta?.totalGames ?? 0,
    };
  },

  async getById(idOrSlug) {
    const res = await httpClient.get(API_CONFIG.endpoints.providerBySlug(idOrSlug));
    return res?.data ?? null;
  },

  async create(payload) {
    const res = await httpClient.post(API_CONFIG.endpoints.providers, payload);
    return res?.data;
  },

  async bulkCreate({ countryId, countryIds, providers }) {
    return httpClient.post(API_CONFIG.endpoints.providersBulk, {
      countryId,
      countryIds,
      providers,
    });
  },

  async update(idOrSlug, payload) {
    const res = await httpClient.patch(
      API_CONFIG.endpoints.providerBySlug(idOrSlug),
      payload
    );
    return res?.data;
  },

  async remove(idOrSlug, { cascade = false } = {}) {
    return httpClient.del(API_CONFIG.endpoints.providerBySlug(idOrSlug), {
      cascade: cascade ? "true" : undefined,
    });
  },

  async bulkRemove(providerIds, { cascade = false } = {}) {
    return httpClient.post(API_CONFIG.endpoints.providersBulkDelete, {
      providerIds,
      cascade,
    });
  },
};
