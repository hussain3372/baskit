"use client";

import React from "react";

interface ProductFilterHeaderProps {
  totalProducts: number;
  priceAsc: boolean | null;
  onSortToggle: () => void;
}

const ProductFilterHeader = ({
  totalProducts,
  priceAsc,
  onSortToggle,
}: ProductFilterHeaderProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-b border-gray-100">
      <div className="text-[#252525] text-lg sm:text-xl font-medium">
        All products ({totalProducts})
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onSortToggle}
          className="flex items-center gap-2 px-4 py-2 border border-[#2525253D] bg-[#FFFFFF66] hover:border-[#252525] transition-colors duration-200 text-sm"
        >
          <span>Sort by Price</span>
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${
              priceAsc === false ? "rotate-180" : ""
            }`}
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M8 3v10M8 13l-3-3M8 13l3-3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ProductFilterHeader;
