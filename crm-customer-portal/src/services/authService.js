import api from '../api/axios';

export const authService = {
    /**
     * Login with email and password
     * @returns {{ _id, name, email, role, token }}
     */
    async login(email, password) {
        const { data } = await api.post('/auth/login', { email, password });
        return data;
    },

    /**
     * Forgot password — sends a reset link to the email
     */
    async forgotPassword(email) {
        const { data } = await api.post('/auth/forgot-password', { email });
        return data;
    },

    /**
     * Reset password using token from email link
     */
    async resetPassword(token, password) {
        const { data } = await api.post('/auth/reset-password', { token, password });
        return data;
    },
};
