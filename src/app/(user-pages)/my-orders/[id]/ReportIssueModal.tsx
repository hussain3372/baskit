"use client";

import { useState } from "react";
import { OrderApi } from "@/api/order";
import Image from "next/image";
const orderApi = new OrderApi();

const ISSUE_TYPES = [
  "Wrong item received",
  "Item damaged",
  "Item missing",
  "Late delivery",
  "Payment issue",
  "Other",
];

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
}

export default function ReportIssueModal({ isOpen, onClose, orderId }: ReportIssueModalProps) {
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!issueType) {
      setError("Please select an issue type.");
      return;
    }
    if (!description.trim()) {
      setError("Please describe the issue.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await orderApi.reportIssue({ order_id: orderId, title: issueType, reason: description.trim() });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIssueType("");
    setDescription("");
    setError(null);
    setSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-[600px] relative bg-[#F6F2E8] p-5">
        <button onClick={handleClose}>

        <Image src="/images/cross.svg" alt="cross" width={24} height={24} className="absolute top-5 right-5" />
        </button>
        {success ? (
          <div className="text-center">
            <h2 className="text-[24px] leading-7 text-[#252525]">Report submitted</h2>
            <p className="mt-3 text-[14px] text-[#25252580]">
              Our team will review your issue and get back to you as soon as possible.
            </p>
            <button
              onClick={handleClose}
              className="mt-8 w-full bg-[#252525] py-3 text-[14px] text-[#FFFEF2] transition-opacity hover:opacity-80"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-center text-[24px] leading-7 text-[#252525]">Report an issue</h2>
            <p className="mt-2 text-center text-[16px] font-light max-w-[360px] mx-auto leading-5 text-[#25252580]">
              Let us know what went wrong with your order, and our team will assist you as soon as possible.
            </p>

            <div className="mt-10">
              <p className="text-[14px] leading-5 text-[#252525]">Issue type</p>
              <div className="relative mt-2">
                <select
                  className="w-full appearance-none border border-[#25252526] bg-transparent px-3 py-3 text-[13px] text-[#252525] outline-none"
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                >
                  <option value="" disabled>Select type</option>
                  {ISSUE_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                  width="12"
                  height="8"
                  viewBox="0 0 12 8"
                  fill="none"
                >
                  <path d="M1 1L6 6L11 1" stroke="#252525" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <div className="mt-3">
              <p className="text-[14px] leading-5 text-[#252525]">Describe issue</p>
              <textarea
                className="mt-2 w-full border border-[#25252526] bg-transparent px-3 py-3 text-[13px] text-[#252525] placeholder-[#25252566] outline-none resize-none"
                rows={4}
                maxLength={150}
                placeholder="Please provide details about the issue...."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <p className="text-right text-[14px] leading-5 font-normal text-[#25252566]">{description.length}/150</p>
            </div>

            {error && <p className="mt-2 text-[13px] text-[#B91C1C]">{error}</p>}

            <div className="mt-10 flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 border border-[#6F695F] py-3 text-[14px] text-[#3A342C] transition-colors hover:bg-[#E8E2D7]"
              >
                Go back
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-[#252525] py-3 text-[14px] text-[#FFFEF2] transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit issue"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}