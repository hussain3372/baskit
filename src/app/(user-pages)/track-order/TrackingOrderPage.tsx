// "use client";

// import Button from "@/components/ui/button/Button";
// import Image from "next/image";
// import Link from "next/link";
// import { useSearchParams } from "next/navigation";
// import { useMemo } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { orderQueryKeys } from "@/api/order/queryKeys";
// import { OrderApi } from "@/api/order";
// import type {
//     TrackOrderData,
//     TrackOrderStatusHistoryItem,
//     TrackableOrderStatus,
// } from "@/api/order/types";

// const orderApi = new OrderApi();

// const terminalStatuses: TrackableOrderStatus[] = [
//     "CANCELLED",
//     "REJECTED",
//     "FAILED",
// ];

// const statusLabels: Record<TrackableOrderStatus, string> = {
//     PENDING: "Order pending",
//     CONFIRMED: "Order confirmed",
//     IN_PREPARATION: "Being processed",
//     OUT_FOR_DELIVERY: "Out for delivery",
//     DELIVERED: "Delivered",
//     CANCELLED: "Cancelled",
//     REJECTED: "Rejected",
//     FAILED: "Failed",
// };

// const baseSteps: TrackableOrderStatus[] = [
//     "CONFIRMED",
//     "IN_PREPARATION",
//     "OUT_FOR_DELIVERY",
//     "DELIVERED",
// ];

// const formatDate = (value?: string) => {
//     if (!value) {
//         return "";
//     }

//     const normalized = value.includes("T") ? value : value.replace(" ", "T");
//     const parsed = new Date(normalized);

//     if (Number.isNaN(parsed.getTime())) {
//         return value;
//     }

//     return parsed.toLocaleDateString("en-US", {
//         month: "short",
//         day: "2-digit",
//         year: "numeric",
//     });
// };

// const formatAddress = (data: TrackOrderData) => {
//     const address = data.address;
//     const parts = [
//         address?.address_line_1,
//         address?.city,
//         address?.postal_code,
//         address?.country,
//     ].filter(Boolean);

//     return parts.length > 0 ? parts.join(", ") : "-";
// };

// type RenderStep = {
//     key: string;
//     label: string;
//     date: string;
//     complete: boolean;
//     isTerminal?: boolean;
//     reason?: string;
// };

// const getReasonFromHistory = (historyItem?: TrackOrderStatusHistoryItem) => {
//     return historyItem?.reason || historyItem?.status_reason || historyItem?.message || "";
// };

// const buildRenderSteps = (data: TrackOrderData): RenderStep[] => {
//     const history = Array.isArray(data.status_history) ? data.status_history : [];
//     const normalizedHistory = history.filter((item) => item?.status) as TrackOrderStatusHistoryItem[];

//     const byStatus = new Map<TrackableOrderStatus, TrackOrderStatusHistoryItem>();
//     normalizedHistory.forEach((item) => {
//         if (!byStatus.has(item.status)) {
//             byStatus.set(item.status, item);
//         }
//     });

//     const currentStatus = data.status;
//     const includePending =
//         currentStatus === "PENDING" || byStatus.has("PENDING") || normalizedHistory.some((item) => item.status === "PENDING");

//     const linearFlow = includePending ? (["PENDING", ...baseSteps] as TrackableOrderStatus[]) : baseSteps;

//     const highestReachedLinearIndex = linearFlow.reduce((maxIndex, status, index) => {
//         if (currentStatus === status || byStatus.has(status)) {
//             return index;
//         }
//         return maxIndex;
//     }, -1);

//     const isTerminal = terminalStatuses.includes(currentStatus);

//     if (!isTerminal) {
//         const currentIndex = highestReachedLinearIndex;

//         return linearFlow.map((status, index) => {
//             const historyItem = byStatus.get(status);
//             return {
//                 key: status,
//                 label: statusLabels[status],
//                 date: formatDate(historyItem?.status_date),
//                 complete: index <= currentIndex,
//             };
//         });
//     }

