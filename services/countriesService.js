import { API_CONFIG } from "@/config/api.config";
import { httpClient } from "@/services/httpClient";

export const countriesService = {
  async list({ region, q } = {}) {
    const res = await httpClient.get(API_CONFIG.endpoints.countries, {
      region: region && region !== "All countries" ? region : undefined,
      q: q?.trim() || undefined,
    });
    return {
      items: res?.data ?? [],
      total: res?.meta?.total ?? (res?.data?.length || 0),
    };
  },

  async getById(idOrSlug) {
    const res = await httpClient.get(API_CONFIG.endpoints.countryBySlug(idOrSlug));
    return res?.data ?? null;
  },

  async create(payload) {
    const res = await httpClient.post(API_CONFIG.endpoints.countries, payload);
    return res?.data;
  },

  async bulkCreate(countries) {
    return httpClient.post(API_CONFIG.endpoints.countriesBulk, { countries });
  },

  async update(idOrSlug, payload) {
    const res = await httpClient.patch(
      API_CONFIG.endpoints.countryBySlug(idOrSlug),
      payload
    );
    return res?.data;
  },

  async remove(idOrSlug, { cascade = false } = {}) {
    return httpClient.del(API_CONFIG.endpoints.countryBySlug(idOrSlug), {
      cascade: cascade ? "true" : undefined,
    });
  },
};
