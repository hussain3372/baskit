'use client'

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Button from "@/components/ui/button/Button";
import Image from "next/image";

interface QuoteSuccessModalProps {
    onClose: () => void;
}

const QuoteSuccessModal = ({ onClose }: QuoteSuccessModalProps) => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return createPortal(
        <div
            className="fixed inset-0 bg-black/50 flex justify-center items-center p-4"
            style={{ zIndex: 9999 }}
        >
            <div
                className="relative w-full max-w-[600px] p-8 overflow-y-auto max-h-[90vh] bg-gray-50 z-99999"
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

                {/* Check icon */}
                <div
                    className="w-full flex items-center justify-center mx-auto mb-10"
                >
                    <Image src="/images/success-modal.png" width={584} height={220} alt="successmodal" />
                </div>

                <h3
                    className="mb-3 text-[#252525] text-[24px] leading-7 tobia-medium flex items-center justify-center"
                >
                    Your bouquet request has been received!
                </h3>
                <p className="text-[16px] text-[#252525] mb-10 leading-5 max-w-[394px] mx-auto text-center">
                    Our florist will review your request and send a quote within 1-2
                    hours. Please hang tight!
                </p>

                <div className="flex gap-3">
                    <Link href="/" className="w-full">
                        <Button
                            variant="outline"
                            className="w-full text-[18px]"
                        >
                            Continue Shopping
                        </Button>
                    </Link>
                    {/* <Button
                        variant="primary"
                        className="w-full text-[18px]"
                        onClick={onClose}
                    >
                        Track Request
                    </Button> */}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default QuoteSuccessModal;