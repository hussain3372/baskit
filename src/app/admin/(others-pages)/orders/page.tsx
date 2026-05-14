"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Pagination from "@/components/tables/Pagination";
import { ordersApi, Order, OrderStatus, PaginationInfo } from "@/api/orders";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";

function AvatarCircle({ initials, index }: { initials: string; index: number }) {
  const palettes = [
    "bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    "bg-pink-100 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400",
    "bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400",
  ];

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${palettes[index % palettes.length]}`}
    >
      {initials}
    </div>
  );
}

export default function OrdersPage() {
  const ALL_STATUSES: OrderStatus[] = [
    "PENDING",
    "REJECTED",
    "CONFIRMED",
    "IN_PREPARATION",
    "OUT_FOR_DELIVERY",
    "FAILED",
    "DELIVERED",
    "CANCELLED",
  ];

  const statusDisplayNames: Record<OrderStatus, string> = {
    PENDING: "Pending",
    REJECTED: "Rejected",
    CONFIRMED: "Confirmed",
    IN_PREPARATION: "In Preparation",
    OUT_FOR_DELIVERY: "Out for Delivery",
    FAILED: "Failed",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "All">("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; order: Order | null }>({ isOpen: false, order: null });
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await ordersApi.getOrders({
          page: currentPage,
          status: statusFilter === "All" ? undefined : statusFilter,
          search: debouncedSearch || undefined,
        });

        if (!response.success || !response.data) {
          setOrders([]);
          setPagination(null);
          setError("Failed to fetch orders");
          return;
        }

        const nextPagination = response.data.pagination;

        if (nextPagination.last_page > 0 && currentPage > nextPagination.last_page) {
          setCurrentPage(nextPagination.last_page);
          return;
        }

        setOrders(response.data.data);
        setPagination(nextPagination);
      } catch (err) {
        setOrders([]);
        setPagination(null);
        setError(err instanceof Error ? err.message : "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [currentPage, statusFilter, debouncedSearch, refreshIndex]);

  const totalOrders = pagination?.total ?? 0;
  const totalPages = pagination?.last_page ?? 1;
  const pageSize = pagination?.per_page ?? orders.length;

  const handleFilterChange = (status: OrderStatus | "All") => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDeleteOrder = (order: Order) => {
    setConfirmModal({ isOpen: true, order });
  };

  const performDelete = async () => {
    const order = confirmModal.order;
    if (!order) return;

    try {
      setDeletingOrderId(order.id);
      setError(null);

      const response = await ordersApi.deleteOrder(order.uuid);

      if (response.success) {
        setConfirmModal({ isOpen: false, order: null });
        setRefreshIndex((value) => value + 1);
      } else {
        setError(response.message || "Failed to delete order");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete order");
    } finally {
      setDeletingOrderId(null);
    }
  };

  const counts = useMemo(() => {
    return ALL_STATUSES.reduce<Record<string, number>>(
      (accumulator, status) => ({ ...accumulator, [status]: orders.filter((order) => order.status === status).length }),
      {}
    );
  }, [orders]);

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-white/5 dark:text-gray-500">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
      </div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white/90">No orders found</h3>
      <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
        Try a different search or filter, or clear the current criteria.
      </p>
    </div>
  );

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Track and manage all customer orders</p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-900/10">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {(["All", ...ALL_STATUSES] as const).map((status) => {
          const active = statusFilter === status;
          const count = status === "All" ? totalOrders : counts[status] ?? 0;
          const label = status === "All" ? "All" : statusDisplayNames[status];

          return (
            <button
              key={status}
              type="button"
              onClick={() => handleFilterChange(status as OrderStatus | "All")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "border-brand-500 bg-brand-500 text-white shadow-sm"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-white/10 dark:bg-white/3 dark:text-gray-400 dark:hover:border-white/20"
              }`}
            >
              {label}
              <span
                className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
                  active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/5 dark:bg-white/3">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-white/5">
          <div className="relative w-full sm:max-w-sm">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search orders or customers"
              disabled={loading}
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 disabled:opacity-50 dark:border-white/10 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500"
            />
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            <span className="font-medium text-gray-700 dark:text-white/90">{loading ? "..." : totalOrders}</span> orders found
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-500" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Loading orders...</p>
            </div>
          </div>
        ) : orders.length === 0 ? (
          renderEmptyState()
        ) : (
          <>
            <div className="hidden md:block">
              <div className="overflow-x-auto">
                <div className="min-w-[820px]">
                  <Table>
                    <TableHeader className="border-b border-gray-100 dark:border-white/5">
                      <TableRow>
                        {["Order", "Customer", "Date", "Items", "Total", "Actions"].map((header) => (
                          <TableCell
                            key={header}
                            isHeader
                            className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                          >
                            {header}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                      {orders.map((order, index) => (
                        <TableRow key={order.id} className="transition-colors hover:bg-gray-50/50 dark:hover:bg-white/2">
                          <TableCell className="px-5 py-4">
                            <div className="min-w-0">
                              <p className="font-mono text-sm font-semibold text-brand-500">{order.id}</p>
                              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{order.uuid}</p>
                            </div>
                          </TableCell>

                          <TableCell className="px-5 py-4">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <AvatarCircle initials={order.customer.avatar} index={index} />
                              <div className="min-w-0">
                                <p className="truncate text-theme-sm font-medium text-gray-800 dark:text-white/90">{order.customer.name}</p>
                                <p className="truncate text-theme-xs text-gray-400 dark:text-gray-500">{order.customer.email}</p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="px-5 py-4 text-theme-sm text-gray-500 dark:text-gray-400">{formatDate(order.date)}</TableCell>

                          <TableCell className="px-5 py-4 text-theme-sm text-gray-500 dark:text-gray-400">
                            {order.items.reduce((sum, item) => sum + item.qty, 0)} items
                          </TableCell>

                          <TableCell className="px-5 py-4 text-theme-sm font-semibold text-gray-700 dark:text-gray-200">
                            {order.total.toFixed(2)}
                          </TableCell>

                          <TableCell className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/admin/orders/${order.uuid}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-800 dark:border-white/10 dark:text-gray-400 dark:hover:bg-white/6 dark:hover:text-white/90"
                              >
                                View
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                </svg>
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(order)}
                                disabled={deletingOrderId === order.id}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/20 dark:text-red-400 dark:hover:bg-red-500/10"
                              >
                                {deletingOrderId === order.id ? (
                                  <>
                                    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2} />
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V2C6.477 2 2 6.477 2 12h2z" />
                                    </svg>
                                    Deleting
                                  </>
                                ) : (
                                  <>
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.913A2.25 2.25 0 0013.41 2.25h-2.82A2.25 2.25 0 008.34 4.5v.913m7.5 0a48.667 48.667 0 00-7.5 0" />
                                    </svg>
                                    Delete
                                  </>
                                )}
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            <div className="grid gap-4 p-4 md:hidden sm:p-5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-200 dark:border-white/5 dark:bg-white/3 dark:hover:border-brand-500/30"
                >
                  <div className="flex items-start gap-3">
                    <AvatarCircle initials={order.customer.avatar} index={0} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900 dark:text-white/90">{order.customer.name}</p>
                          <p className="mt-0.5 font-mono text-xs text-brand-500">{order.id}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:bg-white/5 dark:text-gray-300">
                          #{order.uuid.slice(-6)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                        <span>{formatDate(order.date)}</span>
                        <span className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                        <span>{order.items.reduce((sum, item) => sum + item.qty, 0)} items</span>
                      </div>

                      <p className="mt-1 truncate text-sm text-gray-500 dark:text-gray-400">{order.customer.email}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-gray-50 px-3 py-3 dark:bg-white/3">
                      <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">Total</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white/90">
                        {order.total.toFixed(2)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 px-3 py-3 dark:bg-white/3">
                      <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">Items</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white/90">
                        {order.items.reduce((sum, item) => sum + item.qty, 0)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 dark:border-white/5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-gray-400 dark:text-gray-500">{formatDate(order.date)}</p>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/orders/${order.uuid}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5 sm:flex-none"
                      >
                        View details
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order)}
                        disabled={deletingOrderId === order.id}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/20 dark:text-red-400 dark:hover:bg-red-500/10 sm:flex-none"
                      >
                        {deletingOrderId === order.id ? (
                          <>
                            <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2} />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V2C6.477 2 2 6.477 2 12h2z" />
                            </svg>
                            Deleting
                          </>
                        ) : (
                          "Delete"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 px-4 py-4 sm:px-5 dark:border-white/5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Showing{" "}
                  <span className="font-medium text-gray-700 dark:text-white/90">{totalOrders === 0 ? 0 : (currentPage - 1) * pageSize + 1}</span>{" "}
                  to{" "}
                  <span className="font-medium text-gray-700 dark:text-white/90">{totalOrders === 0 ? 0 : Math.min(currentPage * pageSize, totalOrders)}</span>{" "}
                  of <span className="font-medium text-gray-700 dark:text-white/90">{totalOrders}</span> orders
                </p>
                {totalPages > 1 && (
                  <div className="overflow-x-auto">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={(page) => {
                        if (page >= 1 && page <= totalPages) setCurrentPage(page);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-9999 flex items-center justify-center px-4">
            <button
              type="button"
              aria-label="Close delete confirmation"
              className="absolute inset-0 z-9999 cursor-default bg-black/40"
              onClick={() => setConfirmModal({ isOpen: false, order: null })}
            />
            <div className="relative z-10000 w-full max-w-md rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Confirm delete</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Are you sure you want to delete order <span className="font-mono">{confirmModal.order?.id}</span>? This action cannot be undone.
              </p>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmModal({ isOpen: false, order: null })}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={performDelete}
                  disabled={deletingOrderId === confirmModal.order?.id}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deletingOrderId === confirmModal.order?.id ? (
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2} />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V2C6.477 2 2 6.477 2 12h2z" />
                    </svg>
                  ) : null}
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}