import api from '../api/axios';

export const documentService = {
    /**
     * Get all documents for a specific application
     */
    async getDocumentsByApplication(applicationId) {
        const { data } = await api.get(`/documents/application/${applicationId}`);
        return data;
    },

    /**
     * Upload a document (multipart/form-data)
     * @param {FormData} formData - Must contain: file, type, applicationId
     * @param {function} onProgress - Progress callback (0-100)
     */
    async uploadDocument(formData, onProgress) {
        const { data } = await api.post('/documents', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
                if (onProgress && progressEvent.total) {
                    const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onProgress(percent);
                }
            },
        });
        return data;
    },

    /**
     * Delete a document
     * @param {string} id
     */
    async deleteDocument(id) {
        const { data } = await api.delete(`/documents/${id}`);
        return data;
    },
};
