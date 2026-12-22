import { API_CONFIG } from "../config/api.config";
import { httpClient } from "./httpClient";

export const analyticsService = {
  async getOverview() {
    const res = await httpClient.get(API_CONFIG.endpoints.analytics);
    return res?.data ?? null;
  },
};
