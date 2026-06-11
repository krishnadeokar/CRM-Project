import { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { storageKeyToken, storageKeyUser } from '../constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Rehydrate from localStorage on mount
    useEffect(() => {
        const savedToken = localStorage.getItem(storageKeyToken);
        const savedUser = localStorage.getItem(storageKeyUser);

        if (savedToken && savedUser) {
            try {
                setToken(savedToken);
                setUser(JSON.parse(savedUser));
            } catch {
                localStorage.removeItem(storageKeyToken);
                localStorage.removeItem(storageKeyUser);
            }
        }
        setLoading(false);
    }, []);

    const login = useCallback(async (email, password) => {
        const data = await authService.login(email, password);

        if (data.role !== 'Customer') {
            throw new Error('Access denied. Only customers can log into this portal.');
        }

        const userData = {
            _id: data._id,
            name: data.name,
            email: data.email,
            role: data.role,
        };

        localStorage.setItem(storageKeyToken, data.token);
        localStorage.setItem(storageKeyUser, JSON.stringify(userData));
        setToken(data.token);
        setUser(userData);

        return data;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(storageKeyToken);
        localStorage.removeItem(storageKeyUser);
        setToken(null);
        setUser(null);
    }, []);

    const value = {
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
