import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Table from "../../components/ui/table/Table";
import Toast from "../../components/ui/toast/Toast";
import Modal from "../../components/ui/modal/Modal";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function LeadList() {
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [alertConfig, setAlertConfig] = useState<{ show: boolean, type: "success" | "error" | "info", title: string, message: string } | null>(null);
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean, leadId: string | null }>({ isOpen: false, leadId: null });
    const navigate = useNavigate();

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get(API_URLS.LEADS);
            let items = res.data;
            if (items && typeof items === 'object' && !Array.isArray(items)) {
                items = items.data || items.leads || items.results || [];
            }
            if (!Array.isArray(items)) {
                items = [];
            }
            setLeads(items);
        } catch (err: any) {
            console.error("Failed to fetch leads", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClick = (id: string) => {
        setDeleteModal({ isOpen: true, leadId: id });
    };

    const executeDelete = async () => {
        if (!deleteModal.leadId) return;

        try {
            setLoading(true);
            setAlertConfig(null);
            setDeleteModal({ isOpen: false, leadId: null });
            await apiClient.delete(API_URLS.LEAD_BY_ID(deleteModal.leadId));
            setAlertConfig({
                show: true,
                type: "success",
                title: "Lead Deleted",
                message: "Lead successfully deleted.",
            });
            fetchLeads();
        } catch (err: any) {
            console.error("Failed to delete lead", err);
            setAlertConfig({
                show: true,
                type: "error",
                title: "Deletion Failed",
                message: err.response?.data?.error || err.response?.data?.message || "Failed to delete lead.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <PageMeta title="Leads | CRM Portal" description="Manage CRM Leads" />
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
                    Leads
                </h2>
                <Button onClick={() => navigate("/leads/add")}>Add Lead</Button>
            </div>

            <Toast
                show={alertConfig?.show || false}
                duration={4000}
                type={alertConfig?.type as any}
                message={alertConfig?.message || ""}
                onClose={() => setAlertConfig(null)}
            />

            <Modal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, leadId: null })}
                title="Delete Lead"
                primaryActionText="Delete Lead"
                onPrimaryAction={executeDelete}
                primaryActionDisabled={loading}
            >
                <div className="text-sm text-gray-600 dark:text-gray-400">
                    <p className="mb-2">Are you sure you want to delete this lead?</p>
                    <p>This action is permanent and cannot be undone.</p>
                </div>
            </Modal>

            <div className="bg-white rounded-lg shadow-theme-sm dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                {loading ? (
                    <div className="p-4 text-sm text-gray-500">Loading leads...</div>
                ) : leads.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500">No leads found.</div>
                ) : (
                    <Table
                        headers={["Name", "Email", "Phone", "Source", "Actions"]}
                        data={leads}
                        renderRow={(lead: any, index: number) => (
                            <tr key={lead._id || index} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                <td className="py-2 px-3 text-sm text-gray-800 dark:text-white/90 font-medium">
                                    {lead.name}
                                </td>
                                <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                    {lead.email || "N/A"}
                                </td>
                                <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                    {lead.phone || "N/A"}
                                </td>
                                <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                    {lead.source}
                                </td>
                                <td className="py-2 px-4 text-center w-[1%] whitespace-nowrap">
                                    <div className="flex items-center justify-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => navigate(`/leads/${lead._id}`)}
                                        >
                                            View
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-error-600 border-error-200 hover:bg-error-50"
                                            onClick={() => handleDeleteClick(lead._id)}
                                            disabled={loading}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        )}
                    />
                )}
            </div>
        </>
    );
}
