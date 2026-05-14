"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import type { DashboardRecentOrder } from "@/api/dashboard";

function getBadgeColor(status: string): "success" | "warning" | "error" {
  const normalized = status.toUpperCase();

  if (["DELIVERED", "CONFIRMED", "OUT_FOR_DELIVERY", "IN_PREPARATION"].includes(normalized)) {
    return "success";
  }

  if (["PENDING"].includes(normalized)) {
    return "warning";
  }

  return "error";
}

function formatOrderDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatOrderAmount(order: DashboardRecentOrder): string {
  const amount = Number.parseFloat(order.total_amount);
  if (!Number.isFinite(amount)) {
    return `${order.currency} ${order.total_amount}`;
  }

  return `${order.currency} ${amount.toFixed(2)}`;
}

export default function RecentOrders() {
  const { data, isLoading, isError } = useAdminDashboard();
  const recentOrders = data.recent_orders;

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Recent Orders
          </h3>
        </div>

        <p className="text-theme-sm text-gray-500 dark:text-gray-400">
          Latest {recentOrders.length} orders
        </p>
      </div>
      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
            <TableRow>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Order #
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Customer
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Amount
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Status
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
              >
                Created
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {isLoading && (
              <TableRow>
                <TableCell className="py-5 text-gray-500 text-theme-sm dark:text-gray-400" colSpan={5}>
                  Loading recent orders...
                </TableCell>
              </TableRow>
            )}

            {!isLoading && isError && (
              <TableRow>
                <TableCell className="py-5 text-red-600 text-theme-sm dark:text-red-400" colSpan={5}>
                  Recent orders load nahi huay. Please refresh and try again.
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !isError && recentOrders.length === 0 && (
              <TableRow>
                <TableCell className="py-5 text-gray-500 text-theme-sm dark:text-gray-400" colSpan={5}>
                  No Available Orders.
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !isError && recentOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="py-3">
                  <div>
                    <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                      {order.order_number}
                    </p>
                    <span className="text-gray-500 text-theme-xs dark:text-gray-400">
                      {order.items_count} items
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  <div>
                    <p className="text-gray-800 dark:text-white/90">{order.customer_name}</p>
                    <span className="text-theme-xs">{order.customer_email}</span>
                  </div>
                </TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  {formatOrderAmount(order)}
                </TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  <Badge size="sm" color={getBadgeColor(order.status)}>
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                  {formatOrderDate(order.created_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
