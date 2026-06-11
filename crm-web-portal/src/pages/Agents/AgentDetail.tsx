import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function AgentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [agent, setAgent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgentDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchAgentDetail = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await apiClient.get(API_URLS.AGENT_BY_ID(id));
      let data = res.data;
      if (data && typeof data === "object" && !Array.isArray(data)) {
        data = data.data || data.agent || data.result || data;
      }
      setAgent(data);
    } catch (err: any) {
      console.error("Failed to fetch agent details", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-sm text-gray-500">Loading agent details...</div>
    );
  }

  if (!agent) {
    return <div className="p-4 text-sm text-gray-500">Agent not found.</div>;
  }

  const managerName =
    agent.manager?.name ||
    agent.managerName ||
    agent.manager_full_name ||
    null;

  return (
    <>
      <PageMeta
        title="Agent Detail | CRM Portal"
        description="Agent Detail"
      />

      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
          >
            <svg
              className="w-4 h-4 text-gray-600 dark:text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
              Agent Details
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              View the agent&apos;s information.
            </p>
          </div>
        </div>
        {agent._id && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/agents/edit/${agent._id}`)}
          >
            Edit Agent
          </Button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InfoRow label="Name" value={agent.name || "N/A"} />
          <InfoRow label="Phone" value={agent.phone || "N/A"} />
          <InfoRow label="Email" value={agent.email || "N/A"} />
          <InfoRow label="Designation" value={agent.designation || "N/A"} />
          <InfoRow label="Department" value={agent.department || "N/A"} />
          <InfoRow label="Status" value={agent.status || "N/A"} />
          <InfoRow label="Manager" value={managerName || "N/A"} />
        </div>
      </div>
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
        {label}
      </span>
      <span className="text-gray-800 dark:text-white/90 break-all">
        {value || "N/A"}
      </span>
    </div>
  );
}

