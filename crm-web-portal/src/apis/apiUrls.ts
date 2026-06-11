export const API_URLS = {
    // Auth
    LOGIN: "/api/auth/login",
    GET_ME: "/api/auth/me",
    FORGOT_PASSWORD: "/api/auth/forgot-password",
    RESET_PASSWORD: "/api/auth/reset-password",

    // Leads
    LEADS: "/api/leads",
    LEAD_BY_ID: (id: any) => `/api/leads/${id}`,
    LEAD_DETAILS: (id: any) => `/api/leads/${id}/details`,
    LEAD_ASSIGN: (id: any) => `/api/leads/${id}/assign`,
    LEAD_CONVERT: (id: any) => `/api/leads/${id}/convert`,
    LEAD_ADD_PRODUCT: (id: any) => `/api/leads/${id}/products`,

    // Products
    PRODUCTS: "/api/products",
    PRODUCT_BY_ID: (id: any) => `/api/products/${id}`,

    // Applications
    APPLICATIONS: "/api/applications",
    APPLICATION_BY_ID: (id: any) => `/api/applications/${id}`,
    APPLICATION_STATUS: (id: any) => `/api/applications/${id}/status`,

    // Documents
    DOCUMENTS: "/api/documents",
    DOCUMENTS_BY_APP: (appId: any) => `/api/documents/application/${appId}`,
    DOCUMENT_STATUS: (id: any) => `/api/documents/${id}/status`,
    DOCUMENT_DOWNLOAD: (id: any) => `/api/documents/${id}/download`,
    DOCUMENT_BY_ID: (id: any) => `/api/documents/${id}`,

    // Users
    USERS: "/api/users",
    USER_BY_ID: (id: any) => `/api/users/${id}`,

    // Agents
    AGENTS: "/api/agents",
    AGENT_BY_ID: (id: any) => `/api/agents/${id}`,

    // Lead Products
    LEAD_PRODUCTS: "/api/lead-products",
    LEAD_PRODUCT_BY_ID: (id: any) => `/api/lead-products/${id}`,
    LEAD_PRODUCT_STATUS: (id: any) => `/api/lead-products/${id}/status`,

    // Call Logs
    CALL_LOGS: "/api/call-logs",
    CALL_LOGS_BY_LEAD: (leadId: any) => `/api/call-logs/lead/${leadId}`,
    CALL_LOGS_BY_LEAD_PRODUCT: (lpId: any) => `/api/call-logs/lead-product/${lpId}`,
};
