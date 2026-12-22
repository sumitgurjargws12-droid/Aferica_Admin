import { API_CONFIG } from "../config/api.config";
import { httpClient } from "./httpClient";

export const authService = {
  async status() {
    const res = await httpClient.get(API_CONFIG.endpoints.authStatus);
    return res?.data ?? { hasAdmin: false, adminCount: 0 };
  },

  async register({ adminId, password, name }) {
    const res = await httpClient.post(API_CONFIG.endpoints.authRegister, {
      adminId,
      password,
      name,
    });
    return res?.data;
  },

  async login({ adminId, password }) {
    const res = await httpClient.post(API_CONFIG.endpoints.authLogin, {
      adminId,
      password,
    });
    return res?.data;
  },

  async me() {
    const res = await httpClient.get(API_CONFIG.endpoints.authMe);
    return res?.data ?? null;
  },

  async updateProfile({ adminId, name, currentPassword, newPassword }) {
    const res = await httpClient.patch(API_CONFIG.endpoints.authMe, {
      adminId,
      name,
      currentPassword,
      newPassword: newPassword || undefined,
    });
    return res?.data;
  },
};
