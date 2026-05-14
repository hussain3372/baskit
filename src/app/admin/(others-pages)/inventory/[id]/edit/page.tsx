"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ProductInventory,
  type InventoryDetailResponse,
  type CreateInventoryRequest,
} from "@/api/productInventory";

const inventoryApi = new ProductInventory();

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

interface InventoryFormState {
  catalog_item_type_id: string;
  name: string;
  description: string;
  image: string;
  imageFile: File | null;
  imagePreview: string;
  price: string;
  stock_quantity: string;
  is_active: boolean;
}

const inputClass = (hasError?: boolean) => {
  return `w-full rounded-lg border px-4 py-3 text-sm text-gray-800 outline-none transition-colors placeholder:text-gray-400 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500 ${
    hasError
      ? "border-red-400 focus:border-red-400 dark:border-red-500"
      : "border-gray-300 focus:border-brand-500 dark:border-white/10 dark:focus:border-brand-500"
  }`;
};

export default function EditInventoryPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [form, setForm] = useState<InventoryFormState | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof InventoryFormState, string>>>({});
  const [pageError, setPageError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCatalogLoading, setIsCatalogLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [catalogTypes, setCatalogTypes] = useState<CatalogType[]>([]);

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

  const resolveCatalogList = (data?: CatalogResponse["data"]) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  };

  const getApiErrorMessage = (error: unknown): string => {
    if (error instanceof Error && error.message) return error.message;
    if (typeof error === "object" && error !== null && "response" in error) {
      const response = (error as { response?: { data?: { message?: string } } }).response;
      if (response?.data?.message) return response.data.message;
    }
    return "Failed to update inventory item.";
  };

  useEffect(() => {
    const fetchCatalogTypes = async () => {
      try {
        setIsCatalogLoading(true);
        const response = await inventoryApi.getCatalog<CatalogResponse>();
        setCatalogTypes(normalizeCatalogTypes(resolveCatalogList(response?.data)));
      } catch (error) {
        console.error("Failed to load catalog types:", error);
        setCatalogTypes([]);
      } finally {
        setIsCatalogLoading(false);
      }
    };

    fetchCatalogTypes();
  }, []);

  useEffect(() => {
    const fetchItem = async () => {
      if (!id) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setPageError("");
        const response = await inventoryApi.getInventoryById<InventoryDetailResponse>(id);
        const item = response?.data;

        if (!item) {
          setNotFound(true);
          return;
        }

        const imageUrl = item.image_url || "";

        setForm({
          catalog_item_type_id: item.catalog_item_type_id || item.type || "",
          name: item.name || "",
          description: item.description || "",
          image: imageUrl,
          imageFile: null,
          imagePreview: imageUrl,
          price: String(item.price ?? ""),
          stock_quantity: String(item.stock_quantity ?? ""),
          is_active: Boolean(item.is_active),
        });
      } catch (error) {
        console.error("Failed to load inventory item:", error);
        setPageError("Failed to load inventory item.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  useEffect(() => {
    return () => {
      if (form?.imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(form.imagePreview);
      }
    };
  }, [form?.imagePreview]);

  const validate = () => {
    if (!form) return {};
    const nextErrors: Partial<Record<keyof InventoryFormState, string>> = {};
    if (!form.catalog_item_type_id.trim()) nextErrors.catalog_item_type_id = "Catalog type is required.";
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!form.description.trim()) nextErrors.description = "Description is required.";
    if (!form.imageFile && !form.image.trim()) nextErrors.image = "Image is required.";
    if (!form.price.trim() || Number.isNaN(Number(form.price))) nextErrors.price = "Valid price is required.";
    if (!form.stock_quantity.trim() || Number.isNaN(Number(form.stock_quantity))) {
      nextErrors.stock_quantity = "Valid stock quantity is required.";
    }
    return nextErrors;
  };

  const handleChange = (field: keyof InventoryFormState, value: string | boolean) => {
    setForm((prev) => (prev ? { ...prev, [field]: value } : prev));
    if (field === "image") {
      setImageLoadError(false);
    }
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFileImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPageError("Please select a valid image file.");
      setImageLoadError(true);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPageError("Image size cannot exceed 5MB.");
      setImageLoadError(true);
      return;
    }

    const blobLink = URL.createObjectURL(file);
    setForm((prev) => {
      if (!prev) return prev;

      if (prev.imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(prev.imagePreview);
      }

      return { ...prev, image: blobLink, imageFile: file, imagePreview: blobLink };
    });

    setImageLoadError(false);
    setPageError("");
    setErrors((prev) => {
      if (!prev.image) return prev;
      const next = { ...prev };
      delete next.image;
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPageError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!id || !form) {
      setPageError("Invalid inventory item id.");
      return;
    }

    try {
      setIsSaving(true);
      const imageValue = form.imageFile ?? form.image;
      const payload: CreateInventoryRequest = {
        catalog_item_type_id: form.catalog_item_type_id.trim(),
        type: form.catalog_item_type_id.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        image: imageValue,
        price: Number(form.price),
        stock_quantity: Number(form.stock_quantity),
        is_active: form.is_active,
      };

      const response = await inventoryApi.updateInventory<{ success?: boolean; message?: string }>(id, payload);
      if (response?.success === false) {
        setPageError(response?.message || "Unable to update inventory item.");
        return;
      }

      router.push("/admin/inventory");
    } catch (error) {
      console.error("Update inventory failed:", error);
      setPageError(getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading inventory item...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5">
          <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Inventory item not found</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">The item you are trying to edit does not exist.</p>
        </div>
        <Link href="/admin/inventory" className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors">
          Back to Inventory
        </Link>
      </div>
    );
  }

  if (!form) {
    return null;
  }

  return (
    <div className="px-4 py-8 sm:px-6">
      {pageError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
          {pageError}
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Inventory Item</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Update the inventory item and choose its catalog type from the catalog API.</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-white/5 dark:bg-white/3">
        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(event) => handleChange("name", event.target.value)}
              placeholder="Enter product name"
              className={inputClass(Boolean(errors.name))}
            />
            {errors.name && <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Price <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={form.price}
              onChange={(event) => handleChange("price", event.target.value)}
              placeholder="Enter price"
              className={inputClass(Boolean(errors.price))}
            />
            {errors.price && <p className="mt-1.5 text-xs text-red-500">{errors.price}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Stock Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.stock_quantity}
              onChange={(event) => handleChange("stock_quantity", event.target.value)}
              placeholder="Enter stock quantity"
              className={inputClass(Boolean(errors.stock_quantity))}
            />
            {errors.stock_quantity && <p className="mt-1.5 text-xs text-red-500">{errors.stock_quantity}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Catalog Type <span className="text-red-500">*</span>
            </label>
            <select
              value={form.catalog_item_type_id}
              onChange={(event) => handleChange("catalog_item_type_id", event.target.value)}
              className={inputClass(Boolean(errors.catalog_item_type_id))}
              disabled={isCatalogLoading}
            >
              <option value="">{isCatalogLoading ? "Loading catalog types..." : "Select catalog type"}</option>
              {catalogTypes.map((catalogType) => (
                <option key={catalogType.id} value={catalogType.id}>
                  {catalogType.name}
                </option>
              ))}
            </select>
            {errors.catalog_item_type_id && <p className="mt-1.5 text-xs text-red-500">{errors.catalog_item_type_id}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">Status</label>
            <select
              value={String(form.is_active)}
              onChange={(event) => handleChange("is_active", event.target.value === "true")}
              className={inputClass()}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Product Image <span className="text-red-500">*</span>
            </label>
            <div className="space-y-3">
              <div className="h-28 w-28 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/5">
                {form.imagePreview && !imageLoadError ? (
                  <img
                    src={form.imagePreview}
                    alt={form.name || "Inventory image"}
                    className="h-full w-full object-contain"
                    onError={() => setImageLoadError(true)}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-2 text-center text-xs text-gray-500 dark:text-gray-400">
                    No image
                  </div>
                )}
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={handleFileImageChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm dark:border-white/10 dark:bg-white/3 dark:text-white/90"
              />
            </div>
            {errors.image && <p className="mt-1.5 text-xs text-red-500">{errors.image}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(event) => handleChange("description", event.target.value)}
              placeholder="Enter description"
              className={inputClass(Boolean(errors.description))}
            />
            {errors.description && <p className="mt-1.5 text-xs text-red-500">{errors.description}</p>}
          </div>

          <div className="md:col-span-2 flex items-center justify-end gap-3 border-t border-gray-100 pt-4 dark:border-white/5">
            <Link
              href="/admin/inventory"
              className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Update Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
