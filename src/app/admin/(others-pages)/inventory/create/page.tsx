"use client";

import React, { useEffect, useState } from "react";
import { ProductInventory } from "@/api/productInventory";
import { CreateInventoryRequest } from "@/api/productInventory/types";
import { useRouter } from "next/navigation";

interface CatalogType {
    id: string;
    name: string;
}

type RawCatalogType = {
    id?: string;
    name?: string;
    label?: string;
    value?: string;
    code?: string;
};

interface CatalogResponse {
    data?: RawCatalogType[] | { data?: RawCatalogType[] };
}

interface FormState {
    name: string;
    price: number;
    stock_quantity: number;
    description: string;
    catalog_item_type_id: string;
    imageFile: File | null;
    imagePreview: string;
    is_active: boolean;
}

const inventoryApi = new ProductInventory();

export default function CreateInventoryPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isCatalogLoading, setIsCatalogLoading] = useState(false);
    const [error, setError] = useState("");
    const [imageError, setImageError] = useState(false);

    const [catalogTypes, setCatalogTypes] = useState<CatalogType[]>([]);

    const router = useRouter();
    const [formData, setFormData] = useState<FormState>({
        name: "",
        price: 0,
        stock_quantity: 0,
        description: "",
        catalog_item_type_id: "",
        imageFile: null,
        imagePreview: "",
        is_active: true,
    });

    const normalizeCatalogTypes = (items: RawCatalogType[]): CatalogType[] => {
        return items
            .map((item) => {
                const id = (item.id ?? "").toString().trim();
                const name = (item.name ?? item.label ?? item.code ?? item.value ?? "").toString().trim();

                if (!id || !name) {
                    return null;
                }

                return { id, name };
            })
            .filter((item): item is CatalogType => item !== null);
    };

    useEffect(() => {
        const fetchCatalogTypes = async () => {
            try {
                setIsCatalogLoading(true);

                const response = await new ProductInventory().getCatalog<CatalogResponse>();

                const data = response?.data;
                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.data)
                        ? data.data
                        : [];

                setCatalogTypes(normalizeCatalogTypes(list));
            } catch (error) {
                console.error("Error fetching catalog types:", error);
                setCatalogTypes([]);
            } finally {
                setIsCatalogLoading(false);
            }
        };

        fetchCatalogTypes();
    }, []);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value, type } = e.target;

        if (type === "checkbox") {
            const target = e.target as HTMLInputElement;
            setFormData((prev) => ({
                ...prev,
                [name]: target.checked,
            }));
            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]:
                name === "price" || name === "stock_quantity"
                    ? Number(value)
                    : value,
        }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError("Please select a valid image file");
            setImageError(true);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size cannot exceed 5MB");
            setImageError(true);
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const preview = typeof reader.result === "string" ? reader.result : "";
            setFormData((prev) => ({
                ...prev,
                imageFile: file,
                imagePreview: preview,
            }));
            setImageError(false);
            setError("");
        };
        reader.onerror = () => {
            setError("Failed to process image file");
            setImageError(true);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setIsLoading(true);
            setError("");

            if (!formData.name.trim()) {
                setError("Name is required");
                return;
            }

            if (formData.price <= 0) {
                setError("Price must be greater than 0");
                return;
            }

            if (formData.stock_quantity < 0) {
                setError("Stock quantity cannot be negative");
                return;
            }

            if (!formData.catalog_item_type_id) {
                setError("Please select a catalog type");
                return;
            }

            if (!formData.imageFile) {
                setError("Please upload an image");
                return;
            }

            const form = new FormData();
            form.append("name", formData.name.trim());
            form.append("price", String(formData.price));
            form.append("stock_quantity", String(formData.stock_quantity));
            form.append("description", formData.description?.trim() || "");
            form.append("catalog_item_type_id", formData.catalog_item_type_id);
            form.append("is_active", formData.is_active ? "true" : "false");
            form.append("image", formData.imageFile);

            const res = await inventoryApi.createInventory<{ success?: boolean }>(form as any);

            if (res.success) {
                router.push("/admin/inventory");
            }

            setFormData({
                name: "",
                price: 0,
                stock_quantity: 0,
                description: "",
                catalog_item_type_id: "",
                imageFile: null,
                imagePreview: "",
                is_active: true,
            });
        } catch (error) {
            console.error("Error creating inventory item:", error);
            setError("Failed to create inventory item.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="px-4 py-8 sm:px-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Inventory Item</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Fill in the details and select catalog type from catalog API
                </p>
            </div>

            {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-5 rounded-xl border border-gray-200 bg-white p-6 dark:border-white/5 dark:bg-white/3 md:grid-cols-2"
            >
                <div className="md:col-span-1">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                        Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter product name"
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                        required
                    />
                </div>

                <div className="md:col-span-1">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                        Price <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="Enter price"
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                        required
                    />
                </div>

                <div className="md:col-span-1">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                        Stock Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        name="stock_quantity"
                        value={formData.stock_quantity}
                        onChange={handleChange}
                        placeholder="Enter stock quantity"
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                        required
                    />
                </div>

                <div className="md:col-span-1">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                        Catalog Type <span className="text-red-500">*</span>
                    </label>
                    <select
                        name="catalog_item_type_id"
                        value={formData.catalog_item_type_id}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                        required
                    >
                        <option value="">
                            {isCatalogLoading ? "Loading catalog types..." : "Select catalog type"}
                        </option>

                        {catalogTypes.map((catalogType) => (
                            <option key={catalogType.id} value={catalogType.id}>
                                {catalogType.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="md:col-span-1">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                        Status
                    </label>
                    <select
                        name="is_active"
                        value={String(formData.is_active)}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                is_active: e.target.value === "true",
                            }))
                        }
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                    >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </div>

                <div className="md:col-span-1">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                        Product Image <span className="text-red-500">*</span>
                    </label>
                    <div className="space-y-3">
                        <div className="h-28 w-28 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/5">
                            {formData.imagePreview && !imageError ? (
                                <img
                                    src={formData.imagePreview}
                                    alt="Preview"
                                    className="h-full w-full object-contain"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-gray-500 dark:text-gray-400">
                                    No image
                                </div>
                            )}
                        </div>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                        />
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                        Description
                    </label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter description"
                        rows={4}
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                    />
                </div>

                <div className="md:col-span-2 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? "Saving..." : "Create Item"}
                    </button>
                </div>
            </form>
        </div>
    );
}
