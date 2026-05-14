"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ImageWithEmptyState from "@/components/ui/ImageWithEmptyState";
import Button from "@/components/ui/button/Button";
import type { ApiProduct } from "@/api/userProducts/types";
import { normalizeImageUrl } from "@/utils/cart";

interface ProductCardProps {
  product: ApiProduct;
  onFavoriteClick: (productId: string | number) => void;
  isFavoriteLoading: boolean;
}

const ProductCard = ({
  product,
  onFavoriteClick,
  isFavoriteLoading,
}: ProductCardProps) => {
  const router = useRouter();

  const productSlug = (product as any).slug || String(product.id);
  const imageUrl = normalizeImageUrl(product.image_url || product.base_image_url);

  const hasDiscount = product.compare_at_price && 
    Number(product.compare_at_price) > Number(product.price);

  return (
    <div className="flex flex-col bg-white overflow-hidden w-full h-full shadow-sm hover:shadow-md transition-shadow duration-300">
      {/* Image area */}
      <div className="relative overflow-hidden w-full flex-shrink-0 aspect-square">
        {/* Sale Badge */}
        {hasDiscount && (
          <div className="absolute top-3 left-3 z-10 bg-[#D35565] text-white text-[10px] sm:text-[12px] font-bold px-2 py-1 rounded-sm uppercase tracking-wider shadow-sm">
            Sale
          </div>
        )}
        {/* Heart button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onFavoriteClick(product.id);
          }}
          disabled={isFavoriteLoading}
          className={`absolute top-3 right-3 z-10 flex items-center justify-center rounded-full p-2 transition-all duration-300 ease-out hover:scale-110 ${
            isFavoriteLoading ? "cursor-not-allowed opacity-90" : "cursor-pointer"
          } ${product.is_favorite ? "bg-[#FF8696]" : "bg-white/80 backdrop-blur-sm"}`}
          aria-label={product.is_favorite ? "Remove from favourites" : "Add to favourites"}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={product.is_favorite ? "white" : "#1a1a1a"}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <Link href={`/product/${productSlug}`} className="relative block w-full h-full overflow-hidden">
          <ImageWithEmptyState
            src={imageUrl}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </Link>
      </div>

      {/* Bottom section */}
      <div className="flex flex-col flex-1 p-4 text-center">
        <div className="flex flex-col flex-1 items-center justify-center gap-1">
          <h3 className="text-[16px] sm:text-[18px] lg:text-[20px] leading-tight font-medium text-[#252525] line-clamp-2">
            {product.name}
          </h3>
          <p className="text-[12px] sm:text-[14px] mt-1 font-normal text-[#252525CC] line-clamp-2">
            {product.short_description || product.description || ""}
          </p>
          <div className="flex items-center gap-2 mt-3">
            {hasDiscount && (
              <p className="text-[14px] sm:text-[16px] font-normal text-[#2525257A] line-through decoration-[#2525254D]">
                PKR {Number(product.compare_at_price).toLocaleString("en-PK", { maximumFractionDigits: 0 })}
              </p>
            )}
            <p className="text-[16px] sm:text-[18px] font-semibold text-[#D35565] tobia-medium">
              PKR {Number(product.price).toLocaleString("en-PK", { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full mt-auto">
        <Button
          variant="primary"
          className="w-full text-[14px] sm:text-[16px] py-2 sm:py-3 font-normal transition-colors duration-300"
          onClick={() => router.push(`/product/${productSlug}`)}
        >
          Add to Baskit
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;
