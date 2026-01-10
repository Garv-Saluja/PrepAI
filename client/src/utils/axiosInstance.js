import axios from "axios";
import { BASE_URL } from "./apiPaths";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // lower timeout prevents hanging auth
  headers: {
    Accept: "application/json",
  },
});

/* ===============================
   REQUEST INTERCEPTOR
=============================== */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 🔥 IMPORTANT: Let browser handle multipart headers
    if (config.data instanceof FormData) {
      delete config.headers["content-type"];
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ===============================
   RESPONSE INTERCEPTOR
=============================== */
axiosInstance.interceptors.response.use(
  (response) => response,

  (error) => {
    // Network / proxy / abort errors
    if (!error.response) {
      console.error("Network / Proxy error:", error.message);
      return Promise.reject(error);
    }

    const { status } = error.response;

    if (status === 401) {
      localStorage.removeItem("token");

      // Avoid redirect loops
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;