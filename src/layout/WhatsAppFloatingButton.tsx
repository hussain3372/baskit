"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const whatsappNumber = "923007336679";
const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi! I'm interested in your products. Can you help me?")}`;

export default function WhatsAppFloatingButton() {
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    // Show tooltip after a short delay
    const timer = setTimeout(() => {
      setShowTooltip(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed bottom-20 right-3 z-50 flex flex-col items-end gap-3 pointer-events-none sm:bottom-6 sm:right-6">
      {showTooltip && (
        <div className="relative mb-1 rounded-2xl bg-white px-4 py-3 shadow-2xl pointer-events-auto">
          <button
            onClick={() => setShowTooltip(false)}
            className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-[10px] text-gray-500 hover:bg-gray-200"
          >
            ✕
          </button>
          <p className="whitespace-nowrap text-[14px] font-medium text-gray-800">
            Need help? Chat with us! 👋
          </p>
          {/* Triangle arrow */}
          <div className="absolute -bottom-2 right-6 h-0 w-0 border-l-8 border-r-8 border-t-10 border-l-transparent border-r-transparent border-t-white" />
        </div>
      )}

      <Link
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="
          group relative flex h-14 w-14 items-center justify-center
          rounded-full bg-[#25D366]
          text-white
          shadow-[0_10px_28px_rgba(37,211,102,0.35)]
          transition-all duration-300
          hover:scale-110 hover:bg-[#20BD5A]
          sm:h-16 sm:w-16
          pointer-events-auto
        "
      >
        {/* Ping Animation */}
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-40"></span>

        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          fill="none"
          className="relative h-8 w-8 sm:h-9 sm:w-9 transition-transform duration-300 group-hover:rotate-12"
          aria-hidden="true"
        >
          <path
            d="M16.02 3.2C8.95 3.2 3.2 8.94 3.2 16c0 2.42.68 4.7 1.85 6.64L3.8 28.2l5.7-1.2A12.72 12.72 0 0 0 16.02 28.8C23.08 28.8 28.8 23.06 28.8 16S23.08 3.2 16.02 3.2Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20.05 18.72c-.22-.11-1.3-.64-1.5-.71-.2-.08-.35-.11-.49.11-.15.22-.57.71-.7.85-.13.15-.26.16-.48.05-.22-.11-.94-.34-1.78-1.1-.66-.59-1.1-1.31-1.23-1.54-.13-.22-.01-.34.1-.45.1-.1.22-.26.34-.39.11-.13.15-.22.22-.37.07-.15.04-.28-.02-.39-.06-.11-.49-1.18-.67-1.62-.18-.42-.36-.37-.49-.37h-.42c-.15 0-.39.06-.59.28-.2.22-.76.74-.76 1.8s.77 2.09.88 2.24c.11.15 1.54 2.35 3.73 3.29.52.22.94.36 1.25.46.52.17 1 .14 1.38.09.42-.06 1.3-.53 1.48-1.04.18-.51.18-.94.13-1.04-.06-.1-.2-.16-.42-.27Z"
            fill="currentColor"
          />
        </svg>
      </Link>
    </div>
  );
}
