"use client";

import { useState } from "react";
import { OrderApi } from "@/api/order";
import type { ReviewsData } from "@/api/order/types";
import Image from "next/image";
const orderApi = new OrderApi();

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  orderId: string;
  productName: string;
}

export default function ReviewModal({ isOpen, onClose, productId, orderId, productName }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (rating === 0) {
      setError("Please select a rating.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const payload: ReviewsData = {
        rating,
        comment: comment.trim() || undefined,
        order_id: orderId,
      };
      await orderApi.postreviews(productId, payload);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setRating(0);
    setHovered(0);
    setComment("");
    setError(null);
    setSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-[600px] relative bg-[#F6F2E8] p-10">
        <button onClick={handleClose} className="absolute top-5 right-5">
          <Image src="/images/cross.svg" alt="cross" width={24} height={24} />
        </button>
        {success ? (
          <div className="text-center">
            <h2 className="text-[24px] leading-7 text-[#252525]">Thank you!</h2>
            <p className="mt-3 text-[14px] text-[#25252580]">Your review has been submitted successfully.</p>
            <button
              onClick={handleClose}
              className="mt-8 w-full bg-[#252525] py-3 text-[14px] text-[#FFFEF2] transition-opacity hover:opacity-80"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-center text-[24px] leading-7 tobia-medium text-[#252525]">Share your experience</h2>
            <p className="mt-3 text-center text-[16px] font-light max-w-[360px] mx-auto leading-5 text-[#25252580]">
              Tell us how your order was. Your feedback helps us improve and serve you better.
            </p>
            {/* {productName && (
              <p className="mt-2 text-center text-[13px] text-[#252525B8]">
                Reviewing: <span className="text-[#252525]">{productName}</span>
              </p>
            )} */}

            <div className="mt-6">
              <p className="text-[14px] leading-5 text-[#252525]">Ratings</p>
              <div className="mt-3 flex items-center gap-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                  >
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill={(hovered || rating) >= star ? "#252525" : "none"}
                      stroke="#252525"
                      strokeWidth="1.5"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.77 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <p className="text-[14px] leading-5 text-[#252525]">Review</p>
              <textarea
                className="mt-2 w-full border border-[#25252526] bg-transparent px-3 py-3 text-[13px] text-[#252525] placeholder-[#25252566] outline-none resize-none"
                rows={4}
                maxLength={150}
                placeholder="Please add your review here..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <p className="text-right text-[12px] text-[#25252566]">{comment.length}/150</p>
            </div>

            {error && <p className="mt-2 text-[13px] text-[#B91C1C]">{error}</p>}

            <div className="mt-6 flex gap-3">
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
                {isSubmitting ? "Submitting..." : "Submit review"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}