import axios from "axios";

export const API_CONFIG = {
  apiUrl: "https://api.kallque.com",
  fallbackApiUrl: "http://3.6.225.217",
};

export const apiUrl = API_CONFIG.apiUrl;
export const fallbackApiUrl = API_CONFIG.fallbackApiUrl;
export const BASEURL = apiUrl;

const shouldRetryWithFallback = (error) => {
  const status = error?.response?.status;

  return !error?.response || status === 408 || status >= 500;
};

const setupApiFallbackInterceptor = () => {
  if (
    typeof window !== "undefined" &&
    window.__KALLQUE_API_FALLBACK_INTERCEPTOR__
  ) {
    return;
  }

  const interceptorId = axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const originalRequest = error?.config;
      const requestUrl = originalRequest?.url || "";

      if (
        !originalRequest ||
        originalRequest.__apiFallbackRetried ||
        !requestUrl.startsWith(apiUrl) ||
        !fallbackApiUrl ||
        !shouldRetryWithFallback(error)
      ) {
        return Promise.reject(error);
      }

      originalRequest.__apiFallbackRetried = true;
      originalRequest.url = requestUrl.replace(apiUrl, fallbackApiUrl);

      return axios(originalRequest);
    },
  );

  if (typeof window !== "undefined") {
    window.__KALLQUE_API_FALLBACK_INTERCEPTOR__ = interceptorId;
  }
};

setupApiFallbackInterceptor();





// export const BASEURL = "http://10.11.111.231:8080";

// export const BASEURL = "http://192.168.1.11:8080";

// export const BASEURL = "http://192.168.1.2:8080";


// export const BASEURL = "http://192.168.1.20:8080";
// export const BASEURL = "http://192.168.1.4:8080";

// export const BASEURL = "http://3.6.225.217:8080";

// export const BASEURL = "http://172.20.10.2:8080";

// export const BASEURL = "http://10.206.213.231:8080";

// export const BASEURL = "http://10.206.229.231:8080";

// export const BASEURL = "http://10.234.4.231:8080";

// export const BASEURL = "http://10.211.160.231:8080";

// export const BASEURL = "http://10.49.130.231:8080";

// Q2JFYUEF

// export const BASEURL = "http://172.20.10.2:8080";

// export const BASEURL = "http://172.20.10.2:8081"

// export const BASEURL = "http://192.168.1.11:8080"
