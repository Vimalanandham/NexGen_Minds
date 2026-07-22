import axios from "axios";

/**
 * Central Axios instance for backend communication
 * Backend: FastAPI
 * Frontend: Vite / React
 */

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
  timeout: 10000, // 10 seconds
  headers: {
    "Content-Type": "application/json",
  },
});

/* ----------------------------------------------------
   Optional: Request interceptor
---------------------------------------------------- */
API.interceptors.request.use(
  (config) => {
    // You can attach auth tokens here later
    // const token = localStorage.getItem("token");
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

/* ----------------------------------------------------
   Optional: Response interceptor
---------------------------------------------------- */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default API;