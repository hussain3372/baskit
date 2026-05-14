"use client";

import React from "react";
import { TriangleAlert, X } from "lucide-react";

type DeleteConfirmationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
  title?: string;
  description?: string;
};

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  isDeleting = false,
  title = "Delete item",
  description = "Are you sure you want to delete this item?",
}: DeleteConfirmationModalProps) => {
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !isDeleting) {
      onClose();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[60] transition-all duration-200 ${
        isOpen
          ? "pointer-events-auto bg-black/35 opacity-100"
          : "pointer-events-none bg-black/0 opacity-0"
      }`}
      onClick={handleOverlayClick}
    >
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className={`w-full max-w-[460px] border border-[#CFC8BA] bg-[#F4F1E8] shadow-[0_10px_40px_rgba(0,0,0,0.18)] transition-all duration-200 ${
            isOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-[0.98] opacity-0"
          }`}
        >
          <div className="relative px-5 pb-6 pt-5 sm:px-6">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="absolute right-4 top-4 flex h-8 w-8 bg-[#2525251F] items-center justify-center  transition hover:bg-[#ECE7DC] disabled:opacity-50"
            >
              <X className="h-4 w-4 text-[#6F675D]" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#DDD8CC] bg-[#ECE7DC]">
                <TriangleAlert className="h-6 w-6 text-[#8A4B41]" strokeWidth={1.8} />
              </div>

              <h3 className="font-serif tobia-medium text-[24px] leading-[32px] text-[#3A342D]">
                {title}
              </h3>

              <p className="mt-2 max-w-[340px] text-[16px] leading-[20px] text-[#252525CC]">
                {description}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                onClick={onClose}
                disabled={isDeleting}
                className="flex h-[48px] items-center justify-center border border-[#5E574D] bg-transparent text-[17px] text-[#3D382F] transition hover:bg-[#ECE7DC] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={onConfirm}
                disabled={isDeleting}
                className="flex h-[48px] items-center justify-center bg-[#E82F46] border border-[#B5B0A5]  text-[17px] text-white transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-90"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;