//     const completedSteps = linearFlow
//         .map((status, index) => {
//             const historyItem = byStatus.get(status);
//             return {
//                 key: status,
//                 label: statusLabels[status],
//                 date: formatDate(historyItem?.status_date),
//                 complete: index <= highestReachedLinearIndex,
//             };
//         })
//         .filter((step) => step.complete);

//     const terminalHistory =
//         byStatus.get(currentStatus) ||
//         [...normalizedHistory].reverse().find((item) => item.status === currentStatus);

//     const terminalStep: RenderStep = {
//         key: currentStatus,
//         label: statusLabels[currentStatus],
//         date: formatDate(terminalHistory?.status_date),
//         complete: true,
//         isTerminal: true,
//         reason: getReasonFromHistory(terminalHistory),
//     };

//     return [...completedSteps, terminalStep];
// };

// const Breadcrumb = () => (
//     <nav className="flex max-w-[1440px] mx-auto lg:px-20 sm:px-10 px-6 items-center gap-3 text-[12px] leading-4 text-[#25252580]">
//         {/* <Link href="/" className="transition-colors hover:text-[#252525]">
//             Home
//         </Link> */}
//         {/* <svg width="5" height="9" viewBox="0 0 5 9" fill="none" aria-hidden="true">
//             <path
//                 d="M1 1L4 4.5L1 8"
//                 stroke="currentColor"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//             />
//         </svg> */}
//         <svg
//             width="6"
//             height="10"
//             viewBox="0 0 6 10"
//             fill="none"
//             aria-hidden="true"
//         >
//             <path
//                 d="M5 1L1 5L5 9"
//                 stroke="#25252599"
//                 strokeWidth="1.5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//             />
//         </svg>
//         <span className="transition-colors text-[#252525] text-[14px] leading-5 text-[#252525]]">
//             Go Back
//         </span>
//         {/* <svg width="5" height="9" viewBox="0 0 5 9" fill="none" aria-hidden="true">
//             <path
//                 d="M1 1L4 4.5L1 8"
//                 stroke="currentColor"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//             />
//         </svg>
//         <span className="text-[#252525]">My orders</span> */}
//     </nav>
// );

// const StepMarker = ({ complete, isTerminal }: { complete: boolean; isTerminal?: boolean }) => (
//     <span
//         className={`flex h-[22px] mt-3 w-[22px] shrink-0 items-center justify-center rounded-full border ${complete
//             ? isTerminal
//                 ? "border-[#B91C1C] bg-[#B91C1C]"
//                 : "border-[#252525] bg-[#252525]"
//             : "border-[#252525]"
//             }`}
//     >
//         {complete && (
//             <svg width="9" height="7" viewBox="0 0 9 7" fill="none" aria-hidden="true">
//                 <path
//                     d="M1 3.5L3.4 6L8 1"
//                     stroke="#FFFEF2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                 />
//             </svg>
//         )}
//     </span>
// );

// export default function TrackingOrderPage() {
//     const searchParams = useSearchParams();
//     const orderNumber = searchParams.get("orderNumber")?.trim() || "";
//     const email = searchParams.get("email")?.trim() || "";

//     const {
//         data: trackResponse,
//         isPending,
//         isError,
//         error,
//         refetch,
//     } = useQuery({
//         queryKey: orderQueryKeys.trackOrder(orderNumber, email),
//         queryFn: () => orderApi.trackOrder(orderNumber, email),
//         enabled: Boolean(orderNumber && email),
//     });

//     const orderData = trackResponse?.data;

//     const renderSteps = useMemo(() => {
//         if (!orderData) {
//             return [];
//         }

//         return buildRenderSteps(orderData);
//     }, [orderData]);

