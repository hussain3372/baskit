"use client";

import React from "react";
import { MapPin, X } from "lucide-react";
import type { AddressFormState } from "./types";

type AddressModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  form: AddressFormState;
  setForm: React.Dispatch<React.SetStateAction<AddressFormState>>;
  onUseCurrentLocation: () => void;
  isGettingLocation: boolean;
  onSave: () => void;
  isSaving: boolean;
};

const inputClassName =
  "h-full flex-1 bg-transparent text-[15px] text-[#4A443C] outline-none placeholder:text-[#958E82]";

const fieldWrapperClassName =
  "flex h-[48px] items-center border border-[#D0C9BB] bg-transparent px-3 sm:h-[50px] sm:px-4";

const AddressModal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  form,
  setForm,
  onUseCurrentLocation,
  isGettingLocation,
  onSave,
  isSaving,
}: AddressModalProps) => {
  const isDisabled =
    isSaving ||
    !form.city.trim() ||
    !form.state.trim() ||
    !form.country.trim() ||
    !form.address_line_1.trim();

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-70 transition-all duration-200 ${
        isOpen
          ? "pointer-events-auto bg-black/35 opacity-100"
          : "pointer-events-none bg-black/0 opacity-0"
      }`}
      onClick={handleOverlayClick}
    >
      <div className="flex min-h-screen items-center justify-center p-4  overflow-y-auto">
        <div
          className={`w-full max-w-[565px] border border-[#CFC8BA] bg-[#F4F1E8] shadow-[0_10px_40px_rgba(0,0,0,0.18)] transition-all duration-200 max-h-[90vh] overflow-y-auto ${
            isOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-[0.98] opacity-0"
          }`}
        >
          <div className="relative px-4 pb-5 pt-4 sm:px-6 sm:pb-7 sm:pt-5">
            <button
              onClick={onClose}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-[#ECE7DC]"
            >
              <X className="h-4 w-4 text-[#6F675D]" />
            </button>

            <div className="text-center">
              <h3 className="font-serif text-[24px] leading-[32px] text-[#3A342D] sm:text-[28px]">
                {title}
              </h3>
              <p className="mt-2 text-[14px] leading-[22px] text-[#6E675D] sm:text-[16px]">
                {subtitle}
              </p>
            </div>

            <div className="mt-8 space-y-2">
              <div className={fieldWrapperClassName}>
                <input
                  value={form.city}
                  onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                  placeholder="City"
                  className={inputClassName}
                />
                <MapPin className="h-[18px] w-[18px] text-[#8A8378]" strokeWidth={1.7} />
              </div>

              <div className={fieldWrapperClassName}>
                <input
                  value={form.state}
                  onChange={(e) => setForm((prev) => ({ ...prev, state: e.target.value }))}
                  placeholder="State"
                  className={inputClassName}
                />
                <MapPin className="h-[18px] w-[18px] text-[#8A8378]" strokeWidth={1.7} />
              </div>

              <div className={fieldWrapperClassName}>
                <input
                  value={form.postal_code}
                  onChange={(e) => setForm((prev) => ({ ...prev, postal_code: e.target.value }))}
                  placeholder="Postal code"
                  className={inputClassName}
                />
                <MapPin className="h-[18px] w-[18px] text-[#8A8378]" strokeWidth={1.7} />
              </div>

              <div className={fieldWrapperClassName}>
                <input
                  value={form.country}
                  onChange={(e) => setForm((prev) => ({ ...prev, country: e.target.value }))}
                  placeholder="Country"
                  className={inputClassName}
                />
                <MapPin className="h-[18px] w-[18px] text-[#8A8378]" strokeWidth={1.7} />
              </div>

              <div className={fieldWrapperClassName}>
                <input
                  value={form.address_line_1}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address_line_1: e.target.value }))
                  }
                  placeholder="Address line 1"
                  className={inputClassName}
                />
                <MapPin className="h-[18px] w-[18px] text-[#8A8378]" strokeWidth={1.7} />
              </div>

              <div className={fieldWrapperClassName}>
                <input
                  value={form.address_line_2}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address_line_2: e.target.value }))
                  }
                  placeholder="Address line 2"
                  className={inputClassName}
                />
                <MapPin className="h-[18px] w-[18px] text-[#8A8378]" strokeWidth={1.7} />
              </div>

              <button
                onClick={onUseCurrentLocation}
                className="mx-auto mt-8 block text-center text-[16px] leading-[22px] text-[#E05E73] transition hover:opacity-80"
              >
                {isGettingLocation ? "Getting current location..." : "Use my current location"}
              </button>

              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  onClick={onClose}
                  className="flex h-[48px] items-center justify-center border border-[#5E574D] bg-transparent text-[17px] text-[#3D382F] transition hover:bg-[#ECE7DC] sm:h-[50px]"
                >
                  Go back
                </button>

                <button
                  onClick={onSave}
                  disabled={isDisabled}
                  className="flex h-[48px] items-center justify-center border border-[#B5B0A5] bg-black text-[17px] text-white transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-90 sm:h-[50px]"
                >
                  {isSaving ? "Saving..." : "Confirm location"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;