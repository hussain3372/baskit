import React from 'react'

// Lightweight server component used as a placeholder while BestSellers loads
export default function SkeletonBestSellers() {
  return (
    <section className="relative overflow-hidden bg-[#FFFEE5] py-20">
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-20">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <div className="h-4 w-48 bg-gray-300 rounded mb-3" />
            <div className="h-10 w-72 bg-gray-300 rounded" />
          </div>
          <div className="hidden sm:block">
            <div className="h-6 w-56 bg-gray-200 rounded" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col bg-white overflow-hidden w-full h-[576px] animate-pulse">
              <div className="w-full h-[380px] bg-gray-200" />
              <div className="flex-1 p-4">
                <div className="h-6 w-3/4 bg-gray-200 rounded mb-2" />
                <div className="h-4 w-1/2 bg-gray-200 rounded mb-4" />
                <div className="h-6 w-1/3 bg-gray-200 rounded mt-6" />
              </div>
              <div className="p-4">
                <div className="h-12 w-full bg-gray-300 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