//     if (!orderNumber || !email) {
//         return (
//             <main className="bg-gray-50 px-6 pb-16 pt-3 text-[#252525] sm:px-10 lg:px-20">
//                 <div className="mx-auto w-full max-w-[1440px]">
//                     <Breadcrumb />
//                     <div className="mt-12 border border-[#25252526] p-8 text-center">
//                         <p className="text-[16px] text-[#252525]">
//                             Missing order details. Please enter order ID and email first.
//                         </p>
//                         <Link href="/track-order" className="mt-6 inline-block text-[14px] text-[#252525] underline">
//                             Back to Track Order
//                         </Link>
//                     </div>
//                 </div>
//             </main>
//         );
//     }

//     if (isPending) {
//         return (
//             <main className="bg-gray-50 px-6 pb-16 pt-3 text-[#252525] sm:px-10 lg:px-20">
//                 <div className="mx-auto w-full max-w-[1440px]">
//                     <Breadcrumb />
//                     <div className="mt-12 border border-[#25252526] p-8 text-center">
//                         <p className="text-[16px] text-[#252525]">Loading order tracking details...</p>
//                     </div>
//                 </div>
//             </main>
//         );
//     }

//     if (isError || !trackResponse?.success || !orderData) {
//         const message =
//             (error as Error | undefined)?.message ||
//             trackResponse?.message ||
//             "Unable to track this order right now.";

//         return (
//             <main className="bg-gray-50 px-6 pb-16 pt-3 text-[#252525] sm:px-10 lg:px-20">
//                 <div className="mx-auto w-full max-w-[1440px]">
//                     <Breadcrumb />
//                     <div className="mt-12 border border-[#25252526] p-8 text-center">
//                         <p className="text-[16px] text-[#B91C1C]">{message}</p>
//                         <div className="mt-6 flex items-center justify-center gap-3">
//                             <Button onClick={() => refetch()} variant="primary">
//                                 Retry
//                             </Button>
//                             <Link href="/track-order" className="text-[14px] text-[#252525] underline">
//                                 Back
//                             </Link>
//                         </div>
//                     </div>
//                 </div>
//             </main>
//         );
//     }

//     const receiverName = orderData.address?.full_name || orderData.buyer_first_name || "-";
//     const trackingId = orderData.order_number || "-";
//     const orderDetails = [
//         { label: "Receiver", value: receiverName },
//         { label: "Address", value: formatAddress(orderData) },
//         { label: "Tracking ID", value: trackingId },
//         { label: "Total payment", value: orderData.total_amount ? `PKR ${orderData.total_amount}` : "-" },
//     ];

//     return (
//         <main className="bg-gray-50 px-6 pb-16 pt-3 text-[#252525] sm:px-10 lg:px-20">
//             <Breadcrumb />
//             <div className="mx-auto w-full max-w-[1000px]">

//                 <h1 className="tobia-medium mt-10 text-[28px] leading-8 text-[#252525]">
//                     Order {orderData.order_number}
//                 </h1>

//                 {/* <section className="mt-10 border border-[#25252526] px-8 py-6 sm:px-9">
//                     {orderDetails.map((detail, index) => (
//                         <div
//                             key={detail.label}
//                             className={`flex flex-col gap-2 py-3 text-[14px] leading-5 sm:flex-row sm:items-center sm:justify-between ${index !== orderDetails.length - 1 ? "border-b border-[#2525251A]" : ""
//                                 }`}
//                         >
//                             <span className="tobia-normal text-[#252525B8]">{detail.label}</span>
//                             <span className="tobia-normal text-left text-[#252525] sm:text-right">
//                                 {detail.value}
//                             </span>
//                         </div>
//                     ))}
//                 </section> */}

//                 <section className="mt-14 border border-[#25252526] px-8 pb-9 pt-9 sm:px-9">
//                     <div>
//                         <p className="tobia-normal text-[14px] leading-5 text-[#25252599]">
//                             Tracking ID
//                         </p>
//                         <p className="mt-1 text-[16px] leading-5 text-[#252525]">{trackingId}</p>
//                     </div>

