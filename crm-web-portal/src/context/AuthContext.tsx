import { createContext, useState, useCallback } from "react";
import apiClient from "../apis/apiClient";
import { API_URLS } from "../apis/apiUrls";
import { STORAGE_KEY_TOKEN, STORAGE_KEY_USER, ALLOWED_ROLES } from "../constants";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext({
    user: null as any,
    token: null as any,
    isAuthenticated: false,
    login: async (_email: any, _password: any) => { },
    logout: () => { },
});

export function AuthProvider({ children }: any) {
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem(STORAGE_KEY_USER);
        if (storedUser) {
            try {
                return JSON.parse(storedUser);
            } catch {
                return null;
            }
        }
        return null;
    });
    const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY_TOKEN));

    const login = useCallback(async (email: any, password: any) => {
        const response = await apiClient.post(API_URLS.LOGIN, { email, password });
        const data = response.data;

        // Block Customer role on admin portal
        if (!ALLOWED_ROLES.includes(data.role)) {
            throw new Error("Access denied. This portal is for Admin, Manager, and Agent users only.");
        }

        const userData = {
            _id: data._id,
            name: data.name,
            email: data.email,
            role: data.role,
        };

        localStorage.setItem(STORAGE_KEY_TOKEN, data.token);
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userData));
        setToken(data.token);
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(STORAGE_KEY_TOKEN);
        localStorage.removeItem(STORAGE_KEY_USER);
        setToken(null);
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: !!token,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
