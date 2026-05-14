'use client'

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/button/Button";
import { customizationApi } from "@/api/customization";
import QuoteSuccessModal from "./Quotesuccessmodal";
import TimeSlotDropdown from "../shipping/TimeSlotDropdown";

const TIME_SLOTS = [
    '09 AM - 10 AM',
    '10 AM - 11 AM',
    '11 AM - 12 PM',
    '12 PM - 01 PM',
    '01 PM - 02 PM',
    '02 PM - 03 PM',
    '03 PM - 04 PM',
    '04 PM - 05 PM',
    '05 PM - 06 PM',
    '06 PM - 07 PM',
];

interface FormData {
    name: string;
    email: string;
    phone: string;
    address: string;
    deliveryType: "instant" | "scheduled";
    deliveryDate: string;
    deliveryTime: string;
    notes: string;
}

interface FormErrors {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    deliveryDate?: string;
    deliveryTime?: string;
    images?: string;
    api?: string;
}
const parseSlotEndHour = (slot: string): number => {
    const endPart = slot.split(' - ')[1];
    const [hourStr, period] = endPart.split(' ');
    let hour = parseInt(hourStr, 10);
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    return hour;
};

const isSlotPassed = (slot: string, selectedDate?: string): boolean => {
    if (!selectedDate) return false;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const selected = new Date(selectedDate); // "2026-05-12" string works directly
    selected.setHours(0, 0, 0, 0);
    if (selected.getTime() !== today.getTime()) return false;
    return now.getHours() >= parseSlotEndHour(slot);
};
const CustomBouquetModal = ({ onClose }: { onClose: () => void }) => {
    const [images, setImages] = useState<File[]>([]);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [mounted, setMounted] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const [form, setForm] = useState<FormData>({
        name: "",
        email: "",
        phone: "",
        address: "",
        deliveryType: "instant",
        deliveryDate: "",
        deliveryTime: "",
        notes: "",
    });

    const handleFormChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        // Clear the error for this field on change
        setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // if (e.target.files) {
        //     setImages((prev) => [...prev, ...Array.from(e.target.files!)]);
        //     setErrors((prev) => ({ ...prev, images: undefined }));
        // }
        if (e.target.files) {
            const incoming = Array.from(e.target.files!);
            const valid = incoming.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
            if (images.length + valid.length > 5) {
                setErrors((prev) => ({ ...prev, images: 'Maximum 5 images allowed.' }));
                return;
            }
            if (incoming.length !== valid.length) {  // ← ADD THIS
                setErrors((prev) => ({ ...prev, images: 'Some files exceeded 5MB and were skipped.' }));
            }

            setImages((prev) => [...prev, ...valid]);
            setErrors((prev) => ({ ...prev, images: incoming.length !== valid.length ? 'Some files exceeded 5MB and were skipped.' : undefined }));
            e.target.value = '';
        }
    };

    const removeImage = (index: number) => {
        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => setIsDragging(false);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        // const files = Array.from(e.dataTransfer.files).filter((f) =>
        //     f.type.startsWith("image/")
        // );
        // if (files.length) {
        //     setImages((prev) => [...prev, ...files]);
        //     setErrors((prev) => ({ ...prev, images: undefined }));
        // }
        const files = Array.from(e.dataTransfer.files).filter(f =>
            f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024
        );
        if (images.length + files.length > 5) {
            setErrors((prev) => ({ ...prev, images: 'Maximum 5 images allowed.' }));
            return;
        }
        const allDropped = Array.from(e.dataTransfer.files);  // ← ADD THIS
        if (allDropped.length !== files.length) {              // ← ADD THIS
            setErrors((prev) => ({ ...prev, images: 'Some files exceeded 5MB and were skipped.' }));
        }
        if (files.length) {
            setImages((prev) => [...prev, ...files]);
            setErrors((prev) => ({ ...prev, images: undefined }));
        }
    };

    // Basic client-side validation
    const validate = (): boolean => {
        const newErrors: FormErrors = {};

        if (!form.name.trim()) newErrors.name = "Full name is required.";
        if (!form.email.trim()) {
            newErrors.email = "Email address is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            newErrors.email = "Please enter a valid email.";
        }
        if (!form.phone.trim()) newErrors.phone = "Phone number is required.";
        if (!form.address.trim()) newErrors.address = "Delivery address is required.";
        if (form.deliveryType === "scheduled" && !form.deliveryDate) newErrors.deliveryDate = "Please select a delivery date.";
        if (form.deliveryType === "scheduled" && !form.deliveryTime) {
            newErrors.deliveryTime = "Please select a time slot.";
        }
        if (images.length === 0) newErrors.images = "Please upload at least one image.";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleGetQuote = async () => {
        if (!validate()) return;

        setIsLoading(true);
        setErrors({});

        try {
            await customizationApi.bouquetQoute({
                delivery_type: form.deliveryType,
                delivery_date: form.deliveryDate,
                delivery_time: form.deliveryType === "scheduled" ? form.deliveryTime : "",
                recipient_name: form.name,
                recipient_phone: form.phone,
                recipient_email: form.email,
                recipient_address: form.address,
                personal_message: form.notes,
                images,
            });

            setShowSuccess(true);
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.";
            setErrors({ api: message });
        } finally {
            setIsLoading(false);
        }
    };

    if (!mounted) return null;

    const handleDeliveryTypeChange = (type: "instant" | "scheduled") => {
        setForm((prev) => ({
            ...prev,
            deliveryType: type,
            deliveryDate: type === "scheduled" ? prev.deliveryDate : "",
            deliveryTime: type === "scheduled" ? prev.deliveryTime : "",
        }));
        setErrors((prev) => ({ ...prev, deliveryDate: undefined, deliveryTime: undefined }));
    };

    return (
        <>
            {createPortal(
                <div
                    className={`fixed inset-0 bg-black/50 flex justify-center items-center p-4 ${showSuccess ? "invisible" : "visible"}`}
                    style={{ zIndex: 9999 }}
                >
                    <div
                        className="relative w-full max-w-[800px] p-8 overflow-y-auto max-h-[90vh] bg-gray-50 z-99999"
                    >
                        {/* Close button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4"
                            style={{ borderColor: "#d0cdc5" }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <rect width="24" height="24" fill="#252525" fill-opacity="0.16" />
                                <path d="M18 6L6 18" stroke="#252525" stroke-linecap="round" stroke-linejoin="round" />
                                <path d="M6 6L18 18" stroke="#252525" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                        </button>

                        {/* Header */}
                        <h2
                            className="text-center mb-3.5 text-[#252525] text-[28px] sm:text-[32px] tobia-medium leading-8"
                        >
                            Recreate a bouquet you love!
                        </h2>
                        <p className="text-center text-[16px] leading-5 text-[#252525] mb-10">
                            Upload a photo and our florists will craft a similar design for you
                        </p>

                        {/* Upload zone */}
                        <label className="block text-[18px] leading-6 font-normal text-[#252525] mb-3">
                            Upload your image
                        </label>
                        <div
                            className={`border border-dashed p-5 bg-white text-center cursor-pointer mb-1 transition-colors ${isDragging ? "border-[#e07060] bg-[#fdf0ee]" : "border-[#D35565]"}`}
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            <div
                                className="flex items-center justify-center mx-auto mb-5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none">
                                    <path d="M27.5 12.5C27.275 12.5 27.075 12.5 26.85 12.525C26.0822 10.326 24.6494 8.42023 22.7502 7.07192C20.8509 5.72361 18.5792 4.99952 16.25 5C10.05 5 5 10.05 5 16.25C5 17.05 5.1 17.85 5.3 18.7C2.05 20.425 0 23.75 0 27.5C0 33.025 4.475 37.5 10 37.5H20V24.7L16.1 28.6C15.5 29.2 14.5 29.2 13.9 28.6C13.3 28 13.3 27 13.9 26.4L19.25 21.025C20.35 19.925 22.125 19.925 23.225 21.025L28.6 26.4C29.2 27 29.2 28 28.6 28.6C28.3 28.9 27.9 29.05 27.5 29.05C27.1 29.05 26.7 28.9 26.4 28.6L22.5 24.7V37.5H27.5C34.4 37.5 40 31.9 40 25C40 18.1 34.4 12.5 27.5 12.5Z" fill="#D35565" />
                                </svg>
                            </div>
                            <p className="text-[16px] leading-5 tobia-normal text-[#252525]">
                                <span className="font-medium">Drag and drop image here</span>
                                &nbsp; or &nbsp;
                                <span className="text-[#D35565] underline">Browse files</span>
                            </p>
                            <p className="text-[12px] leading-4 text-[#14141499] mt-2 max-w-[322px] text-center mx-auto">
                                You can upload a photo or paste a link from Instagram or Pinterest.
                            </p>
                        </div>
                        {errors.images && (
                            <p className="text-xs text-red-500 mb-3">{errors.images}</p>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />

                        {/* Image previews */}
                        {images.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4 mt-3">
                                {images.map((image, index) => (
                                    <div key={index} className="relative">
                                        <img
                                            src={URL.createObjectURL(image)}
                                            alt="preview"
                                            className="w-20 h-20 object-cover rounded-lg"
                                        />
                                        <button
                                            onClick={() => removeImage(index)}
                                            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Name */}
                        <div className="mb-5 mt-5">
                            <label className="block text-[18px] leading-6 font-normal text-[#252525] mb-3">
                                Full name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleFormChange}
                                placeholder="e.g. Aisha Khan"
                                className={`w-full border p-3 text-[14px] leading-5 tracking-[0.28px] outline-none focus:border-[#e07060] transition ${errors.name ? "border-[#ef4444]" : "border-[#d0cdc5]"} bg-white`}
                            />
                            {errors.name && (
                                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                            )}
                        </div>

                        {/* Email + Phone */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div>
                                <label className="block text-[18px] leading-6 font-normal text-[#252525] mb-3">
                                    Email address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleFormChange}
                                    placeholder="you@email.com"
                                    className={`w-full border p-3 text-[14px] leading-5 tracking-[0.28px] outline-none focus:border-[#e07060] transition ${errors.email ? "border-[#ef4444]" : "border-[#d0cdc5]"} bg-white`}
                                />
                                {errors.email && (
                                    <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-[18px] leading-6 font-normal text-[#252525] mb-3">
                                    Phone number
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleFormChange}
                                    placeholder="+92 300 0000000"
                                    className={`w-full border p-3 text-[14px] leading-5 tracking-[0.28px] outline-none focus:border-[#e07060] transition ${errors.phone ? "border-[#ef4444]" : "border-[#d0cdc5]"} bg-white`}
                                />
                                {errors.phone && (
                                    <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
                                )}
                            </div>
                        </div>

                        {/* Address */}
                        <div className="mb-4">
                            <label className="block text-[18px] leading-6 font-normal text-[#252525] mb-3">
                                Delivery address
                            </label>
                            <input
                                type="text"
                                name="address"
                                value={form.address}
                                onChange={handleFormChange}
                                placeholder="Street, city, area..."
                                className={`w-full border p-3 text-[14px] leading-5 tracking-[0.28px] outline-none focus:border-[#e07060] transition ${errors.address ? "border-[#ef4444]" : "border-[#d0cdc5]"} bg-white`}
                            />
                            {errors.address && (
                                <p className="text-xs text-red-500 mt-1">{errors.address}</p>
                            )}
                        </div>

                        {/* Delivery type */}
                        <label className="block text-xs font-medium text-gray-800 mb-2">
                            Delivery
                        </label>
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            {(["instant", "scheduled"] as const).map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => handleDeliveryTypeChange(type)}
                                    className={`w-full flex items-center justify-between border p-3 text-[14px] leading-5 tracking-[0.28px] outline-none focus:border-[#e07060] transition ${errors.name ? "border-[#ef4444]" : "border-[#d0cdc5]"} bg-white`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                                            style={{
                                                borderColor:
                                                    form.deliveryType === type ? "#e07060" : "#ccc",
                                            }}
                                        >
                                            {form.deliveryType === type && (
                                                <div
                                                    className="w-2 h-2 rounded-full"
                                                    style={{ background: "#e07060" }}
                                                />
                                            )}
                                        </div>
                                        <span className="text-xs text-gray-700 flex-1">
                                            {type === "instant"
                                                ? "Instant delivery (2–4 hours)"
                                                : "Schedule delivery"}
                                        </span>
                                    </div>
                                    <span
                                        className="text-base"
                                        style={{
                                            color: form.deliveryType === type ? "#e07060" : "#aaa",
                                        }}
                                    >
                                        {/* {type === "instant" ? "🚚" : "🕐"} */}
                                        {type === "instant" ? (
                                            <img src="/images/icons/van.svg" alt="delivery" width={24} height={24} />
                                        ) : (
                                            "🕐"
                                        )}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Date + Time */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            {form.deliveryType === "scheduled" && (
                                <>
                                    <div>
                                        <label className="block text-[18px] leading-6 font-normal text-[#252525] mb-2">
                                            Delivery date
                                        </label>
                                        <input
                                            type="date"
                                            name="deliveryDate"
                                            value={form.deliveryDate}
                                            min={new Date().toISOString().split('T')[0]}
                                            onClick={(e) => {
                                                const input = e.currentTarget;
                                                if (typeof input.showPicker === "function") {
                                                    input.showPicker();
                                                }
                                            }}
                                            onChange={(e) => {
                                                const today = new Date().toISOString().split('T')[0]
                                                if (e.target.value < today) return
                                                handleFormChange(e)
                                            }}
                                            className={`w-full border p-3 text-[14px] leading-5 tracking-[0.28px] outline-none focus:border-[#e07060] transition ${errors.name ? "border-[#ef4444]" : "border-[#d0cdc5]"} bg-white`}
                                        />
                                        {errors.deliveryDate && (
                                            <p className="text-xs text-red-500 mt-1">{errors.deliveryDate}</p>
                                        )}
                                    </div>

                                    <div className="relative">
                                        <TimeSlotDropdown
                                            value={form.deliveryTime}
                                            onChange={(value) => {
                                                setForm((prev) => ({ ...prev, deliveryTime: value }))
                                                setErrors((prev) => ({ ...prev, deliveryTime: undefined }))
                                            }}
                                            error={errors.deliveryTime}
                                            selectedDate={form.deliveryDate ? new Date(form.deliveryDate) : null}
                                            floating
                                            className="w-full bg-white text-[14px]"
                                            labelClassName="text-[18px] leading-6 font-normal text-[#252525] mb-2"
                                        />
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Notes */}
                        <div className="mb-5">
                            <label className="block text-[18px] leading-6 font-normal text-[#252525] mb-3">
                                Anything you'd like to change? (optional)
                            </label>
                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleFormChange}
                                rows={3}
                                placeholder={`e.g. "Use more white flowers", "Make it look more premium", "Avoid roses"`}
                                className={`w-full border p-3 text-[14px] leading-5 tracking-[0.28px] outline-none focus:border-[#e07060] transition ${errors.name ? "border-[#ef4444]" : "border-[#d0cdc5]"} bg-white`}
                            />
                        </div>

                        {/* API error */}
                        {errors.api && (
                            <div
                                className="mb-4 px-4 py-3 rounded-lg text-sm text-red-700"
                                style={{ background: "#fef2f2", border: "0.5px solid #fca5a5" }}
                            >
                                {errors.api}
                            </div>
                        )}

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="outline"
                                className="w-full text-[18px]"
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="w-full text-[18px]"
                                onClick={handleGetQuote}
                                disabled={isLoading}
                            >
                                {isLoading && (
                                    <svg
                                        className="animate-spin"
                                        width="16"
                                        height="16"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="white"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="white"
                                            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                        />
                                    </svg>
                                )}
                                {isLoading ? "Submitting..." : "Get my Quote"}
                            </Button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Success modal rendered as a separate portal on top */}
            {showSuccess && <QuoteSuccessModal onClose={onClose} />}
        </>
    );
};

export default CustomBouquetModal;