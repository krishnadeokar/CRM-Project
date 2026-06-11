import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Toast from "../../components/ui/toast/Toast";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";
import { STORAGE_KEY_TOKEN } from "../../constants";

const APPLICATION_STATUSES = ["Pending", "Under Review", "Approved", "Rejected"];
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ApplicationDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [app, setApp] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [alertConfig, setAlertConfig] = useState<{ show: boolean; type: "success" | "error" | "info"; title: string; message: string } | null>(null);

    useEffect(() => {
        fetchApplication();
    }, [id]);

    const fetchApplication = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get(API_URLS.APPLICATION_BY_ID(id));
            setApp(res.data);
        } catch (err: any) {
            console.error("Failed to fetch application", err);
            setAlertConfig({ show: true, type: "error", title: "Error", message: "Failed to load application." });
        } finally {
            setLoading(false);
        }
    };

    const handleDocumentAction = async (docId: string, status: "Verified" | "Rejected") => {
        try {
            setActionLoading(docId);
            await apiClient.put(API_URLS.DOCUMENT_STATUS(docId), { status });
            setAlertConfig({ show: true, type: "success", title: "Document Updated", message: `Document ${status.toLowerCase()} successfully.` });
            fetchApplication();
        } catch (err: any) {
            setAlertConfig({ show: true, type: "error", title: "Error", message: err.response?.data?.message || "Failed to update document." });
        } finally {
            setActionLoading(null);
        }
    };

    const handleDocumentRevert = async (docId: string) => {
        try {
            setActionLoading(docId);
            await apiClient.put(API_URLS.DOCUMENT_STATUS(docId), { status: "Pending" });
            setAlertConfig({ show: true, type: "success", title: "Document Reverted", message: "Document status reverted to pending." });
            fetchApplication();
        } catch (err: any) {
            setAlertConfig({ show: true, type: "error", title: "Error", message: err.response?.data?.message || "Failed to revert document status." });
        } finally {
            setActionLoading(null);
        }
    };

    const handleAppStatusChange = async (newStatus: string) => {
        try {
            setActionLoading("status_update");
            await apiClient.put(API_URLS.APPLICATION_STATUS(id), { status: newStatus });
            setAlertConfig({ show: true, type: "success", title: "Status Updated", message: `Application status changed to "${newStatus}".` });
            fetchApplication();
        } catch (err: any) {
            setAlertConfig({ show: true, type: "error", title: "Error", message: err.response?.data?.message || "Failed to update application status." });
        } finally {
            setActionLoading(null);
        }
    };

    const getDocStatusTheme = (status: string) => {
        switch (status) {
            case "Pending": return "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-400";
            case "Verified": return "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400";
            case "Rejected": return "bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400";
            default: return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    const getAppStatusTheme = (status: string) => {
        switch (status) {
            case "Pending": return "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-400";
            case "Under Review": return "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400";
            case "Approved": return "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400";
            case "Rejected": return "bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400";
            default: return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    if (loading) {
        return <div className="p-4 text-sm text-gray-500">Loading application...</div>;
    }

    if (!app) {
        return <div className="p-4 text-sm text-gray-500">Application not found.</div>;
    }

    const allDocsVerified = app.documents && app.documents.length > 0 && app.documents.every((doc: any) => doc.status === "Verified");

    return (
        <>
            <PageMeta title="Application Detail | CRM Portal" description="Application Detail" />
            <Toast
                show={alertConfig?.show || false}
                duration={4000}
                type={alertConfig?.type as any}
                message={alertConfig?.message || ""}
                onClose={() => setAlertConfig(null)}
            />

            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
                >
                    <svg className="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
                    Application Detail
                </h2>
            </div>

            {/* Application Info */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5 mb-6">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Application Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                        <span className="text-xs font-medium text-gray-400 dark:text-gray-500 flex items-center gap-2">
                            Status
                            {!allDocsVerified && (
                                <span className="text-[10px] text-gray-400 font-normal italic">(Verification required)</span>
                            )}
                        </span>
                        <div className="mt-1 flex items-center gap-2">
                            <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium leading-tight ${getAppStatusTheme(app.status)}`}>
                                {app.status}
                            </span>
                            <select
                                value={app.status}
                                onChange={(e) => handleAppStatusChange(e.target.value)}
                                disabled={!allDocsVerified || actionLoading === "status_update"}
                                className={`px-2 py-1 text-xs border border-gray-300 rounded-lg bg-white dark:bg-gray-900 dark:border-gray-600 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500 ${!allDocsVerified ? 'opacity-50 cursor-not-allowed' : ''}`}
                                title={!allDocsVerified ? "All documents must be verified to change the status" : "Change application status"}
                            >
                                {APPLICATION_STATUSES.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                            {actionLoading === "status_update" && <span className="text-xs text-brand-500 animate-pulse">Saving...</span>}
                        </div>
                    </div>
                    <div>
                        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">Amount</span>
                        <p className="text-sm text-gray-800 dark:text-white/90 mt-1">
                            {app.amount ? `₹${app.amount.toLocaleString()}` : "N/A"}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">Client</span>
                        <p className="text-sm text-gray-800 dark:text-white/90 mt-1">
                            {app.leadId?.name || "N/A"}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">Product</span>
                        <p className="text-sm text-gray-800 dark:text-white/90 mt-1">
                            {app.leadProductId?.productId?.name || "N/A"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Documents */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Documents</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 dark:bg-gray-800/80 dark:border-gray-700">
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">Type</th>
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">Status</th>
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">Uploaded</th>
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200/50 dark:divide-gray-800">
                            {app.documents && app.documents.length > 0 ? (
                                app.documents.map((doc: any, idx: number) => (
                                    <tr key={doc._id || idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="py-2 px-4 text-sm text-gray-800 dark:text-white/90 font-medium">
                                            <div className="flex flex-col">
                                                <span>{doc.type}</span>
                                                {doc.url?.startsWith('gridfs://') && (
                                                    <a
                                                        href={`${API_BASE_URL}${API_URLS.DOCUMENT_DOWNLOAD(doc._id)}?token=${localStorage.getItem(STORAGE_KEY_TOKEN)}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-brand-500 hover:text-brand-600 text-xs mt-0.5 hover:underline truncate max-w-[200px]"
                                                        title="Download Document"
                                                    >
                                                        {doc.originalName || "Download File"}
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-2 px-4 text-sm">
                                            <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium leading-tight ${getDocStatusTheme(doc.status)}`}>
                                                {doc.status}
                                            </span>
                                        </td>
                                        <td className="py-2 px-4 text-sm text-gray-600 dark:text-gray-400">
                                            {new Date(doc.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-2 px-4 text-center w-[1%] whitespace-nowrap">
                                            <div className="flex items-center justify-center gap-2">
                                                {doc.status === "Pending" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleDocumentAction(doc._id, "Verified")}
                                                            disabled={actionLoading === doc._id}
                                                            className="flex items-center justify-center w-8 h-8 rounded-lg bg-success-50 text-success-600 hover:bg-success-100 dark:bg-success-500/10 dark:text-success-400 dark:hover:bg-success-500/20 transition-colors disabled:opacity-50"
                                                            title="Approve"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDocumentAction(doc._id, "Rejected")}
                                                            disabled={actionLoading === doc._id}
                                                            className="flex items-center justify-center w-8 h-8 rounded-lg bg-error-50 text-error-600 hover:bg-error-100 dark:bg-error-500/10 dark:text-error-400 dark:hover:bg-error-500/20 transition-colors disabled:opacity-50"
                                                            title="Reject"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    </>
                                                )}
                                                {doc.status !== "Pending" && (
                                                    <button
                                                        onClick={() => handleDocumentRevert(doc._id)}
                                                        disabled={actionLoading === doc._id}
                                                        className="flex items-center justify-center px-2.5 h-8 rounded-lg border border-gray-300 bg-white text-xs text-gray-600 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100 transition-colors disabled:opacity-50"
                                                        title="Revert to pending (bring back verify/reject)"
                                                    >
                                                        <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10l-3-3m0 0l3-3M6 7h7a4 4 0 110 8h-1" />
                                                        </svg>
                                                        Revert
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="py-6 text-center text-sm text-gray-500">No documents uploaded yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
