import axios from 'axios';
import { storageKeyToken, storageKeyUser } from '../constants';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(storageKeyToken);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Auto-logout on 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem(storageKeyToken);
            localStorage.removeItem(storageKeyUser);
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;

