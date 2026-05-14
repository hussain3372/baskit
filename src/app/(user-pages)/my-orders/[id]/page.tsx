"use client";
import React from "react";
import Image from "next/image";
import Button from "@/components/ui/button/Button";
import { OrderApi } from "@/api/order";
import { orderQueryKeys } from "@/api/order/queryKeys";
import CancelOrderModal from "../CancelOrderModal";
import type {
  GetUserOrderDetailResponse,
  TrackOrderStatusHistoryItem,
  TrackableOrderStatus,
  UserOrderDetailData,
  UserOrderDetailItem,
} from "@/api/order/types";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import ReviewModal from "./ReviewModal";
import ReportIssueModal from "./ReportIssueModal";

const orderApi = new OrderApi();

const terminalStatuses: TrackableOrderStatus[] = ["CANCELLED", "REJECTED", "FAILED"];

const statusLabels: Record<TrackableOrderStatus, string> = {
  PENDING: "Order pending",
  CONFIRMED: "Order confirmed",
  IN_PREPARATION: "Being processed",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  FAILED: "Failed",
};

const statusStyles: Record<TrackableOrderStatus, { dot: string; text: string; bg: string }> = {
  PENDING: { dot: "bg-[#8B5CF6]", text: "text-[#8B5CF6]", bg: "bg-[#8B5CF614]" },
  CONFIRMED: { dot: "bg-[#3B82F6]", text: "text-[#3B82F6]", bg: "bg-[#3B82F614]" },
  IN_PREPARATION: { dot: "bg-[#8B5CF6]", text: "text-[#8B5CF6]", bg: "bg-[#8B5CF614]" },
  OUT_FOR_DELIVERY: { dot: "bg-[#F59E0B]", text: "text-[#F59E0B]", bg: "bg-[#F59E0B14]" },
  DELIVERED: { dot: "bg-[#45B136]", text: "text-[#45B136]", bg: "bg-[#45B13614]" },
  CANCELLED: { dot: "bg-[#DC2626]", text: "text-[#DC2626]", bg: "bg-[#DC262614]" },
  REJECTED: { dot: "bg-[#DC2626]", text: "text-[#DC2626]", bg: "bg-[#DC262614]" },
  FAILED: { dot: "bg-[#DC2626]", text: "text-[#DC2626]", bg: "bg-[#DC262614]" },
}
const baseSteps: TrackableOrderStatus[] = ["CONFIRMED", "IN_PREPARATION", "OUT_FOR_DELIVERY", "DELIVERED"];

const formatDate = (value?: string) => {
  if (!value) return "";
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const getReasonFromHistory = (historyItem?: TrackOrderStatusHistoryItem) => {
  return historyItem?.reason || historyItem?.status_reason || historyItem?.message || "";
};

type RenderStep = {
  key: string;
  label: string;
  date: string;
  complete: boolean;
  isTerminal?: boolean;
  reason?: string;
};

const normalizeStatus = (value?: string): TrackableOrderStatus => {
  const upper = (value || "PENDING").toUpperCase() as TrackableOrderStatus;
  const allowed: TrackableOrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "IN_PREPARATION",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "REJECTED",
    "FAILED",
  ];
  return allowed.includes(upper) ? upper : "PENDING";
};

