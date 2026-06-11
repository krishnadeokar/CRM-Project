import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Toast from "../../components/ui/toast/Toast";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function LeadDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [detail, setDetail] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [alertConfig, setAlertConfig] = useState<{ show: boolean; type: "success" | "error" | "info"; title: string; message: string } | null>(null);

    useEffect(() => {
        fetchLeadDetail();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchLeadDetail = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const res = await apiClient.get(API_URLS.LEAD_DETAILS(id));
            let data = res.data;
            if (data && typeof data === "object" && !Array.isArray(data)) {
                data = data.data || data.lead || data.result || data;
            }
            setDetail(data);
        } catch (err: any) {
            console.error("Failed to fetch lead details", err);
            setAlertConfig({
                show: true,
                type: "error",
                title: "Error",
                message: err?.response?.data?.message || "Failed to load lead details.",
            });
        } finally {
            setLoading(false);
        }
    };

    const getLeadStatusTheme = (status: string) => {
        switch (status) {
            case "New": return "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400";
            case "Contacted": return "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-400";
            case "Follow Up": return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
            case "Converted": return "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400";
            case "Rejected": return "bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400";
            default: return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    const getLeadProductStatusTheme = (status: string) => {
        switch (status) {
            case "New": return "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400";
            case "Interested": return "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-400";
            case "Converted": return "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400";
            case "Rejected": return "bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400";
            default: return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    if (loading) {
        return <div className="p-4 text-sm text-gray-500">Loading lead details...</div>;
    }

    if (!detail) {
        return <div className="p-4 text-sm text-gray-500">Lead not found.</div>;
    }

    const lead = detail.lead || detail;
    const interestedProducts: any[] =
        detail.leadProducts || detail.products || detail.interestedIn || [];

    const handleCall = () => {
        if (lead.phone) {
            window.location.href = `tel:${lead.phone}`;
        }
    };

    const handleEmail = () => {
        if (lead.email) {
            window.location.href = `mailto:${lead.email}`;
        }
    };

    return (
        <>
            <PageMeta title="Lead Detail | CRM Portal" description="Lead Detail" />
            <Toast
                show={alertConfig?.show || false}
                duration={4000}
                type={alertConfig?.type as any}
                message={alertConfig?.message || ""}
                onClose={() => setAlertConfig(null)}
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
                    >
                        <svg className="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
                            Lead Detail
                        </h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            View lead information and interested products.
                        </p>
                    </div>
                </div>
                {lead._id && (
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/leads/edit/${lead._id}`)}
                    >
                        Edit Lead
                    </Button>
                )}
            </div>

            {/* Basic Lead Details */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5 mb-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                            {lead.name || "Unnamed Lead"}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                            {lead.phone && <span>{lead.phone}</span>}
                            {lead.email && (
                                <>
                                    <span className="hidden md:inline text-gray-300 dark:text-gray-600">•</span>
                                    <span>{lead.email}</span>
                                </>
                            )}
                            {lead.source && (
                                <>
                                    <span className="hidden md:inline text-gray-300 dark:text-gray-600">•</span>
                                    <span>Source: {lead.source}</span>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col items-start md:items-end gap-2">
                        {lead.status && (
                            <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium leading-tight ${getLeadStatusTheme(lead.status)}`}>
                                {lead.status}
                            </span>
                        )}
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCall}
                                disabled={!lead.phone}
                            >
                                Call
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleEmail}
                                disabled={!lead.email}
                            >
                                Email
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Interested In Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Interested In
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Products this lead has shown interest in.
                        </p>
                    </div>
                    {interestedProducts.length > 0 && (
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                            {interestedProducts.length} product{interestedProducts.length !== 1 ? "s" : ""}
                        </span>
                    )}
                </div>
                {(!interestedProducts || interestedProducts.length === 0) ? (
                    <div className="p-5 text-sm text-gray-500">
                        No products found for this lead.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 dark:bg-gray-800/80 dark:border-gray-700">
                                    <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">
                                        Product
                                    </th>
                                    <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300">
                                        Status
                                    </th>
                                    <th className="py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200/50 dark:divide-gray-800">
                                {interestedProducts.map((lp: any, idx: number) => {
                                    const product = lp.product || lp;
                                    const status = lp.status || product.status;
                                    const leadProductId = lp._id || lp.leadProductId;

                                    return (
                                        <tr
                                            key={leadProductId || idx}
                                            className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
                                        >
                                            <td className="py-2 px-4 text-sm text-gray-800 dark:text-white/90 font-medium">
                                                {product.name || "Product"}
                                            </td>
                                            <td className="py-2 px-4 text-sm">
                                                {status && (
                                                    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium leading-tight ${getLeadProductStatusTheme(status)}`}>
                                                        {status}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-2 px-4 text-right">
                                                {leadProductId && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => navigate(`/lead-product/${leadProductId}`)}
                                                    >
                                                        View
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

function InfoRow({ label, value }: { label: string; value: any }) {
    return (
        <div className="flex items-start gap-2 text-sm">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 min-w-[80px]">
                {label}:
            </span>
            <span className="text-gray-800 dark:text-white/90 break-all">
                {value || "N/A"}
            </span>
        </div>
    );
}