//                     <div className="mt-16 flex flex-col gap-7 lg:flex-row lg:items-start lg:gap-4">
//                         {renderSteps.map((step, index) => (
//                             <div key={step.key} className="flex min-w-0 flex-1 items-start gap-4">
//                                 <StepMarker complete={step.complete} isTerminal={step.isTerminal} />
//                                 <div className="min-w-[132px]">
//                                     <p className={`text-[14px] leading-5 ${step.isTerminal ? "text-[#B91C1C]" : "text-[#252525]"}`}>
//                                         {step.label}
//                                     </p>
//                                     {step.date && (
//                                         <p className="mt-1 text-[14px] leading-5 text-[#252525B8]">{step.date}</p>
//                                     )}
//                                     {step.isTerminal && step.reason && (
//                                         <p className="mt-1 text-[13px] leading-5 text-[#B91C1C]">Reason: {step.reason}</p>
//                                     )}
//                                 </div>
//                                 {index < renderSteps.length - 1 && (
//                                     <div className="hidden h-px mt-[20px] flex-1 bg-[#252525] lg:block" />
//                                 )}
//                             </div>
//                         ))}
//                     </div>
//                 </section>

//                 <section className="mt-12">
//                     <h2 className="text-[22px] leading-7 text-[#252525]">Items</h2>

//                     <div className="mt-9 grid grid-cols-2 gap-x-10 gap-y-9 sm:grid-cols-4 lg:gap-x-20">
//                         {(orderData.products || []).map((item) => (
//                             <article key={item.product_id} className="text-center">
//                                 <div className="relative mx-auto h-[94px] w-28 overflow-hidden">
//                                     {item.image_url ? (
//                                         <Image
//                                             src={item.image_url}
//                                             alt={item.product_name}
//                                             fill
//                                             className="object-contain"
//                                         />
//                                     ) : (
//                                         <div className="flex h-full w-full items-center justify-center bg-[#F5F5F5] text-[12px] text-[#25252580]">
//                                             No image
//                                         </div>
//                                     )}
//                                 </div>
//                                 <h3 className="mt-4 text-[18px] leading-6 text-[#252525]">
//                                     {item.product_name}
//                                 </h3>
//                                 <p className="mt-1 text-[14px] leading-5 text-[#252525B8]">Qty: {item.quantity}</p>
//                                 <p className="tobia-normal mt-1 text-[14px] leading-5 text-[#252525]">
//                                     PKR {item.total_amount}
//                                 </p>
//                             </article>
//                         ))}
//                     </div>
//                 </section>

//                 {/* {orderData.status === "DELIVERED" && (
//                     <div className="mt-15 flex items-center gap-3">
//                         <Button variant="outline" className="w-full text-[18px]">
//                             Report issue
//                         </Button>
//                         <Button variant="primary" className="w-full text-[18px]">
//                             Leave review
//                         </Button>
//                     </div>
//                 )} */}
//             </div>
//         </main>
//     );
// }

"use client";

import Button from "@/components/ui/button/Button";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderQueryKeys } from "@/api/order/queryKeys";
import { OrderApi } from "@/api/order";
import CancelOrderModal from "../my-orders/CancelOrderModal";

import type {
    TrackOrderData,
    TrackableOrderStatus,
} from "@/api/order/types";

const orderApi = new OrderApi();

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

const statusStyles: Record<TrackableOrderStatus, { dot: string; text: string }> = {
    PENDING: { dot: "bg-[#8B5CF6]", text: "text-[#8B5CF6]" },
    CONFIRMED: { dot: "bg-[#3B82F6]", text: "text-[#3B82F6]" },
    IN_PREPARATION: { dot: "bg-[#8B5CF6]", text: "text-[#8B5CF6]" },
    OUT_FOR_DELIVERY: { dot: "bg-[#F59E0B]", text: "text-[#F59E0B]" },
    DELIVERED: { dot: "bg-[#45B136]", text: "text-[#45B136]" },
    CANCELLED: { dot: "bg-[#DC2626]", text: "text-[#DC2626]" },
    REJECTED: { dot: "bg-[#DC2626]", text: "text-[#DC2626]" },
    FAILED: { dot: "bg-[#DC2626]", text: "text-[#DC2626]" },
};

