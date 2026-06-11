import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import Label from "../../components/form/Label";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function ProductForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const [formData, setFormData] = useState<any>({
        name: "",
        description: "",
        price: "",
        location: "",
        address: "",
        active: true,
    });

    const [loading, setLoading] = useState(isEditMode);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isEditMode) {
            fetchProduct();
        }
    }, [id]);

    const fetchProduct = async () => {
        try {
            const res = await apiClient.get(API_URLS.PRODUCT_BY_ID(id));
            const p = res.data.data || res.data;
            setFormData({
                name: p.name || "",
                description: p.description || "",
                price: p.price || "",
                location: p.location || "",
                address: p.address || "",
                active: p.active !== undefined ? p.active : true,
            });
        } catch (err: any) {
            setError("Failed to fetch product details.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        try {
            if (isEditMode) {
                await apiClient.put(API_URLS.PRODUCT_BY_ID(id), formData);
            } else {
                await apiClient.post(API_URLS.PRODUCTS, formData);
            }
            navigate("/products");
        } catch (err: any) {
            setError(err?.response?.data?.message || err?.message || "Failed to save product.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <PageMeta title={`${isEditMode ? "Edit" : "Add"} Product | CRM Portal`} description="Manage Product Details" />
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90">
                    {isEditMode ? "Edit Product" : "Add New Product"}
                </h2>
                <Button variant="outline" onClick={() => navigate("/products")}>Cancel</Button>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow-theme-sm dark:bg-gray-800 max-w-3xl">
                {loading ? (
                    <p className="text-gray-500 dark:text-gray-400">Loading product details...</p>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 text-sm text-error-500 bg-error-50 rounded-lg dark:bg-error-500/10">
                                {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label>Product Name <span className="text-error-500">*</span></Label>
                                <Input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Luxury Villa"
                                    error={false}
                                />
                            </div>

                            <div>
                                <Label>Price</Label>
                                <Input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="e.g. 500000"
                                    error={false}
                                />
                            </div>

                            <div>
                                <Label>Location</Label>
                                <Input
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Downtown"
                                    error={false}
                                />
                            </div>

                            <div>
                                <Label>Address</Label>
                                <Input
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Full address"
                                    error={false}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <Label>Description</Label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Product description..."
                                    className="w-full h-24 rounded-lg border px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:text-white/90 dark:focus:border-brand-800 dark:bg-gray-900"
                                />
                            </div>

                            <div className="md:col-span-2 flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="active"
                                    name="active"
                                    checked={formData.active}
                                    onChange={handleChange}
                                    className="size-5 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-900"
                                />
                                <label htmlFor="active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Active (Toggle to enable/disable this product)
                                </label>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-800">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center justify-center gap-2 rounded-lg transition px-5 py-3.5 text-sm bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? "Saving..." : isEditMode ? "Update Product" : "Save Product"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </>
    );
}
