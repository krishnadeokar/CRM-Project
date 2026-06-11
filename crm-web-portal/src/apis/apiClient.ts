import axios from "axios";
import { STORAGE_KEY_TOKEN, STORAGE_KEY_USER } from "../constants";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const apiClient = axios.create({
    baseURL: API_BASE_URL,
});

// Request interceptor — inject JWT token from localStorage
apiClient.interceptors.request.use((config: any) => {
    const token = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor — handle 401 (expired/invalid token)
apiClient.interceptors.response.use(
    (response: any) => response,
    (error: any) => {
        if (error.response?.status === 401) {
            localStorage.removeItem(STORAGE_KEY_TOKEN);
            localStorage.removeItem(STORAGE_KEY_USER);
            window.location.href = "/signin";
        }
        return Promise.reject(error);
    }
);

export default apiClient;
