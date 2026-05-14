"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import Badge from "@/components/ui/badge/Badge";
import { customBouquetApi, CustomBouquetOrder, CustomBouquetStatus } from "@/api/customBouquet";
import { customBouquetStatusColors, customBouquetStatusDisplayNames } from "../data";

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeStatus(value: string): CustomBouquetStatus {
  const status = value.toLowerCase() as CustomBouquetStatus;
  return ["pending", "approved", "rejected", "canceled", "processing", "out_for_delivery", "delivered", "failed"].includes(status) ? status : "pending";
}

function normalizeImages(images: CustomBouquetOrder["image_urls"] | undefined) {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try {
    const parsed = JSON.parse(images);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CustomBouquetOrderDetailPage() {
  const { id } = useParams() as { id: string };
  const [order, setOrder] = useState<CustomBouquetOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [failureReason, setFailureReason] = useState("");
  const [showFailureModal, setShowFailureModal] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await customBouquetApi.getCustomBouquet(id);
      if (response.success) {
        setOrder(response.data);
      } else {
        setOrder(null);
        setError("Failed to fetch bouquet order");
      }
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "Failed to fetch bouquet order");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const status = useMemo(() => normalizeStatus(order?.status || "pending"), [order?.status]);
  const images = useMemo(() => normalizeImages(order?.image_urls), [order?.image_urls]);

  const refresh = async () => {
    await fetchOrder();
  };

  const handleAction = async (nextAction: "approve" | "reject") => {
    try {
      setActionLoading(true);
      if (nextAction === "approve") {
        await customBouquetApi.approveCustomBouquet(id);
      } else {
        await customBouquetApi.rejectCustomBouquet(id);
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${nextAction} bouquet order`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (nextStatus: CustomBouquetStatus, reason?: string) => {
    try {
      setStatusLoading(true);
      if (nextStatus === "failed") {
        if (!reason) {
          setError("Reason is required for failed status");
          setStatusLoading(false);
          return;
        }
        await customBouquetApi.updateCustomBouquetStatus(id, nextStatus, reason);
      } else {
        await customBouquetApi.updateCustomBouquetStatus(id, nextStatus);
      }
      setShowFailureModal(false);
      setFailureReason("");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update bouquet status");
    } finally {
      setStatusLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading custom bouquet order...</div>;
  }

  if (!order) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Custom bouquet order not found</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">{error || `No bouquet order exists with ID "${id}".`}</p>
        <Link href="/admin/custom-bouquet-orders" className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          Back to Custom Bouquets
        </Link>
      </div>
    );
  }

  return (
    <div>
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/admin/custom-bouquet-orders" className="hover:text-gray-700 dark:hover:text-gray-200">
          Custom Bouquet Orders
        </Link>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="font-medium text-gray-800 dark:text-white/90">{order.request_id}</span>
      </nav>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-900/10">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{order.request_id}</h1>
            <Badge size="sm" color={customBouquetStatusColors[status]}>
              {customBouquetStatusDisplayNames[status]}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{formatDate(order.created_at)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === "pending" && (
            <>
              <button
                onClick={() => handleAction("reject")}
                disabled={actionLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-60 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
              >
                Reject
              </button>
              <button
                onClick={() => handleAction("approve")}
                disabled={actionLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-600 hover:bg-green-100 disabled:opacity-60 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400"
              >
                Approve
              </button>
            </>
          )}

          {status === "approved" && (
            <button
              onClick={() => handleStatusChange("processing")}
              disabled={statusLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 disabled:opacity-60 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400"
            >
              Start Processing
            </button>
          )}

          {status === "processing" && (
            <button
              onClick={() => handleStatusChange("out_for_delivery")}
              disabled={statusLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-medium text-purple-600 hover:bg-purple-100 disabled:opacity-60 dark:border-purple-500/20 dark:bg-purple-500/10 dark:text-purple-400"
            >
              Mark Out for Delivery
            </button>
          )}

          {status === "out_for_delivery" && (
            <>
              <button
                onClick={() => handleStatusChange("delivered")}
                disabled={statusLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-600 hover:bg-green-100 disabled:opacity-60 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400"
              >
                Mark Delivered
              </button>
              <button
                onClick={() => setShowFailureModal(true)}
                disabled={statusLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-60 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
              >
                Mark Failed
              </button>
            </>
          )}

          {["delivered", "failed", "rejected", "canceled"].includes(status) && (
            <div className="text-sm text-gray-500 dark:text-gray-400">
              ✓ Order in terminal state
            </div>
          )}

          {!["delivered", "failed", "rejected", "canceled"].includes(status) && (
            <button
              onClick={() => handleStatusChange("canceled")}
              disabled={statusLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300"
            >
              Mark Canceled
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
              <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Request Details</h2>
            </div>
            <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Customer</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{order.recipient_name || 'Guest'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Email</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{order.recipient_email || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Phone</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{order.recipient_phone || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Delivery Type</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{order.delivery_type || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Delivery Date</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(order.delivery_date)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Delivery Time</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{order.delivery_time || '—'}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs uppercase tracking-wide text-gray-400">Address</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{order.recipient_address || '—'}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs uppercase tracking-wide text-gray-400">Message</p>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{order.personal_message || '—'}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
              <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Uploaded Images</h2>
            </div>
            <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
              {images.length > 0 ? images.map((image, index) => (
                <a key={`${image.url}-${index}`} href={image.url || '#'} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-xl border border-gray-200 dark:border-white/10">
                  <div className="relative aspect-[4/3] bg-gray-100 dark:bg-white/5">
                    {image.url ? (
                      <Image
                        src={image.url}
                        alt={image.name || `Bouquet image ${index + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gray-400">No preview</div>
                    )}
                  </div>
                  <div className="px-3 py-2">
                    <p className="truncate text-xs font-medium text-gray-700 dark:text-gray-300">{image.name || 'Image'}</p>
                  </div>
                </a>
              )) : (
                <div className="text-sm text-gray-500 dark:text-gray-400">No images uploaded.</div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-4 rounded-2xl border border-gray-200 bg-white overflow-hidden dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="border-b border-gray-100 px-6 py-4 dark:border-white/[0.05]">
              <h2 className="text-base font-semibold text-gray-800 dark:text-white/90">Quick Info</h2>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Current Status</p>
                <Badge size="sm" color={customBouquetStatusColors[status]}>
                  {customBouquetStatusDisplayNames[status]}
                </Badge>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Created At</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(order.created_at)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">Updated At</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(order.updated_at)}</p>
              </div>
              <Link href="/admin/custom-bouquet-orders" className="inline-flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300">
                Back to List
              </Link>
            </div>
          </div>
        </div>
      </div>

      {showFailureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/[0.05] dark:bg-white/[0.05] max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Mark as Failed</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Please provide a reason for marking this order as failed.</p>
            <textarea
              value={failureReason}
              onChange={(e) => setFailureReason(e.target.value)}
              placeholder="Enter failure reason..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-gray-500 min-h-[100px] resize-none"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  setShowFailureModal(false);
                  setFailureReason("");
                }}
                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleStatusChange("failed", failureReason)}
                disabled={statusLoading || !failureReason.trim()}
                className="flex-1 rounded-xl bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-60"
              >
                {statusLoading ? "Marking..." : "Mark Failed"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
