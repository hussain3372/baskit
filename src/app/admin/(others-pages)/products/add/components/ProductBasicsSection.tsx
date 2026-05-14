import React from "react";
import {
  statusOptions,
  type FormErrors,
  type ProductForm,
  type ProductSubTypeOption,
  type ProductTypeOption,
} from "./types";

type ProductBasicsSectionProps = {
  form: ProductForm;
  errors: FormErrors;
  isLoadingOptions: boolean;
  productTypes: ProductTypeOption[];
  productSubTypes?: ProductSubTypeOption[];
  isLoadingSubTypes?: boolean;
  onProductTypeChange: (productTypeId: string) => void;
  onProductSubTypeChange?: (productSubTypeId: string) => void;
  onNameChange: (value: string) => void;
  onShortDescriptionChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onStatusChange: (value: ProductForm["status"]) => void;
  onTopSellingChange: (value: boolean) => void;
  onDiscountChange: (value: boolean) => void;
  onDiscountPercentageChange: (value: string) => void;
};

export function ProductBasicsSection({
  form,
  errors,
  isLoadingOptions,
  productTypes,
  productSubTypes,
  isLoadingSubTypes,
  onProductTypeChange,
  onProductSubTypeChange,
  onNameChange,
  onShortDescriptionChange,
  onDescriptionChange,
  onStatusChange,
  onTopSellingChange,
  onDiscountChange,
  onDiscountPercentageChange,
}: ProductBasicsSectionProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/5 dark:bg-white/3">
      <div className="border-b border-gray-100 px-6 py-4 dark:border-white/5">
        <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Product Basics</h2>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          Start with the shared product information.
        </p>
      </div>

      <div className="grid gap-5 px-6 py-5 lg:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Product Type <span className="text-red-500">*</span>
          </label>
          <select
            value={form.product_type_id}
            disabled={isLoadingOptions}
            onChange={(event) => onProductTypeChange(event.target.value)}
            className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:bg-white/3 dark:text-white/90 dark:focus:ring-brand-400 ${errors.product_type_id ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
              }`}
          >
            <option value="">Select product type</option>
            {productTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
          {errors.product_type_id && <p className="mt-1.5 text-xs text-red-500">{errors.product_type_id}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">


            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="Anniversary Rose Bouquet"
            className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:ring-brand-400 ${errors.name ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
              }`}
          />
          {errors.name && <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Product Sub Type
          </label>
          <div className="flex flex-wrap gap-2 rounded-xl border border-gray-200 p-3 dark:border-white/10">
            {productSubTypes === undefined ? (
              <span className="text-sm text-gray-400">N/A</span>
            ) : isLoadingSubTypes ? (
              <span className="text-sm text-gray-400">Loading...</span>
            ) : productSubTypes.length === 0 ? (
              <span className="text-sm text-gray-400">
                {form.product_type_id ? "No subtypes available" : "Select product type first"}
              </span>
            ) : (
              productSubTypes.map((subType) => (
                <button
                  key={subType.id}
                  type="button"
                  onClick={() => onProductSubTypeChange?.(subType.id)}
                  disabled={!form.product_type_id}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                    form.product_sub_type_ids.includes(subType.id)
                      ? "bg-brand-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-white/10 dark:text-gray-300 dark:hover:bg-white/20"
                  } ${!form.product_type_id ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  {subType.name}
                </button>
              ))
            )}
          </div>
          {!form.product_type_id && (
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              Choose a product type to load matching subtypes.
            </p>
          )}
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Short Description <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.short_description}
            onChange={(event) => onShortDescriptionChange(event.target.value)}
            placeholder="Beautiful roses for anniversary"
            className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:ring-brand-400 ${errors.short_description ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
              }`}
          />
          {errors.short_description && <p className="mt-1.5 text-xs text-red-500">{errors.short_description}</p>}
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            value={form.description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            rows={4}
            placeholder="A stunning bouquet of red roses..."
            className={`w-full resize-none rounded-xl border px-4 py-2.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:ring-brand-400 ${errors.description ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
              }`}
          />
          {errors.description && <p className="mt-1.5 text-xs text-red-500">{errors.description}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Status
          </label>
          <select
            value={form.status}
            onChange={(event) => onStatusChange(event.target.value as ProductForm["status"])}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition-all focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90 dark:focus:ring-brand-400"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 dark:border-white/10">
          <input
            id="topselling"
            type="checkbox"
            checked={form.topselling}
            onChange={(event) => onTopSellingChange(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-white/20 dark:bg-white/5"
          />
          <label htmlFor="topselling" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Top Selling
          </label>
        </div>

        <div className="rounded-xl border border-gray-200 px-4 py-3 dark:border-white/10">
          <div className="flex items-center gap-3">
            <input
              id="is_discount"
              type="checkbox"
              checked={form.is_discount}
              onChange={(event) => onDiscountChange(event.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-white/20 dark:bg-white/5"
            />
            <label htmlFor="is_discount" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Discount
            </label>
          </div>

          {form.is_discount && (
            <div className="mt-3">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Discount Percentage
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={form.discount_percentage}
                onChange={(event) => onDiscountPercentageChange(event.target.value)}
                placeholder="10"
                className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:ring-brand-400 ${
                  errors.discount_percentage ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-white/10"
                }`}
              />
              {errors.discount_percentage && <p className="mt-1.5 text-xs text-red-500">{errors.discount_percentage}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
