"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminProductStyle } from "@/api/adminProductStyle";
import type {
  CreateProductStyleRequest,
  ProductTypeOption,
  ProductTypeOptionsResponse,
} from "@/api/adminProductStyle/types";
import { ProductApi } from "@/api/products";

const adminProductStyle = new AdminProductStyle();
const productApi = new ProductApi();

const resolveProductTypes = (payload?: ProductTypeOptionsResponse["data"]): ProductTypeOption[] => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
};

interface FormState {
  product_type_id: string;
  name: string;
  description: string;
  imageFile: File | null;
  imagePreview: string;
  is_active: boolean;
  customization_enable: boolean;
}

export default function AddProductStylePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productTypes, setProductTypes] = useState<ProductTypeOption[]>([]);
  const [imageError, setImageError] = useState(false);

  const [form, setForm] = useState<FormState>({
    product_type_id: "",
    name: "",
    description: "",
    imageFile: null,
    imagePreview: "",
    is_active: true,
    customization_enable: false,
  });

  useEffect(() => {
    const fetchProductTypes = async () => {
      try {
        setIsLoadingTypes(true);
        const response = await productApi.getProductTypes<ProductTypeOptionsResponse>();
        const types = resolveProductTypes(response?.data).filter((type) => type.is_active !== false);
        setProductTypes(types);
      } catch (fetchError) {
        console.error("Error fetching product types:", fetchError);
        setError("Failed to load product types");
      } finally {
        setIsLoadingTypes(false);
      }
    };

    fetchProductTypes();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (event.target as HTMLInputElement).checked : value,
    }));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError("Please select a valid image file");
      setImageError(true);
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size cannot exceed 5MB");
      setImageError(true);
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = () => {
      const preview = typeof reader.result === "string" ? reader.result : "";
      setForm((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: preview,
      }));
      setImageError(false);
      setError(null);
    };
    reader.onerror = () => {
      setError("Failed to process image file");
      setImageError(true);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!form.product_type_id) {
      setError("Please select a product type");
      return;
    }

    if (!form.name.trim()) {
      setError("Style name is required");
      return;
    }

    try {
      setIsLoading(true);

      // Create FormData for binary file upload
      const formData = new FormData();
      formData.append("product_type_id", form.product_type_id);
      formData.append("name", form.name.trim());
      formData.append("description", form.description?.trim() || "");
      formData.append("is_active", form.is_active ? "1" : "0");
      formData.append("customization_enable", form.customization_enable ? "1" : "0");

      // Append binary image file if selected
      if (form.imageFile) {
        formData.append("image", form.imageFile);
      }

      await adminProductStyle.createProductStyle(formData as any);
      router.push("/admin/product-style");
      router.refresh();
    } catch (submitError) {
      console.error("Error creating product style:", submitError);
      setError("Failed to create product style");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add Product Style</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Create a new style and map it to a product type</p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 dark:border-white/5 dark:bg-white/3">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Product Type <span className="text-red-500">*</span>
            </label>
            {isLoadingTypes ? (
              <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-500 dark:border-white/10 dark:bg-white/3 dark:text-gray-400">
                Loading product types...
              </div>
            ) : (
              <select
                name="product_type_id"
                value={form.product_type_id}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
              >
                <option value="">Select a product type</option>
                {productTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Style Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., Wrapped"
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">Description</label>
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Optional description"
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">Image</label>
            <div className="mb-3 h-28 w-28 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/5">
              {form.imagePreview && !imageError ? (
                <img
                  src={form.imagePreview}
                  alt={form.name || "Product style image"}
                  className="h-full w-full object-contain"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center px-2 text-center text-xs text-gray-500 dark:text-gray-400">
                  Image arriving soon
                </div>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-800 outline-none transition-all file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
            <label htmlFor="is_active" className="text-sm font-medium text-gray-700 dark:text-white/90">
              Active
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="customization_enable"
              name="customization_enable"
              checked={form.customization_enable}
              onChange={handleChange}
              className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
            <label htmlFor="customization_enable" className="text-sm font-medium text-gray-700 dark:text-white/90">
              Enable Customization
            </label>
          </div>

          <div className="flex gap-3 border-t border-gray-100 pt-4 dark:border-white/5">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || isLoadingTypes}
              className="flex-1 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Creating..." : "Create Style"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
