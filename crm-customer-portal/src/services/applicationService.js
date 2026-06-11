import api from '../api/axios';

export const applicationService = {
    /**
     * Get all applications for the current user
     * Backend filters by Customer role automatically
     */
    async getApplications() {
        const { data } = await api.get('/applications');
        return data;
    },

    /**
     * Get a single application by ID
     */
    async getApplicationById(id) {
        const { data } = await api.get(`/applications/${id}`);
        return data;
    },
};
