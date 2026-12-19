import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import * as Crypto from "expo-crypto";
import { Config } from "@/constants/Config";
import { SecureStorage, STORAGE_KEYS } from "@/services/secure-storage";

export async function getOrCreateDeviceId(): Promise<string> {
  let deviceId = await SecureStorage.getItem(STORAGE_KEYS.DEVICE_ID);
  if (!deviceId) {
    deviceId = `mobile_${Crypto.randomUUID().substring(0, 8)}`;
    await SecureStorage.setItem(STORAGE_KEYS.DEVICE_ID, deviceId);
  }
  return deviceId;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Client-Platform": "mobile",
  },
});

// Request Interceptor: Menempelkan Bearer Access Token, Device ID, & Idempotency Key
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      if (config.headers) {
        config.headers['X-Client-Platform'] = 'mobile';
      }

      // 1. Inject Access Token
      const token = await SecureStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // 2. Inject Device ID
      const deviceId = await getOrCreateDeviceId();
      if (config.headers) {
        config.headers['X-Device-Id'] = deviceId;
      }

      // 3. Inject Idempotency-Key on mutations jika belum ada
      const mutationMethods = ['post', 'put', 'patch', 'delete'];
      if (
        config.method &&
        mutationMethods.includes(config.method.toLowerCase()) &&
        config.headers &&
        !config.headers['x-idempotency-key'] &&
        !config.headers['X-Idempotency-Key']
      ) {
        config.headers['X-Idempotency-Key'] = Crypto.randomUUID();
      }
    } catch (e) {
      // Abaikan jika SecureStorage gagal di web/emulator fallback
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Unpack JSON Envelope & Automatic Refresh Token on 401
apiClient.interceptors.response.use(
  (response) => {
    const method = (response.config.method || "GET").toUpperCase();
    const url = response.config.url || "";
    console.log(`✅ [API RESPONSE ${response.status}] ${method} ${url}`);

    // Unpack NestJS TransformInterceptor: { success: true, data: ... }
    if (response.data && response.data.data !== undefined) {
      return response.data;
    }
    return response;
  },
  async (error: AxiosError<{ success?: boolean; errorCode?: string; message?: string }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const method = (originalRequest?.method || "UNKNOWN").toUpperCase();
    const fullUrl = `${originalRequest?.baseURL || ""}${originalRequest?.url || ""}`;
    const status = error.response?.status;
    const errorData = error.response?.data;

    if (status === 401) {
      console.warn(`🔒 [API 401 UNAUTHORIZED] ${method} ${fullUrl} - ${errorData?.message || error.message}`);
    } else {
      console.error(`🚨 [API ERROR ${status || "NETWORK_FAIL"}] ${method} ${fullUrl}`, {
        message: error.message,
        status: status,
        backendResponse: errorData,
      });
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await SecureStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
        if (refreshToken) {
          console.log(`🔄 [API AUTH] Mencoba refresh token kedaluwarsa...`);
          const refreshRes = await axios.post(`${Config.API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const newAccessToken = refreshRes.data?.data?.accessToken;
          const newRefreshToken = refreshRes.data?.data?.refreshToken;

          if (newAccessToken) {
            await SecureStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);
            if (newRefreshToken) {
              await SecureStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
            }

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }
            console.log(`✅ [API AUTH] Token berhasil diperbarui, mencoba kembali request...`);
            return apiClient(originalRequest);
          }
        }
      } catch (refreshErr: any) {
        // Refresh token hangus/expired
        console.warn(`⚠️ [API AUTH] Refresh token gagal atau kedaluwarsa:`, refreshErr?.message);
        await SecureStorage.deleteItem(STORAGE_KEYS.ACCESS_TOKEN);
        await SecureStorage.deleteItem(STORAGE_KEYS.REFRESH_TOKEN);
        await SecureStorage.deleteItem(STORAGE_KEYS.USER_DATA);
      }
    }

    let message = error.response?.data?.message || error.message;
    if (error.message?.includes("Network Error") || !error.response) {
      message = `Gagal terhubung ke server Pekon (${Config.API_BASE_URL}). Pastikan backend aktif dan HP berada di jaringan yang sama.`;
    }

    return Promise.reject(new Error(message));
  }
);
