import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Table from "../../components/ui/table/Table";
import apiClient from "../../apis/apiClient";
import { API_URLS } from "../../apis/apiUrls";

export default function ProductList() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get(API_URLS.PRODUCTS);
            let items = res.data;
            if (items && typeof items === 'object' && !Array.isArray(items)) {
                items = items.data || items.products || items.results || [];
            }
            if (!Array.isArray(items)) {
                items = [];
            }
            setProducts(items);
        } catch (err: any) {
            console.error("Failed to fetch products", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <PageMeta title="Products | CRM Portal" description="Manage CRM Products" />
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white/90">
                    Products
                </h2>
                <Button onClick={() => navigate("/products/add")}>Add Product</Button>
            </div>

            <div className="bg-white rounded-lg shadow-theme-sm dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                {loading ? (
                    <div className="p-4 text-sm text-gray-500">Loading products...</div>
                ) : (
                    <Table
                        headers={["Name", "Price", "Location", "Status", "Actions"]}
                        data={products}
                        renderRow={(product: any, index: number) => (
                            <tr key={product._id || index} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                <td className="py-2 px-3 text-sm text-gray-800 dark:text-white/90 font-medium">
                                    {product.name}
                                </td>
                                <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                    ${product.price || 0}
                                </td>
                                <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-400">
                                    {product.location || "N/A"}
                                </td>
                                <td className="py-2 px-3 text-sm">
                                    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium leading-tight ${product.active ? "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400" : "bg-error-50 text-error-600 dark:bg-error-500/10 dark:text-error-400"}`}>
                                        {product.active ? "Active" : "Inactive"}
                                    </span>
                                </td>
                                <td className="py-2 px-3 text-center">
                                    <Button size="sm" variant="outline" onClick={() => navigate(`/products/edit/${product._id}`)}>
                                        Edit
                                    </Button>
                                </td>
                            </tr>
                        )}
                    />
                )}
            </div>
        </>
    );
}
