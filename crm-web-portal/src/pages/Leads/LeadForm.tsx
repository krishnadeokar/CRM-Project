import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function LeadForm() {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();

    const [loading, setLoading] = useState(isEditMode);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [products, setProducts] = useState<any[]>([]);
    const [productsLoading, setProductsLoading] = useState(false);
    const [initialProductId, setInitialProductId] = useState<string | null>(null);

    const [formData, setFormData] = useState<any>({
        name: "",
        email: "",
        phone: "",
        source: "Manual",
        status: "New",
        productId: "",
        notes: "",
    });

    useEffect(() => {
        if (isEditMode) {
            fetchLead();
        }
    }, [id]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setProductsLoading(true);
                const res = await apiClient.get(API_URLS.PRODUCTS);
                let items = res.data;
                if (items && typeof items === "object" && !Array.isArray(items)) {
                    items = items.data || items.products || items.results || [];
                }
                if (!Array.isArray(items)) {
                    items = [];
                }
                setProducts(items);
            } catch (err: any) {
                console.error("Failed to fetch products for lead form", err);
            } finally {
                setProductsLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const fetchLead = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get(API_URLS.LEAD_BY_ID(id));
            const data = res.data.data || res.data;
            const productIdFromApi = data.productId || "";
            setFormData({
                name: data.name || "",
                email: data.email || "",
                phone: data.phone || "",
                source: data.source || "Manual",
                status: data.status || "New",
                productId: productIdFromApi,
                notes: data.notes || "",
            });
            setInitialProductId(productIdFromApi || null);
        } catch (err: any) {
            console.error("Failed to fetch lead info", err);
            setError("Failed to load Lead information.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setError("");

        // Basic required field validation
        if (!formData.name || !formData.phone) {
            setError("Name and Phone are required.");
            return;
        }

        try {
            setSaving(true);
            if (isEditMode) {
                const { productId, ...leadPayload } = formData;

                // Update lead core fields
                await apiClient.put(API_URLS.LEAD_BY_ID(id), leadPayload);

                // When a (new) product is selected while editing, add it as an interested product
                if (productId && productId !== initialProductId) {
                    await apiClient.post(API_URLS.LEAD_ADD_PRODUCT(id), { productId });
                }
            } else {
                await apiClient.post(API_URLS.LEADS, formData);
            }
            navigate("/leads");
        } catch (err: any) {
            console.error("Failed to save lead", err);
            setError(err.response?.data?.error || err.response?.data?.message || "Failed to save lead. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <PageMeta title={`${isEditMode ? "Edit" : "Add"} Lead | CRM Portal`} description="Manage CRM Lead" />

            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
                    {isEditMode ? "Edit Lead" : "Add New Lead"}
                </h2>
                <Button variant="outline" onClick={() => navigate("/leads")}>Cancel</Button>
            </div>

            <div className="bg-white rounded-lg shadow-theme-sm dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6">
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
                            {/* Form Row 1 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white"
                                    placeholder="Jane Doe"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Phone *
                                </label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white"
                                    placeholder="+1 234 567 890"
                                    required
                                />
                            </div>

                            {/* Form Row 2 */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white"
                                    placeholder="jane@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Lead Product
                                </label>
                                <select
                                    name="productId"
                                    value={formData.productId}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white disabled:opacity-60"
                                    disabled={productsLoading}
                                >
                                    <option value="">{productsLoading ? "Loading products..." : "Select a product (optional)"}</option>
                                    {products.map((product: any) => (
                                        <option key={product._id} value={product._id}>
                                            {product.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Lead Source
                                </label>
                                <select
                                    name="source"
                                    value={formData.source}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white"
                                >
                                    <option value="Manual">Manual</option>
                                    <option value="Website">Website</option>
                                    <option value="Facebook">Facebook</option>
                                    <option value="Referral">Referral</option>
                                </select>
                            </div>
                        </div>

                        {/* Full Width Notes */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Notes
                            </label>
                            <textarea
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                rows={4}
                                className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-white"
                                placeholder="Any additional background or context..."
                            ></textarea>
                        </div>

                        {/* Submit */}
                        <div className="flex justify-end mt-6">
                            <Button type="submit" disabled={saving}>
                                {saving ? "Saving..." : (isEditMode ? "Update Lead" : "Create Lead")}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </>
    );
}
