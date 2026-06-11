import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Table from "../../components/ui/table/Table";
import Button from "../../components/ui/button/Button";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

const APPLICATION_STATUSES = ["Pending", "Under Review", "Approved", "Rejected"];

export default function ApplicationList() {
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get(API_URLS.APPLICATIONS);
            let items = res.data;
            if (items && typeof items === "object" && !Array.isArray(items)) {
                items = items.data || items.applications || items.results || [];
            }
            if (!Array.isArray(items)) {
                items = [];
            }
            setApplications(items);
        } catch (err: any) {
            console.error("Failed to fetch applications", err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusTheme = (status: string) => {
        switch (status) {
            case "Pending": return "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-400";
            case "Under Review": return "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400";
            case "Approved": return "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400";
            case "Rejected": return "bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400";
            default: return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    return (
        <>
            <PageMeta title="Applications | CRM Portal" description="Manage Applications" />

            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
                    Applications
                </h2>
            </div>

            <div className="bg-white rounded-lg shadow-theme-sm dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                {loading ? (
                    <div className="p-4 text-sm text-gray-500">Loading applications...</div>
                ) : applications.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500">No applications found.</div>
                ) : (
                    <Table
                        headers={["Applicant Name", "Phone", "Email", "Product", "Status", "Actions"]}
                        data={applications}
                        renderRow={(app: any, index: number) => {
                            // Expecting backend to populate lead and product refs, similar to ApplicationDetail
                            const lead = app.leadId || app.lead || {};
                            const product =
                                app.leadProductId?.productId ||
                                app.product ||
                                {};

                            return (
                                <tr
                                    key={app._id || index}
                                    className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
                                >
                                    <td className="py-2 px-3 text-sm text-gray-800 dark:text-white/90 font-medium">
                                        {lead.name || "N/A"}
                                    </td>
                                    <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                        {lead.phone || "N/A"}
                                    </td>
                                    <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                        {lead.email || "N/A"}
                                    </td>
                                    <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                        {product.name || "N/A"}
                                    </td>
                                    <td className="py-2 px-3 text-sm">
                                        {app.status && APPLICATION_STATUSES.includes(app.status) ? (
                                            <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium leading-tight ${getStatusTheme(app.status)}`}>
                                                {app.status}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {app.status || "N/A"}
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-2 px-4 text-center w-[1%] whitespace-nowrap">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => navigate(`/applications/${app._id}`)}
                                        >
                                            View
                                        </Button>
                                    </td>
                                </tr>
                            );
                        }}
                    />
                )}
            </div>
        </>
    );
}

