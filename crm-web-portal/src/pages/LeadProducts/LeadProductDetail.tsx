import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Toast from "../../components/ui/toast/Toast";
import Modal from "../../components/ui/modal/Modal";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

const LEAD_PRODUCT_STATUSES = ["New", "Interested", "Converted", "Rejected"];

export default function LeadProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [detail, setDetail] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [statusUpdating, setStatusUpdating] = useState(false);
    const [alertConfig, setAlertConfig] = useState<{ show: boolean; type: "success" | "error" | "info"; title: string; message: string } | null>(null);

    // Call log modal
    const [callLogModal, setCallLogModal] = useState(false);
    const [callLogNotes, setCallLogNotes] = useState("");
    const [callLogFollowup, setCallLogFollowup] = useState("");
    const [callLogSubmitting, setCallLogSubmitting] = useState(false);

    useEffect(() => {
        fetchDetail();
    }, [id]);

    const fetchDetail = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get(API_URLS.LEAD_PRODUCT_BY_ID(id));
            setDetail(res.data);
        } catch (err: any) {
            console.error("Failed to fetch lead product detail", err);
            setAlertConfig({ show: true, type: "error", title: "Error", message: "Failed to load lead product details." });
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        try {
            setStatusUpdating(true);
            await apiClient.put(API_URLS.LEAD_PRODUCT_STATUS(id), { status: newStatus });
            setAlertConfig({ show: true, type: "success", title: "Status Updated", message: `Status changed to "${newStatus}".` });
            fetchDetail();
        } catch (err: any) {
            setAlertConfig({ show: true, type: "error", title: "Error", message: err.response?.data?.message || "Failed to update status." });
        } finally {
            setStatusUpdating(false);
        }
    };

    const handleCreateCallLog = async () => {
        if (!callLogNotes.trim()) return;
        try {
            setCallLogSubmitting(true);
            await apiClient.post(API_URLS.CALL_LOGS, {
                leadId: detail?.lead?._id,
                leadProductId: id,
                notes: callLogNotes,
                followupDate: callLogFollowup || undefined,
            });
            setAlertConfig({ show: true, type: "success", title: "Call Log Created", message: "Call log added successfully." });
            setCallLogModal(false);
            setCallLogNotes("");
            setCallLogFollowup("");
            fetchDetail();
        } catch (err: any) {
            setAlertConfig({ show: true, type: "error", title: "Error", message: err.response?.data?.message || "Failed to create call log." });
        } finally {
            setCallLogSubmitting(false);
        }
    };

    const getStatusTheme = (status: string) => {
        switch (status) {
            case "New": return "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400";
            case "Interested": return "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-400";
            case "Converted": return "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400";
            case "Rejected": return "bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400";
            case "Pending": return "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-400";
            case "Under Review": return "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400";
            case "Approved": return "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400";
            default: return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    if (loading) {
        return <div className="p-4 text-sm text-gray-500">Loading lead product details...</div>;
    }

    if (!detail) {
        return <div className="p-4 text-sm text-gray-500">Lead product not found.</div>;
    }

    return (
        <>
            <PageMeta title="Lead Product Detail | CRM Portal" description="Lead Product Detail" />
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
                    onClick={() => navigate("/lead-products")}
                    className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
                >
                    <svg className="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
                    Lead Product Detail
                </h2>
            </div>

            {/* Lead & Product Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* Lead Info */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Lead Information</h3>
                    <div className="space-y-2">
                        <InfoRow label="Name" value={detail.lead?.name} />
                        <InfoRow label="Email" value={detail.lead?.email} />
                        <InfoRow label="Phone" value={detail.lead?.phone} />
                        <InfoRow label="Source" value={detail.lead?.source} />
                    </div>
                </div>

                {/* Product Info */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Product Information</h3>
                    <div className="space-y-2">
                        <InfoRow label="Name" value={detail.product?.name} />
                        <InfoRow label="Price" value={detail.product?.price ? `₹${detail.product.price.toLocaleString()}` : "N/A"} />
                        <InfoRow label="Description" value={detail.product?.description} />
                    </div>
                </div>
            </div>

            {/* Status Change */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5 mb-6">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Status</h3>
                <div className="flex items-center gap-3 flex-wrap">
                    <span className={`inline-block px-3 py-1 rounded-md text-xs font-semibold ${getStatusTheme(detail.status)}`}>
                        {detail.status}
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                        {LEAD_PRODUCT_STATUSES.map((s) => {
                            const isActive = detail.status === s;
                            const isDisabled = statusUpdating || isActive;
                            return (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => handleStatusChange(s)}
                                    disabled={isDisabled}
                                    aria-pressed={isActive}
                                    className={[
                                        "px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors",
                                        isActive
                                            ? `${getStatusTheme(s)} border-transparent`
                                            : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800",
                                        isDisabled ? "opacity-60 cursor-not-allowed" : "",
                                    ].join(" ")}
                                >
                                    {s}
                                </button>
                            );
                        })}
                    </div>
                    {statusUpdating && <span className="text-xs text-gray-400">Updating...</span>}
                </div>
            </div>

            {/* Call Logs */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Call Logs</h3>
                    <Button size="sm" onClick={() => setCallLogModal(true)}>Create Call Log</Button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 dark:bg-gray-800/80 dark:border-gray-700">
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">Agent</th>
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">Notes</th>
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">Follow-up Date</th>
                                <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">Created</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200/50 dark:divide-gray-800">
                            {detail.callLogs && detail.callLogs.length > 0 ? (
                                detail.callLogs.map((log: any, idx: number) => (
                                    <tr key={log._id || idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="py-2 px-4 text-sm text-gray-800 dark:text-white/90">{log.agent?.name || "N/A"}</td>
                                        <td className="py-2 px-4 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">{log.notes || "—"}</td>
                                        <td className="py-2 px-4 text-sm text-gray-600 dark:text-gray-400">
                                            {log.followupDate ? new Date(log.followupDate).toLocaleDateString() : "—"}
                                        </td>
                                        <td className="py-2 px-4 text-sm text-gray-600 dark:text-gray-400">
                                            {new Date(log.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="py-6 text-center text-sm text-gray-500">No call logs yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Application Section */}
            {detail.application && (
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5 mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Application</h3>
                    <div className="flex items-center gap-4 flex-wrap">
                        <InfoRow label="Status" value={
                            <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium leading-tight ${getStatusTheme(detail.application.status)}`}>
                                {detail.application.status}
                            </span>
                        } />
                        <InfoRow label="Amount" value={detail.application.amount ? `₹${detail.application.amount.toLocaleString()}` : "N/A"} />
                        <Button size="sm" variant="outline" onClick={() => navigate(`/applications/${detail.application._id}`)}>
                            View Application
                        </Button>
                    </div>
                </div>
            )}

            {/* Create Call Log Modal */}
            <Modal
                isOpen={callLogModal}
                onClose={() => setCallLogModal(false)}
                title="Create Call Log"
                primaryActionText="Save"
                onPrimaryAction={handleCreateCallLog}
                primaryActionDisabled={callLogSubmitting || !callLogNotes.trim()}
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes *</label>
                        <textarea
                            value={callLogNotes}
                            onChange={(e) => setCallLogNotes(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-200"
                            placeholder="Enter call notes..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Follow-up Date</label>
                        <input
                            type="date"
                            value={callLogFollowup}
                            onChange={(e) => setCallLogFollowup(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-200"
                        />
                    </div>
                </div>
            </Modal>
        </>
    );
}

function InfoRow({ label, value }: { label: string; value: any }) {
    return (
        <div className="flex items-start gap-2">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 min-w-[80px]">{label}:</span>
            <span className="text-sm text-gray-800 dark:text-white/90">{value || "N/A"}</span>
        </div>
    );
}
