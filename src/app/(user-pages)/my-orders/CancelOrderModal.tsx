"use client";
import { useState } from "react";
import Button
 from "@/components/ui/button/Button";
type CancelOrderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isSubmitting: boolean;
  orderNumber: string;
  receiverName: string;
  address: string;
  itemCount: number;
  totalAmount: string;
};

export default function CancelOrderModal({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  orderNumber,
  receiverName,
  address,
  itemCount,
  totalAmount,
}: CancelOrderModalProps) {
  const [reason, setReason] = useState("");

  if (!isOpen) return null;

  const handleClose = () => {
    setReason("");
    onClose();
  };

  const rows = [
    { label: "Order ID", value: `#${orderNumber}` },
    { label: "Receiver", value: receiverName },
    { label: "Address", value: address },
    { label: "Items", value: String(itemCount) },
    { label: "Total Payment:", value: totalAmount },
  ];

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/40 px-4 overflow-y-auto py-6">
      <div className="w-full max-w-[600px] relative bg-[#F6F2E8] p-5 my-auto">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 flex h-6 w-6 items-center justify-center  bg-[#2525251F] hover:bg-[#f0ece0] transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M1 1L11 11M11 1L1 11" stroke="#252525" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Heading */}
        <h2 className="tobia-medium text-center text-[24px] leading-7 text-[#252525]">
          Cancel this order?
        </h2>
        <p className="mt-3 text-center text-[16px] leading-5text-[#25252580] max-w-[360px] mx-auto">
          Are you sure you want to cancel your order? This action cannot be undone.
        </p>

        {/* Order details table */}
        <div className="mt-8 border border-[#25252526]">
          {rows.map((row, index) => (
            <div
              key={row.label}
              className={`flex items-start justify-between px-5 py-4 text-[14px] leading-5 ${
                index !== rows.length - 1 ? "border-b border-[#25252514]" : ""
              }`}
            >
              <span className="text-[#25252580]">{row.label}</span>
              <span className="text-right text-[#252525] max-w-[60%]">{row.value}</span>
            </div>
          ))}
        </div>

        {/* Reason textarea */}
        <div className="mt-6">
          <p className="text-[14px] leading-5 text-[#252525]">Reason for cancellation</p>
          <textarea
            className="mt-2 w-full border border-[#25252526] bg-transparent px-4 py-3 text-[13px] text-[#252525] placeholder-[#25252566] outline-none resize-none"
            rows={4}
            maxLength={150}
            placeholder="Briefly explain the reason for cancellation...."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <p className="text-right text-[13px] text-[#25252566]">{reason.length}/150</p>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex gap-3">
          <Button
          variant="outline"
            onClick={handleClose}
            className="flex-1  transition-colors hover:bg-[#E8E2D7]"
          >
            Go Back
          </Button>
          <Button
          variant="primary"
            onClick={() => onConfirm(reason)}
            disabled={isSubmitting}
            className="flex-1 transition-opacity hover:opacity-80 disabled:opacity-50"
          >
            {isSubmitting ? "Cancelling..." : "Cancel Order"}
          </Button>
        </div>
      </div>
    </div>
  );
}