const buildRenderSteps = (data: UserOrderDetailData): RenderStep[] => {
  const history = Array.isArray(data.status_history) ? data.status_history : [];
  const normalizedHistory = history.filter((item) => item?.status) as TrackOrderStatusHistoryItem[];

  const byStatus = new Map<TrackableOrderStatus, TrackOrderStatusHistoryItem>();
  normalizedHistory.forEach((item) => {
    const normalized = normalizeStatus(item.status);
    if (!byStatus.has(normalized)) {
      byStatus.set(normalized, { ...item, status: normalized });
    }
  });

  const currentStatus = normalizeStatus(data.status);
  const includePending =
    currentStatus === "PENDING" ||
    byStatus.has("PENDING") ||
    normalizedHistory.some((item) => normalizeStatus(item.status) === "PENDING");

  const linearFlow = includePending ? (["PENDING", ...baseSteps] as TrackableOrderStatus[]) : baseSteps;

  const highestReachedLinearIndex = linearFlow.reduce((maxIndex, status, index) => {
    if (currentStatus === status || byStatus.has(status)) return index;
    return maxIndex;
  }, -1);

  const isTerminal = terminalStatuses.includes(currentStatus);

  if (!isTerminal) {
    const currentIndex = highestReachedLinearIndex;
    return linearFlow.map((status, index) => {
      const historyItem = byStatus.get(status);
      return {
        key: status,
        label: statusLabels[status],
        date: formatDate(historyItem?.status_date),
        complete: index <= currentIndex,
      };
    });
  }

  const completedSteps = linearFlow
    .map((status, index) => {
      const historyItem = byStatus.get(status);
      return {
        key: status,
        label: statusLabels[status],
        date: formatDate(historyItem?.status_date),
        complete: index <= highestReachedLinearIndex,
      };
    })
    .filter((step) => step.complete);

  const terminalHistory =
    byStatus.get(currentStatus) ||
    [...normalizedHistory].reverse().find((item) => normalizeStatus(item.status) === currentStatus);

  const terminalStep: RenderStep = {
    key: currentStatus,
    label: statusLabels[currentStatus],
    date: formatDate(terminalHistory?.status_date),
    complete: true,
    isTerminal: true,
    reason: getReasonFromHistory(terminalHistory),
  };

  return [...completedSteps, terminalStep];
};

