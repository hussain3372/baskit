"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ProductSubType } from "@/api/productSubType";
import { ProductInventory } from "@/api/productInventory";
import { ProductApi } from "@/api";

type ProductType = {
  id: string;
  label: string;
};

type CatalogType = {
  id: string;
  name: string;
};

type RawCatalogType = {
  id?: string;
  name?: string;
  label?: string;
  code?: string;
  value?: string;
  is_active?: boolean;
};

type CatalogResponse = {
  data?: RawCatalogType[] | { data?: RawCatalogType[] };
};

interface FormState {
  product_type_id: string;
  catalog_item_type_ids: string[];
  name: string;
  description: string;
  imageFile: File | null;
  imagePreview: string;
  is_active: boolean;
  customization_enable: boolean;
  tags: string[];
}

export default function AddProductContainerPage() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [catalogTypes, setCatalogTypes] = useState<CatalogType[]>([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [imageError, setImageError] = useState(false);

  const [catalogDropdownOpen, setCatalogDropdownOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");

  const catalogDropdownRef = useRef<HTMLDivElement | null>(null);

  const [form, setForm] = useState<FormState>({
    product_type_id: "",
    catalog_item_type_ids: [],
    name: "",
    description: "",
    imageFile: null,
    imagePreview: "",
    is_active: true,
    customization_enable: false,
    tags: [],
  });

  const availableTags = [
    "Premium Choice",
    "Most Popular",
    "New Arrival",
    "Best Seller",
    "Limited Edition",
    "Sale",
    "Premium",
    "Eco-Friendly",
    "Seasonal",
    "Trending",
    "Customizable",
    "Gift Item",
    "Handmade",
    "Luxury",
  ];

  const normalizeCatalogTypes = (items: RawCatalogType[]): CatalogType[] => {
    return items
      .filter((item) => item.is_active !== false)
      .map((item) => {
        const id = (item.id ?? "").toString().trim();
        const name = (
          item.name ??
          item.label ??
          item.code ??
          item.value ??
          ""
        )
          .toString()
          .trim();

        if (!id || !name) return null;

        return { id, name };
      })
      .filter((item): item is CatalogType => item !== null);
  };

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setIsLoadingTypes(true);

        const [productTypeResponse, catalogResponse] = await Promise.all([
          new ProductApi().getProductTypes(),
          new ProductInventory().getCatalog<CatalogResponse>(),
        ]);

        const mappedProductTypes =
          (
            productTypeResponse as {
              data?: Array<{
                id?: string;
                name?: string;
                is_active?: boolean;
              }>;
            }
          )?.data
            ?.filter((type) => type.is_active !== false)
            ?.map((type) => ({
              id: (type.id ?? "").toString(),
              label: (type.name ?? "").toString(),
            }))
            ?.filter((type) => type.id && type.label) || [];

        const catalogData = catalogResponse?.data;
        const catalogList = Array.isArray(catalogData)
          ? catalogData
          : Array.isArray(catalogData?.data)
            ? catalogData.data
            : [];

        setProductTypes(mappedProductTypes);
        setCatalogTypes(normalizeCatalogTypes(catalogList));
      } catch (err) {
        console.error("Error fetching form options:", err);
        setError("Failed to load product and catalog types");
      } finally {
        setIsLoadingTypes(false);
      }
    };

    fetchOptions();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        catalogDropdownRef.current &&
        !catalogDropdownRef.current.contains(event.target as Node)
      ) {
        setCatalogDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedCatalogTypes = useMemo(() => {
    return catalogTypes.filter((type) =>
      form.catalog_item_type_ids.includes(type.id),
    );
  }, [catalogTypes, form.catalog_item_type_ids]);

  const filteredCatalogTypes = useMemo(() => {
    const query = catalogSearch.trim().toLowerCase();

    if (!query) return catalogTypes;

    return catalogTypes.filter((type) =>
      type.name.toLowerCase().includes(query),
    );
  }, [catalogTypes, catalogSearch]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : value,
    }));
  };

  const toggleCatalogType = (id: string) => {
    setForm((prev) => {
      const alreadySelected = prev.catalog_item_type_ids.includes(id);

      return {
        ...prev,
        catalog_item_type_ids: alreadySelected
          ? prev.catalog_item_type_ids.filter((itemId) => itemId !== id)
          : [...prev.catalog_item_type_ids, id],
      };
    });
  };

  const removeCatalogType = (id: string) => {
    setForm((prev) => ({
      ...prev,
      catalog_item_type_ids: prev.catalog_item_type_ids.filter(
        (itemId) => itemId !== id,
      ),
    }));
  };

  const toggleTag = (tag: string) => {
    setForm((prev) => {
      const alreadySelected = prev.tags.includes(tag);
      return {
        ...prev,
        tags: alreadySelected
          ? prev.tags.filter((t) => t !== tag)
          : [...prev.tags, tag],
      };
    });
  };

  const removeTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.product_type_id) {
      setError("Please select a product type");
      return;
    }

    if (form.catalog_item_type_ids.length === 0) {
      setError("Please select at least one catalog type");
      return;
    }

    if (!form.name.trim()) {
      setError("Please enter a container name");
      return;
    }

    if (!form.imageFile) {
      setError("Please upload an image");
      return;
    }

    try {
      setIsLoading(true);

      const formData = new FormData();
      formData.append("product_type_id", form.product_type_id);
      formData.append("name", form.name.trim());
      formData.append("description", form.description?.trim() || "");
      formData.append("is_active", form.is_active ? "true" : "false");
      formData.append("customization_enable", form.customization_enable ? "true" : "false");
      formData.append("image", form.imageFile);
      
      form.catalog_item_type_ids.forEach((id) => {
        formData.append("catalog_item_type_ids[]", id);
      });

      form.tags.forEach((tag) => {
        formData.append("tags[]", tag);
      });

      await new ProductSubType().createSubtype(formData as any);

      router.push("/admin/product-subtype");
      router.refresh();
    } catch (err) {
      console.error("Error creating product subtype:", err);
      setError("Failed to create product subtype");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Add Product Subtype
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create a new product container with product type, catalog mapping,
            content, and image.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-white/3">
              <div className="mb-6">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  Basic Information
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Define the subtype details and link relevant catalog types.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                    Product Type <span className="text-red-500">*</span>
                  </label>

                  {isLoadingTypes ? (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 dark:border-white/10 dark:bg-white/3 dark:text-gray-400">
                      Loading product types...
                    </div>
                  ) : (
                    <select
                      name="product_type_id"
                      value={form.product_type_id}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                    >
                      <option value="">Select a product type</option>
                      {productTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div ref={catalogDropdownRef}>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                    Catalog Types <span className="text-red-500">*</span>
                  </label>

                  {isLoadingTypes ? (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 dark:border-white/10 dark:bg-white/3 dark:text-gray-400">
                      Loading catalog types...
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() =>
                          setCatalogDropdownOpen((prev) => !prev)
                        }
                        className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-sm text-gray-800 transition-all hover:border-gray-300 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                      >
                        <span className="truncate">
                          {form.catalog_item_type_ids.length > 0
                            ? `${form.catalog_item_type_ids.length} catalog type${
                                form.catalog_item_type_ids.length > 1 ? "s" : ""
                              } selected`
                            : "Select catalog types"}
                        </span>
                        <span className="text-xs text-gray-400">
                          {catalogDropdownOpen ? "▲" : "▼"}
                        </span>
                      </button>

                      {selectedCatalogTypes.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedCatalogTypes.map((type) => (
                            <span
                              key={type.id}
                              className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300"
                            >
                              {type.name}
                              <button
                                type="button"
                                onClick={() => removeCatalogType(type.id)}
                                className="text-[13px] leading-none opacity-70 transition-opacity hover:opacity-100"
                                aria-label={`Remove ${type.name}`}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      {catalogDropdownOpen && (
                        <div className="rounded-2xl border border-gray-200 bg-white p-3 shadow-lg dark:border-white/10 dark:bg-[#111111]">
                          <input
                            type="text"
                            value={catalogSearch}
                            onChange={(e) => setCatalogSearch(e.target.value)}
                            placeholder="Search catalog types..."
                            className="mb-3 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                          />

                          <div className="max-h-60 space-y-1 overflow-y-auto">
                            {filteredCatalogTypes.length > 0 ? (
                              filteredCatalogTypes.map((type) => {
                                const isSelected =
                                  form.catalog_item_type_ids.includes(type.id);

                                return (
                                  <button
                                    key={type.id}
                                    type="button"
                                    onClick={() => toggleCatalogType(type.id)}
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-all ${
                                      isSelected
                                        ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                                        : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
                                    }`}
                                  >
                                    <span>{type.name}</span>
                                    <span
                                      className={`h-4 w-4 rounded border ${
                                        isSelected
                                          ? "border-brand-500 bg-brand-500"
                                          : "border-gray-300 dark:border-white/20"
                                      }`}
                                    />
                                  </button>
                                );
                              })
                            ) : (
                              <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                                No catalog types found.
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Select multiple catalog types with a normal click. Chosen
                        items will appear as pills.
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g., Glass Vase"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Optional description for this container"
                    rows={4}
                    className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                    Tags
                  </label>
                  <div className="space-y-3">
                    {form.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {form.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="text-[13px] leading-none opacity-70 transition-opacity hover:opacity-100"
                              aria-label={`Remove ${tag}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {availableTags.map((tag) => {
                        const isSelected = form.tags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                              isSelected
                                ? "border border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-500/10 dark:text-brand-300"
                                : "border border-gray-200 bg-white text-gray-700 hover:border-brand-200 hover:bg-brand-50 dark:border-white/10 dark:bg-white/3 dark:text-gray-300 dark:hover:border-brand-400 dark:hover:bg-brand-500/10"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-white/3">
              <div className="mb-6">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  Media & Status
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Upload a representative image and set the subtype status.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white/90">
                    Image <span className="text-red-500">*</span>
                  </label>

                  <div className="space-y-3">
                    <div className="overflow-hidden rounded-2xl border border-dashed border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/5">
                      {form.imagePreview && !imageError ? (
                        <div className="relative aspect-square w-full">
                          <img
                            src={form.imagePreview}
                            alt="Preview"
                            className="h-full w-full object-cover"
                            onError={() => setImageError(true)}
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-square w-full items-center justify-center px-4 text-center text-sm text-gray-400 dark:text-gray-500">
                          Image preview will appear here
                        </div>
                      )}
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition-all file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:border-white/10 dark:bg-white/3 dark:text-white/90"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <label
                        htmlFor="is_active"
                        className="text-sm font-medium text-gray-700 dark:text-white/90"
                      >
                        Active Status
                      </label>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Enable this subtype to make it available in the system.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      id="is_active"
                      name="is_active"
                      checked={form.is_active}
                      onChange={handleChange}
                      className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <label
                        htmlFor="customization_enable"
                        className="text-sm font-medium text-gray-700 dark:text-white/90"
                      >
                        Enable Customization
                      </label>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Turn this on to allow customization for this subtype.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      id="customization_enable"
                      name="customization_enable"
                      checked={form.customization_enable}
                      onChange={handleChange}
                      className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 dark:border-white/5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading || isLoadingTypes}
              className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Creating..." : "Create Container"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
