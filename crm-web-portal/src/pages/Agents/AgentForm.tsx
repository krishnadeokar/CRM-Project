import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import Label from "../../components/form/Label";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function AgentForm() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [formData, setFormData] = useState<any>({
    name: "",
    phone: "",
    email: "",
    designation: "",
    department: "",
    status: "Active",
    managerId: "",
  });

  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isEditMode) {
      fetchAgent();
    }
  }, [id]);

  useEffect(() => {
    fetchAgentsForManager();
  }, []);

  const fetchAgent = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await apiClient.get(API_URLS.AGENT_BY_ID(id));
      const data = res.data.data || res.data;
      setFormData({
        name: data.name || "",
        phone: data.phone || "",
        email: data.email || "",
        designation: data.designation || "",
        department: data.department || "",
        status: data.status || "Active",
        managerId:
          data.managerId ||
          data.manager_id ||
          data.manager?._id ||
          data.managerId?._id ||
          "",
      });
    } catch (err: any) {
      console.error("Failed to fetch agent", err);
      setError("Failed to load Agent information.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAgentsForManager = async () => {
    try {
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
      console.error("Failed to fetch agents for manager dropdown", err);
    }
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.phone) {
      setError("Name and Phone are required.");
      return;
    }

    try {
      setSaving(true);
      const payload = { ...formData };

      if (isEditMode && id) {
        await apiClient.put(API_URLS.AGENT_BY_ID(id), payload);
      } else {
        await apiClient.post(API_URLS.AGENTS, payload);
      }

      navigate("/agents");
    } catch (err: any) {
      console.error("Failed to save agent", err);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to save agent. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const pageTitle = `${isEditMode ? "Edit" : "Add"} Agent | CRM Portal`;

  return (
    <>
      <PageMeta title={pageTitle} description="Manage Agent" />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
          {isEditMode ? "Edit Agent" : "Add New Agent"}
        </h2>
        <Button variant="outline" onClick={() => navigate("/agents")}>
          Cancel
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-theme-sm dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 max-w-3xl">
        {loading ? (
          <div className="text-sm text-gray-500">Loading form...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-error-600 bg-error-50 rounded dark:bg-error-500/10 dark:text-error-400">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label>
                  Full Name <span className="text-error-500">*</span>
                </Label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  error={false}
                />
              </div>

              <div>
                <Label>
                  Phone <span className="text-error-500">*</span>
                </Label>
                <Input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 234 567 890"
                  error={false}
                />
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  error={false}
                />
              </div>

              <div>
                <Label>Designation</Label>
                <Input
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="Sales Manager"
                  error={false}
                />
              </div>

              <div>
                <Label>Department</Label>
                <Input
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Sales"
                  error={false}
                />
              </div>

              <div>
                <Label>Status</Label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <Label>Manager</Label>
                <select
                  name="managerId"
                  value={formData.managerId}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white"
                >
                  <option value="">Select Manager (optional)</option>
                  {agents.map((agent: any) => (
                    <option
                      key={agent._id}
                      value={agent._id}
                      disabled={isEditMode && id === agent._id}
                    >
                      {agent.name || "Unnamed Agent"}
                      {agent.email ? ` (${agent.email})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : isEditMode
                  ? "Update Agent"
                  : "Create Agent"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