const formatAddress = (data: UserOrderDetailData) => {
  const primaryAddress = Array.isArray(data.addresses) && data.addresses.length > 0 ? data.addresses[0] : undefined;
  const parts = [
    primaryAddress?.address_line_1,
    primaryAddress?.city,
    primaryAddress?.postal_code,
    primaryAddress?.country,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "-";
};

const resolveDetailData = (
  payload?: GetUserOrderDetailResponse["data"]
): UserOrderDetailData | undefined => {
  if (!payload) return undefined;
  if ("id" in payload) return payload;
  return payload.data;
};

const isCustomerLoggedIn = (): boolean => {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem("accessToken");
  const role = localStorage.getItem("role");
  return Boolean(token) && role === "CUSTOMER";
};

const StepMarker = ({ complete, isTerminal }: { complete: boolean; isTerminal?: boolean }) => (
  <span
    className={`flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border-2 ${complete
      ? isTerminal
        ? "border-[#B91C1C] bg-[#B91C1C]"
        : "border-[#252525] bg-[#252525]"
      : "border-[#252525]"
      }`}
  >
    {complete && (
      <svg width="12" height="12" viewBox="0 0 9 7" fill="none" aria-hidden="true">
        <path d="M1 3.5L3.4 6L8 1" stroke="#FFFEF2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </span>
);

const ItemImage = ({ imageUrl, name }: { imageUrl?: string | null; name: string }) => {
  const [imageError, setImageError] = useState(false);
  const hasImage = Boolean(imageUrl) && !imageError;

  return (
    <div className="mx-auto h-[94px] w-28 overflow-hidden bg-[#F5F5F5] relative">
      {hasImage ? (
        <Image
          src={imageUrl || ""}
          alt={name}
          fill
          className="object-contain"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-center px-2 text-[12px] leading-4 text-[#25252580]">
          Image arriving soon
        </div>
      )}
    </div>
  );
};

const resolveItemImage = (item: UserOrderDetailItem): string | null => {
  if (item.image_url) return item.image_url;
  const snapshotImage = item.snapshot?.product?.image_url;
  return snapshotImage || null;
};

const normalizeAmount = (value?: string) => {
  if (!value) return "-";
  return value;
};

export default function MyOrderDetailPage() {
  const params = useParams();
  const orderId = (params.id as string) || "";
  const queryClient = useQueryClient();

  const [reviewModal, setReviewModal] = useState<{
    open: boolean;
    productId: string;
    productName: string;
  }>({ open: false, productId: "", productName: "" });

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isCustomer = isCustomerLoggedIn();

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: orderQueryKeys.userOrderDetail(orderId),
    queryFn: () => orderApi.getUserOrderdetail<GetUserOrderDetailResponse>(orderId),
    enabled: Boolean(orderId),
  });

  const orderData = useMemo(() => resolveDetailData(data?.data), [data?.data]);

  const renderSteps = useMemo(() => {
    if (!orderData) return [];
    return buildRenderSteps(orderData);
  }, [orderData]);

  const reorderMutation = useMutation({
    mutationFn: (id: string) => orderApi.reorder(id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrders() }),
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrderDetail(orderId) }),
      ]);
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : "Failed to reorder");
    },
  });

  const cancelOrderMutation = useMutation({

    mutationFn: (id: string) => orderApi.cancelOrder(id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      setCancelModalOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrders() }),
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrderDetail(orderId) }),
      ]);
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : "Failed to cancel order");
    },
  });

  const currentStatus = orderData ? normalizeStatus(orderData.status) : null;
  const canReorder = currentStatus === "DELIVERED";
  const canCancel = currentStatus === "CONFIRMED" || currentStatus === "IN_PREPARATION";;
  const isActionLoading = reorderMutation.isPending || cancelOrderMutation.isPending;
  const statusStyle = currentStatus ? statusStyles[currentStatus] : null
  const statusLabel = currentStatus ? statusLabels[currentStatus] : null

  if (!orderId) {
    return (
      <main className="bg-gray-50 px-6 pb-16 pt-3 text-[#252525] sm:px-10 lg:px-20">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="mt-12 border border-[#25252526] p-8 text-center">
            <p className="text-[16px] text-[#252525]">Missing order ID.</p>
            <Link href="/my-orders" className="mt-6 inline-block text-[14px] text-[#252525] underline">
              Back to My Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (isPending) {
    return (
      <main className="bg-gray-50 px-6 pb-16 pt-3 text-[#252525] sm:px-10 lg:px-20">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="mt-12 border border-[#25252526] p-8 text-center">
            <p className="text-[16px] text-[#252525]">Loading order details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (isError || !data?.success || !orderData) {
    const message =
      (error as Error | undefined)?.message || data?.message || "Unable to load this order right now.";
    return (
      <main className="bg-gray-50 px-6 pb-16 pt-3 text-[#252525] sm:px-10 lg:px-20">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="mt-12 border border-[#25252526] p-8 text-center">
            <p className="text-[16px] text-[#B91C1C]">{message}</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Button onClick={() => refetch()} variant="primary">
                Retry
              </Button>
              <Link href="/my-orders" className="text-[14px] text-[#252525] underline">
                Back
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const receiverName =
    (Array.isArray(orderData.addresses) && orderData.addresses[0]?.full_name) || orderData.buyer_first_name || "-";
  const trackingId = orderData.order_number || "-";
  const orderDetails = [
    { label: "Receiver", value: receiverName },
    { label: "Address", value: formatAddress(orderData) },
    { label: "Tracking ID", value: trackingId },
    { label: "Total payment", value: orderData.total_amount ? `PKR ${orderData.total_amount}` : "-" },
  ];

  const items = Array.isArray(orderData.items) ? orderData.items : [];

  return (
    <main className="bg-gray-50 px-2 pb-16 pt-5 text-[#252525] sm:px-10 lg:px-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-3 text-[12px] leading-4 text-[#25252580] max-w-[1440px] mx-auto lg:px-20 md:px-10 px-2">
        <Link href="/" className="transition-colors hover:text-[#252525]">
          Home
        </Link>
        <svg width="5" height="9" viewBox="0 0 5 9" fill="none" aria-hidden="true">
          <path d="M1 1L4 4.5L1 8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Link href="/profile" className="transition-colors hover:text-[#252525]">
          Profile
        </Link>
        <svg width="5" height="9" viewBox="0 0 5 9" fill="none" aria-hidden="true">
          <path d="M1 1L4 4.5L1 8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-[#252525]">My orders</span>
      </nav>
      <div className="mx-auto w-full max-w-[1440px] xl:px-55 lg:px-20 md:px-10 px-1">

        {/* Heading + action buttons */}
        <div className="sm:mt-12 mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="tobia-normal sm:text-[28px] text-[20px] leading-8 text-[#252525]">
            Order {orderData.order_number}
          </h1>

          <div className="flex items-center gap-3">
            {canReorder && (
              <button
                onClick={() => reorderMutation.mutate(orderId)}
                disabled={isActionLoading}
                className="min-w-[130px] h-[46px] px-5 border border-[#6F695F] text-[#3A342C] text-[14px] leading-5 hover:bg-[#E8E2D7] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {reorderMutation.isPending ? "Processing..." : "Re-order"}
              </button>
            )}
            {/* {canCancel && (
              <button
                onClick={() => cancelOrderMutation.mutate(orderId)}
                disabled={isActionLoading}
                className="min-w-[130px] h-[46px] px-5 border border-[#6F695F] text-[#3A342C] text-[14px] leading-5 hover:bg-[#E8E2D7] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelOrderMutation.isPending ? "Processing..." : "Cancel order"}
              </button>
            )} */}
            {/* {canCancel && (
              <button
                onClick={() => cancelOrderMutation.mutate(orderId)}
                disabled={isActionLoading}
                className="min-w-[130px] h-[46px] px-5 border border-[#6F695F] text-[#3A342C] text-[14px] leading-5 hover:bg-[#E8E2D7] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelOrderMutation.isPending ? "Processing..." : "Cancel order"}
              </button>
            )} */}
          </div>
        </div>

        {actionError && (
          <p className="mt-3 text-[13px] text-[#B91C1C]">Error: {actionError}</p>
        )}

        {/* Order details */}
        {/* <section className="mt-8 border border-[#25252526] px-8 py-6 sm:px-9">
          {orderDetails.map((detail, index) => (
            <div
              key={detail.label}
              className={`flex flex-col gap-2 py-3 text-[14px] leading-5 sm:flex-row sm:items-center sm:justify-between ${index !== orderDetails.length - 1 ? "border-b border-[#2525251A]" : ""
                }`}
            >
              <span className="tobia-normal text-[#252525B8]">{detail.label}</span>
              <span className="tobia-normal text-left text-[#252525] sm:text-right">{detail.value}</span>
            </div>
          ))}
        </section> */}

        {/* Tracking */}
        <section className="sm:mt-15 mt-3 border border-[#25252526] sm:p-10 p-3">
          <div className="flex sm:justify-between sm:flex-row flex-col  w-full">
            <div className="flex flex-col ">

              <p className="tobia-normal text-[16px] leading-5 text-[#25252599]">Tracking ID</p>
              <p className="mt-1 sm:text-[20px] text-[16px] leading-6 font-medium text-[#252525]">{trackingId}</p>
            </div>

            {currentStatus === "OUT_FOR_DELIVERY" && (
              <div className="flex flex-col">
                <p className="tobia-normal text-[16px] leading-5 text-[#25252599]">Estimated Delivery Time</p>
                <p className="mt-1 text-[20px] leading-6 font-medium text-[#252525]">01 - 02 hrs</p>
              </div>
            )}

            {statusStyle && statusLabel && (
              <div className="flex flex-col sm:mt-0 mt-3 ">
                {/* <p className="tobia-normal text-[16px] leading-5 text-[#25252599] ml-2.5">Order Status</p> */}
                {currentStatus !== "DELIVERED" && (
                  <>
                    <h3 className="tobia-normal text-[16px] leading-5 text-[#25252599] sm:ml-2.5">Order Status</h3>
                    {/* your tracking content */}
                  </>
                )}
                <div className={`flex items-center gap-2 sm:px-3 px-1 py-1.5 sm:mt-0 mt-2   rounded-full`}>
                  <span className={`w-[7px] h-[7px] rounded-full shrink-0 ${statusStyle.dot}`} />
                  <span className={`text-[14px] leading-5 font-normal ${statusStyle.text}`}>
                    {statusLabel}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="sm:mt-20 mt-10 flex flex-col gap-7 lg:flex-row lg:items-start lg:gap-4">
            {renderSteps.map((step, index) => (
              <div key={step.key} className="flex min-w-0 flex-1 items-center gap-4">
                <StepMarker complete={step.complete} isTerminal={step.isTerminal} />
                <div className="min-w-[132px]">
                  <p className={`text-[16px] font-medium leading-5 ${step.isTerminal ? "text-[#B91C1C]" : "text-[#252525]"}`}>
                    {step.label}
                  </p>
                  {step.date && <p className="mt-2 text-[14px] leading-5 text-[#252525CC]">{step.date}</p>}
                  {step.isTerminal && step.reason && (
                    <p className="mt-1 text-[13px] leading-5 text-[#B91C1C]">Reason: {step.reason}</p>
                  )}
                </div>
                {index < renderSteps.length - 1 && <div className="hidden h-px flex-1 bg-[#252525] lg:block" />}
              </div>
            ))}
          </div>
        </section>

        {/* Items */}
        <section className="mt-12">
          <h2 className="text-[24px] tobia-medium leading-7 text-[#252525]">{currentStatus !== "DELIVERED" ? "Order summary" : "Items"}
          </h2>

          <div className="mt-9">
            {items.map((item) => {
              const name = item.product_name || item.snapshot?.product?.name || "Product";
              const productId = item.product_id || item.snapshot?.product?.id || "";
              const quantity = item.quantity ?? 0;
              const amount = normalizeAmount(item.total_price);
              const imageUrl = resolveItemImage(item);

              return (

                <div key={item.id || item.product_id || name} className="text-center flex item-center sm:justify-between w-full">
                  <div className="flex sm:items-center sm:flex-row flex-col gap-6">
                    <div className="object-cover bg-black">

                      <ItemImage imageUrl={imageUrl} name={name} />

                    </div>
                    <div className="text-start">
                      <p className="mt-1 text-[20px] leading-5 text-[#252525] sm:hidden flex font-medium">Qty: {quantity}</p>
                      <h3 className="mt-4 text-[20px] font-medium leading-6 text-[#252525]">{name}</h3>

                      <p className="tobia-medium mt-5 text-[20px] leading-6 text-[#252525]">
                        {/* PKR {amount} */}
                        PKR {parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </p>

                    </div>
                  </div>

                  {/* {isCustomer && (
                    <Button
                      // disabled={!productId}
                      disabled={!productId || !canReorder}
                      variant="outline"
                      className="h-fit"
                      onClick={() =>
                        setReviewModal({
                          open: true,
                          productId,
                          productName: name,
                        })
                      }
                    >
                      Add review
                    </Button>
                  )} */}
                  <span className="bg-black rounded-full h-7 w-7 lg:mt-[44px] text-white sm:flex hidden items-center justify-center">{quantity}</span>
                  {isCustomer && productId && canReorder && (
                    <Button
                      variant="outline"
                      className="h-fit"
                      onClick={() =>
                        setReviewModal({
                          open: true,
                          productId,
                          productName: name,
                        })
                      }
                    >
                      Add review
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          {items.length === 0 && (
            <div className="mt-8 border border-[#2525251A] p-6 text-center text-[14px] text-[#25252580]">
              Your order details are being updated.
            </div>
          )}
        </section>
        <div className="mt-14 flex sm:flex-row flex-col w-full gap-2">
          <Link href="https://wa.me/923007336679" target="_blank">
            <Button variant="outline" className="flex-1">
              Contact Support
            </Button>
          </Link>
         
          {/* Report an issue — global, centered, customer only */}
          {/* {isCustomer && (


            <Button   disabled={!canReorder} variant="outline" className="w-1/3" onClick={() => setReportModalOpen(true)}>
              Report an issue
            </Button>

          )} */}
          {canCancel && (
            <Button
              variant="outline"
              // onClick={() => cancelOrderMutation.mutate(orderId)}
              onClick={() => setCancelModalOpen(true)}
              disabled={isActionLoading}
              className="flex-1"
            // className="min-w-[130px] h-[46px] px-5 border border-[#6F695F] text-[#3A342C] text-[14px] leading-5 hover:bg-[#E8E2D7] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cancelOrderMutation.isPending ? "Processing..." : "Cancel order"}
            </Button>
          )}
          {isCustomer && canReorder && (
            <Button variant="outline" className="flex-1" onClick={() => setReportModalOpen(true)}>
              Report an issue
            </Button>
          )}
        </div>

      </div>
      <CancelOrderModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={(_reason) => cancelOrderMutation.mutate(orderId)}
        isSubmitting={cancelOrderMutation.isPending}
        orderNumber={orderData.order_number || "-"}
        receiverName={receiverName}
        address={formatAddress(orderData)}
        itemCount={items.length}
        totalAmount={orderData.total_amount ? `PKR ${orderData.total_amount}` : "-"}
      />

      {/* Review modal */}
      <ReviewModal
        isOpen={reviewModal.open}
        onClose={() => setReviewModal({ open: false, productId: "", productName: "" })}
        productId={reviewModal.productId}
        orderId={orderData.id}
        productName={reviewModal.productName}
      />

      {/* Report issue modal */}
      <ReportIssueModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        orderId={orderData.id}
      />
    </main>
  );
}