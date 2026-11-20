// src/services/api.js

import axios from "axios";

import { BASEURL } from "../constants/url";

import {
  getAccessToken,
  getRefreshToken,
  saveLoginSession,
  clearLoginSession,
} from "./authStorage";

// ======================================================
// MAIN API CLIENT
// ======================================================
const apiClient = axios.create({
  baseURL: BASEURL,

  timeout: 30000,

  headers: {
    Accept: "application/json",
  },
});

// ======================================================
// REFRESH CLIENT
// ======================================================
// Separate client avoids interceptor recursion.
const refreshClient = axios.create({
  baseURL: BASEURL,

  timeout: 30000,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers =
        config.headers || {};

      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },

  (error) =>
    Promise.reject(error),
);

// ======================================================
// REFRESH CONTROL
// ======================================================
let refreshPromise = null;

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================
apiClient.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest =
      error?.config;

    const status =
      error?.response?.status;

    // Not authentication error
    if (
      status !== 401 ||
      !originalRequest
    ) {
      return Promise.reject(error);
    }

    // Prevent infinite loop
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // Don't try to refresh refresh endpoint
    if (
      originalRequest.url?.includes(
        "/api/v1/auth/refresh",
      )
    ) {
      clearLoginSession();

      return Promise.reject(error);
    }

    const refreshToken =
      getRefreshToken();

    if (!refreshToken) {
      clearLoginSession();

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise =
          refreshClient
            .post(
              "/api/v1/auth/refresh",
              {
                refreshToken,
              },
            )
            .then(
              (response) => {
                const data =
                  response.data;

                const newAccessToken =
                  data?.accessToken ||
                  data?.token;

                const newRefreshToken =
                  data?.refreshToken ||
                  refreshToken;

                if (!newAccessToken) {
                  throw new Error(
                    "Access token missing from refresh response",
                  );
                }

                saveLoginSession({
                  accessToken:
                    newAccessToken,

                  refreshToken:
                    newRefreshToken,

                  user:
                    data?.user ||
                    undefined,
                });

                return newAccessToken;
              },
            )
            .finally(() => {
              refreshPromise = null;
            });
      }

      const newAccessToken =
        await refreshPromise;

      originalRequest.headers =
        originalRequest.headers ||
        {};

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return apiClient(
        originalRequest,
      );
    } catch (refreshError) {
      refreshPromise = null;

      clearLoginSession();

      return Promise.reject(
        refreshError,
      );
    }
  },
);

export default apiClient;