import type { CustomBouquetStatus } from "@/api/customBouquet";

export const customBouquetStatusDisplayNames: Record<CustomBouquetStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  processing: "Processing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  failed: "Failed",
  rejected: "Rejected",
  canceled: "Canceled",
};

export const customBouquetStatusColors: Record<CustomBouquetStatus, "success" | "warning" | "error" | "info" | "primary"> = {
  pending: "warning",
  approved: "info",
  processing: "info",
  out_for_delivery: "primary",
  delivered: "success",
  failed: "error",
  rejected: "error",
  canceled: "error",
};
