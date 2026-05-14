"use client";

import React from "react";

const Shimmer = () => (
  <div className="animate-pulse rounded-md bg-[#E4DED2]" />
);

const ProfileHeaderSkeleton = () => {
  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b border-[#DDD8CC] pb-8">
        <div className="flex items-start gap-4">
          <div className="h-[54px] w-[54px] animate-pulse rounded-full bg-[#E4DED2]" />

          <div className="pt-0.5">
            <div className="h-5 w-[180px] animate-pulse rounded bg-[#E4DED2]" />
            <div className="mt-2 h-4 w-[220px] animate-pulse rounded bg-[#E4DED2]" />
          </div>
        </div>

        <div className="h-8 w-8 animate-pulse rounded-full bg-[#E4DED2]" />
      </div>

      <div className="grid grid-cols-1 border-b border-[#DDD8CC] py-6 sm:grid-cols-2">
        {[1, 2].map((item) => (
          <div key={item} className="flex items-start justify-between gap-4 px-0 py-4 sm:px-0 sm:py-3">
            <div className="min-w-0 flex-1">
              <Shimmer />
              <div className="mt-2 h-5 w-[180px] animate-pulse rounded bg-[#E4DED2]" />
            </div>
            <div className="mt-1 h-5 w-5 animate-pulse rounded-full bg-[#E4DED2]" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 border-b border-[#DDD8CC] py-6 sm:grid-cols-2">
        {[1, 2].map((item) => (
          <div key={item} className="flex items-start justify-between gap-4 px-0 py-4 sm:px-0 sm:py-3">
            <div className="min-w-0 flex-1">
              <Shimmer />
              <div className="mt-2 h-5 w-[160px] animate-pulse rounded bg-[#E4DED2]" />
            </div>
            <div className="mt-1 h-5 w-5 animate-pulse rounded-full bg-[#E4DED2]" />
          </div>
        ))}
      </div>
    </>
  );
};

export default ProfileHeaderSkeleton;