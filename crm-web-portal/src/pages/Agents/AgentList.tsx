import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Table from "../../components/ui/table/Table";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function AgentList() {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(API_URLS.AGENTS);
      let items = res.data;
      if (items && typeof items === "object" && !Array.isArray(items)) {
        items = items.data || items.agents || items.results || [];
      }
      if (!Array.isArray(items)) {
        items = [];
      }
      setAgents(items);
    } catch (err: any) {
      console.error("Failed to fetch agents", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta title="Agents | CRM Portal" description="Manage CRM Agents" />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
          Agents
        </h2>
        <Button onClick={() => navigate("/agents/add")}>Add New</Button>
      </div>

      <div className="bg-white rounded-lg shadow-theme-sm dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        {loading ? (
          <div className="p-4 text-sm text-gray-500">Loading agents...</div>
        ) : agents.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No agents found.</div>
        ) : (
          <Table
            headers={[
              "Name",
              "Email",
              "Phone",
              "Manager",
              "Status",
              "Actions",
            ]}
            data={agents}
            renderRow={(agent: any, index: number) => {
              const managerName =
                agent.manager?.name ||
                agent.managerName ||
                agent.manager_full_name ||
                "";

              return (
                <tr
                  key={agent._id || index}
                  className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <td className="py-2 px-3 text-sm text-gray-800 dark:text-white/90 font-medium">
                    {agent.name || "Unnamed Agent"}
                  </td>
                  <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                    {agent.email || "N/A"}
                  </td>
                  <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                    {agent.phone || "N/A"}
                  </td>
                  <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                    {managerName || "N/A"}
                  </td>
                  <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                    {agent.status || "Active"}
                  </td>
                  <td className="py-2 px-4 text-center w-[1%] whitespace-nowrap">
                    <div className="flex items-center justify-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/agents/${agent._id}`)}
                      >
                        View Details
                      </Button>
                    </div>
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

