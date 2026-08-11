import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
export const EVALUATION_BASE_URL = import.meta.env.VITE_EVALUATION_BASE_URL || import.meta.env.EVALUATION_BASE_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach JWT token if available
api.interceptors.request.use((config) => {
  try {
    const rawUser = localStorage.getItem("guidedlearn_user");
    if (rawUser) {
      const user = JSON.parse(rawUser);
      if (user && user.token) {
        config.headers["Authorization"] = `Bearer ${user.token}`;
      }
    }
  } catch (e) {
    console.warn("Failed to attach JWT header:", e);
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const evaluation_api = axios.create({
  baseURL: EVALUATION_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