const formatDate = (value?: string) => {
    if (!value) return "";
    const normalized = value.includes("T") ? value : value.replace(" ", "T");
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
};

const formatAddress = (data: TrackOrderData) => {
    const address = data.address;
    const parts = [address?.address_line_1, address?.city, address?.postal_code, address?.country].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : "-";
};

type RenderStep = {
    key: string;
    label: string;
    date: string;
    complete: boolean;
    isTerminal?: boolean;
    reason?: string;
};

const buildRenderSteps = (data: TrackOrderData): RenderStep[] => {
    const history = Array.isArray(data.status_history) ? data.status_history : [];
    const byStatus = new Map();
    history.forEach((item) => {
        if (item?.status) byStatus.set(item.status.toUpperCase(), item);
    });

    const currentStatus = (data.status || "CONFIRMED").toUpperCase();
    // FIXED: Removed PENDING from flow
    const linearFlow = ["CONFIRMED", "IN_PREPARATION", "OUT_FOR_DELIVERY", "DELIVERED"];

    const currentIdx = linearFlow.indexOf(currentStatus);
    const terminalStatuses = ["CANCELLED", "REJECTED", "FAILED"];
    const isTerminal = terminalStatuses.includes(currentStatus);

    if (!isTerminal) {
        return linearFlow.map((status, idx) => {
            const historyItem = byStatus.get(status);
            return {
                key: status,
                label: statusLabels[status as TrackableOrderStatus] || status,
                date: formatDate(historyItem?.status_date || (status === "CONFIRMED" ? data.placed_at : "")),
                complete: idx <= currentIdx,
            };
        });
    }

    const completedSteps = linearFlow
        .map((status, idx) => {
            const historyItem = byStatus.get(status);
            return {
                key: status,
                label: statusLabels[status as TrackableOrderStatus],
                date: formatDate(historyItem?.status_date),
                complete: idx < linearFlow.indexOf(history.find(h => terminalStatuses.includes(h.status))?.status || ""),
            };
        })
        .filter((s) => s.date || s.key === "CONFIRMED");

    const terminalHistory = byStatus.get(currentStatus);
    return [
        ...completedSteps,
        {
            key: currentStatus,
            label: statusLabels[currentStatus as TrackableOrderStatus] || currentStatus,
            date: formatDate(terminalHistory?.status_date),
            complete: true,
            isTerminal: true,
            reason: terminalHistory?.reason || terminalHistory?.status_reason || "",
        },
    ];
};

