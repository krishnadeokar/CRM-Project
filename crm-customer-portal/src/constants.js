// ─────────────────────────────────────────────────────────
// App-wide constants
// Update values here to configure the portal
// ─────────────────────────────────────────────────────────

// ── Branding ──
export const appName = 'CRM Portal';
export const appTagline = 'Sign in to manage your applications';
export const metaDescription = `${appName} — View your applications, upload documents, and track progress.`;

// ── Terminology ──
// What a "case" is called across the portal.
export const entityLabel = 'Application';
export const entityLabelPlural = 'Applications';



// ── Auth pages ──
export const emailPlaceholder = 'name@company.com';
export const forgotPasswordText = "Enter your email address and we'll send you a link to reset your password.";
export const userRoleLabel = 'Customer';

// ── Currency & locale ──
export const currencyCode = 'INR';
export const currencyLocale = 'en-IN';
export const dateLocale = 'en-US';

// These are dynamically resolved from currencyCode:
// - The currency icon is chosen at import time in each component
//   (IndianRupee for INR, DollarSign for USD, etc.)

// ── File upload limits ──
export const maxFileSizeMb = 10;
export const maxFileSizeBytes = maxFileSizeMb * 1024 * 1024;
export const acceptedFileTypes = '.pdf,.jpg,.jpeg,.png';
export const acceptedFileLabel = 'PDF, JPG, PNG';

// ── localStorage keys ──
// Change the prefix when running multiple portals on the same domain
export const storageKeyToken = 'crm_token';
export const storageKeyUser = 'crm_user';

// ── API ──
export const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';

/**
 * Build a full URL for a file stored on the backend.
 * The backend stores paths like "uploads/filename.pdf";
 * this prepends the server origin so the browser fetches
 * from the backend, not the Vite dev server.
 */
export function getFileUrl(relativePath) {
    if (!relativePath) return '';
    // Already an absolute URL (http:// or https://) — return as-is
    if (/^https?:\/\//i.test(relativePath)) return relativePath;
    // Strip the /api suffix from the base URL to get the server origin
    const origin = apiBaseUrl.replace(/\/api\/?$/, '');
    // Ensure a single slash between origin and path
    const path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
    return `${origin}${path}`;
}

// ── Document checklist ──
export const documentsSectionTitle = 'Required Documents';
export const documentsSectionSubtitle = `Please upload the following documents to process your ${entityLabel.toLowerCase()}.`;

// ── Status values ──
// Used by StatusBadge and Dashboard stats
export const statuses = {
    PENDING: 'Pending',
    UNDER_REVIEW: 'Under Review',
    APPROVED: 'Approved',
    VERIFIED: 'Verified',
    REJECTED: 'Rejected',
};
