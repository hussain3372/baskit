"use client";

import type { DashboardTopSellingProduct } from "@/api/dashboard";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import { normalizeImageUrl, parsePriceValue } from "@/utils/cart";
import ImageWithEmptyState from "../ui/ImageWithEmptyState";

const TOP_PRODUCTS_LIMIT = 6;

function getProductImage(product: DashboardTopSellingProduct) {
    if (product.images && product.images.length > 0) {
        // pehle primary image dhoondo
        const primaryImage = product.images.find(img => img.is_primary);

        const imageUrl = primaryImage
            ? primaryImage.media_url
            : product.images[0].media_url;

        return normalizeImageUrl(imageUrl);
    }

    return null; // fallback
}

function getOrdersCount(product: DashboardTopSellingProduct): number {
    return Number.isFinite(product.sold_count) && product.sold_count !== null
        ? product.sold_count
        : 0;
}

function getDiscountPercentage(price?: string, compareAtPrice?: string) {
    if (!price || !compareAtPrice) {
        return 0;
    }

    const currentPrice = parsePriceValue(price);
    const originalPrice = parsePriceValue(compareAtPrice);

    if (originalPrice <= 0 || currentPrice <= 0 || originalPrice <= currentPrice) {
        return 0;
    }

    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

export default function TopSellingProducts() {
    const { data, isLoading, isError } = useAdminDashboard();

    const topProducts = data.top_selling_products.slice(0, TOP_PRODUCTS_LIMIT);

    return (
        <div className="overflow-auto rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/3 sm:px-6 sm:pt-6 h-full max-h-[450px]">
            <div className="mb-5">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Top Selling Products
                </h3>
                <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                    Best performing products based on customer orders
                </p>
            </div>

            {isLoading && (
                <div className="space-y-3">
                    {[...Array(4)].map((_, index) => (
                        <div
                            key={index}
                            className="h-16 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800"
                        />
                    ))}
                </div>
            )}

            {isError && !isLoading && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-500/10 dark:text-red-300">
                    Top selling products not available. Please refresh and try again.
                </div>
            )}

            {!isLoading && !isError && topProducts.length === 0 && (
                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-5 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
                    Not available.
                </div>
            )}

            {!isLoading && !isError && topProducts.length > 0 && (
                <div className="space-y-3">
                    {topProducts.map((product, index) => (
                        <div
                            key={product.id}
                            className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900"
                        >
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-600 dark:bg-brand-500/20 dark:text-brand-300">
                                #{index + 1}
                            </span>

                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white dark:bg-gray-800">
                                {getDiscountPercentage(product.price, product.compare_at_price) > 0 && (
                                    <div className="absolute right-1 top-1 z-10">
                                        <span className="inline-flex items-center rounded-full bg-[#D35565] px-1.5 py-0.5 text-[8px] font-semibold tracking-[0.08em] text-white shadow-sm">
                                            {getDiscountPercentage(product.price, product.compare_at_price)}% OFF
                                        </span>
                                    </div>
                                )}

                                <ImageWithEmptyState src={getProductImage(product)} alt={product.name} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium text-gray-800 dark:text-white/90">
                                    {product.name}
                                </p>
                                <div className="flex items-center gap-2">
                                    <p className="text-theme-sm text-gray-500 dark:text-gray-400">
                                        PKR {product.price}
                                    </p>
                                    {/* <span className="inline-flex items-center rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                        {getOrdersCount(product)} orders
                                    </span> */}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