const StepMarker = ({ complete, isTerminal }: { complete: boolean; isTerminal?: boolean }) => (
    <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${complete
            ? isTerminal ? "border-[#B91C1C] bg-[#B91C1C]" : "border-[#252525] bg-[#252525]"
            : "border-[#252525]"
            }`}
    >
        {complete && (
            <svg width="12" height="12" viewBox="0 0 9 7" fill="none">
                <path d="M1 3.5L3.4 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        )}
    </div>
);

const ItemImage = ({ imageUrl, name }: { imageUrl?: string | null; name: string }) => {
    const [imageError, setImageError] = useState(false);
    return (
        <div className="mx-auto h-[94px] w-28 overflow-hidden bg-[#F5F5F5] relative">
            {imageUrl && !imageError ? (
                <Image src={imageUrl} alt={name} fill className="object-contain" onError={() => setImageError(true)} />
            ) : (
                <div className="flex h-full w-full items-center justify-center text-center px-2 text-[12px] text-[#25252580]">Image arriving soon</div>
            )}
        </div>
    );
};

export default function TrackingOrderPage() {
    const searchParams = useSearchParams();
    const orderNumber = searchParams.get("orderNumber")?.trim() || "";
    const email = searchParams.get("email")?.trim() || "";
    const queryClient = useQueryClient();
    const [cancelModalOpen, setCancelModalOpen] = useState(false);

    const { data: trackResponse, isPending, isError } = useQuery({
        queryKey: orderQueryKeys.trackOrder(orderNumber, email),
        queryFn: () => orderApi.trackOrder(orderNumber, email),
        enabled: Boolean(orderNumber && email),
        refetchInterval: 10000,
    });

    const orderData = trackResponse?.data;
    console.log('orderData.id:', orderData?.id)
    console.log('orderData:', orderData)
    const renderSteps = useMemo(() => (orderData ? buildRenderSteps(orderData) : []), [orderData]);

    const cancelOrderMutation = useMutation({
        mutationFn: (id: string) => orderApi.cancelOrder(id),
        onSuccess: () => {
            setCancelModalOpen(false);
            queryClient.invalidateQueries({ queryKey: orderQueryKeys.trackOrder(orderNumber, email) });
        },
    });

    if (isPending) return <div className="p-20 text-center">Loading...</div>;
    if (isError || !orderData) return <div className="p-20 text-center">Order not found.</div>;

    const currentStatus = orderData.status.toUpperCase() as TrackableOrderStatus;
    const items = orderData.products || [];
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.total_amount || "0"), 0);
    const grandTotal = subtotal + 250;

    return (
        <main className="bg-gray-50 px-4 pb-16 sm:pt-10 pt-6 text-[#252525] sm:px-10 lg:px-20">
            <div onClick={() => window.history.back()} className="flex cursor-pointer">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                >
                    <path
                        d="M15 6L9 12L15 18"
                        stroke="#25252599"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
                Go Back
            </div>
            <div className="mx-auto max-w-[1000px] sm:pt-10 pt-6">
                <h1 className="tobia-normal text-[20px] sm:text-[28px] mb-8">Order {orderData.order_number}</h1>

                <section className="border border-[#25252533] p-6 sm:p-10">
                    <div className="flex flex-col sm:flex-row justify-between mb-4 sm:mb-10 gap-6">
                        <div>
                            <p className="text-[#25252599] text-[16px] leading-5 tobia-normal">Tracking ID</p>
                            <p className="text-[20px] font-medium">{orderData.order_number}</p>
                        </div>
                        {currentStatus === "OUT_FOR_DELIVERY" && (
                            <div className="flex flex-col">
                                <p className="tobia-normal text-[16px] leading-5 text-[#25252599]">Estimated Delivery Time</p>
                                <p className="mt-1 text-[20px] leading-6 font-medium text-[#252525]">01 - 02 hrs</p>
                            </div>
                        )}
                        <div>
                            <p className="text-[#25252599] text-[16px] leading-5 tobia-normal">Order Status</p>
                            <div className="flex items-center gap-2 mt-1">
                                <span className={`w-2 h-2 rounded-full ${statusStyles[currentStatus]?.dot}`} />
                                <span className={statusStyles[currentStatus]?.text}>{statusLabels[currentStatus]}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row items-center w-full">
                        {renderSteps.map((step, idx) => (
                            <div key={step.key} className={`flex items-center max-sm:w-full ${idx !== renderSteps.length - 1 ? "flex-1 w-full" : ""}`}>
                                <div className="flex items-center sm:gap-4 gap-3">
                                    <StepMarker complete={step.complete} isTerminal={step.isTerminal} />
                                    <div className="mr-2 my-3 sm:my-0">
                                        <p className={`font-medium whitespace-nowrap text-[16px] leading-5 ${step.isTerminal ? "text-[#B91C1C]" : ""}`}>{step.label}</p>
                                        <p className="text-[16px] leading-5 text-[#25252580] sm:mt-0 mt-2">{step.date}</p>
                                    </div>
                                </div>
                                {/* FIXED: Solid Black Line between steps */}
                                {idx < renderSteps.length - 1 && (
                                    <div className="hidden lg:block h-[1.5px] flex-1 bg-[#252525] mx-4" />
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="sm:mt-15 mt-6">
                    <h2 className="sm:text-[24px] text-[18px] tobia-medium leading-7 text-[#252525]">
                        {currentStatus !== "DELIVERED" ? "Order summary" : "Items"}
                    </h2>

                    <div className="mt-6">
                        {items.map((item) => {
                            const name = item.product_name || "Product";
                            const quantity = item.quantity ?? 0;
                            const amount = item.total_amount || "0";
                            const imageUrl = item.image_url;

                            return (
                                <div key={item.product_id || name} className="text-center flex items-center justify-between w-full pb-8 mb-8">
                                    <div className="flex sm:items-center sm:flex-row flex-col gap-6">
                                        <div className="object-contain">
                                            <ItemImage imageUrl={imageUrl} name={name} />
                                        </div>
                                        <div className="text-start">
                                            {/* FIXED: Mobile Qty UI */}
                                            <p className="mt-1 text-[20px] leading-5 text-[#252525] sm:hidden flex font-medium">Qty: {quantity}</p>
                                            <h3 className="mt-4 text-[20px] font-medium leading-6 text-[#252525]">{name}</h3>
                                            <p className="tobia-medium mt-5 text-[16px] leading-5 text-[#252525]">
                                                PKR {parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                                            </p>
                                        </div>
                                    </div>
                                    {/* FIXED: Desktop Qty UI (Black badge) */}
                                    <span className="bg-black rounded-full h-7 w-7 lg:mt-11 text-white sm:flex hidden items-center justify-center shrink-0">
                                        {quantity}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* <div className="max-w-xs ml-auto">
          <div className="flex justify-between py-2"><span>Subtotal</span><span>PKR {subtotal.toLocaleString()}</span></div>
          <div className="flex justify-between py-2"><span>Delivery</span><span>PKR 250</span></div>
          <div className="flex justify-between py-2 border-t font-bold text-xl mt-2"><span>Total</span><span>PKR {grandTotal.toLocaleString()}</span></div>
        </div> */}
                {/* --- Order Totals Section (Figma Match) --- */}
                <div className="mt-10 pt-3">
                    <div className="flex flex-col gap-4">
                        {/* Subtotal Row */}
                        <div className="flex justify-between items-center text-[16px] leading-5  text-[#252525]">
                            <span className="text-[#25252580] tobia-normal">Subtotal - {items.length} {items.length === 1 ? 'item' : 'items'}</span>
                            <span className="text-[16px] leading-5">PKR {subtotal.toLocaleString()}</span>
                        </div>

                        {/* Delivery Charges Row */}
                        <div className="flex justify-between items-center text-[16px] leading-5  text-[#252525]">
                            <span className="text-[#25252580] tobia-normal">Delivery charges</span>
                            <span className="text-[16px] leading-5">PKR 250</span>
                        </div>

                        {/* Grand Total Row */}
                        <div className="flex justify-between items-center border-t border-[#25252533] pt-5.5 mt-2">
                            <span className="text-[20px] leading-6 tobia-medium">Total</span>
                            <span className="text-[20px] leading-7 font-medium">PKR {grandTotal.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                <div className="sm:mt-10 mt-6 flex-col flex sm:flex-row gap-2 sm:gap-5">
                    <Link href="https://wa.me/923007336679" target="_blank" className="flex-1">
                        <Button variant="outline" className="w-full" >
                            Contact Support
                        </Button>
                    </Link>
                    {currentStatus === "CONFIRMED" && (
                        <Button variant="outline" className="flex-1" onClick={() => setCancelModalOpen(true)}>Cancel Order</Button>
                    )}
                </div>
            </div>

            <CancelOrderModal
                isOpen={cancelModalOpen}
                onClose={() => setCancelModalOpen(false)}
                onConfirm={(_reason) => cancelOrderMutation.mutate(orderData.id)}
                isSubmitting={cancelOrderMutation.isPending}
                orderNumber={orderData.order_number}
                receiverName={orderData.address?.full_name || ""}
                address={formatAddress(orderData)}
                itemCount={items.length}
                totalAmount={`PKR ${grandTotal.toLocaleString()}`}
            />
        </main>
    );
}