"use client";

import React from "react";

const AddressListSkeleton = () => {
  return (
    <>
      {[1, 2, 3].map((item, index) => (
        <div
          key={item}
          className={`flex items-start justify-between gap-4 py-5 ${
            index !== 2 ? "border-b border-[#DDD8CC]" : ""
          }`}
        >
          <div className="flex-1">
            <div className="h-5 w-full max-w-[440px] animate-pulse rounded bg-[#E4DED2]" />
            <div className="mt-2 h-4 w-[100px] animate-pulse rounded bg-[#E4DED2]" />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="h-4 w-4 animate-pulse rounded bg-[#E4DED2]" />
            <div className="h-4 w-4 animate-pulse rounded bg-[#E4DED2]" />
          </div>
        </div>
      ))}
    </>
  );
};

export default AddressListSkeleton;