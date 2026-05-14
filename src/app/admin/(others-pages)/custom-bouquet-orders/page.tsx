"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Pagination from "@/components/tables/Pagination";
import Badge from "@/components/ui/badge/Badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { customBouquetApi, CustomBouquetOrder, CustomBouquetStatus } from "@/api/customBouquet";
import { customBouquetStatusColors, customBouquetStatusDisplayNames } from "./data";

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeStatus(value: string): CustomBouquetStatus {
  const status = value.toLowerCase() as CustomBouquetStatus;
  return ["pending", "approved", "rejected", "canceled", "processing", "out_for_delivery", "delivered", "failed"].includes(status) ? status : "pending";
}

function normalizeImages(images: CustomBouquetOrder["image_urls"]) {
  if (!images) return [];
  if (Array.isArray(images)) return images;

  try {
    const parsed = JSON.parse(images);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CustomBouquetOrdersPage() {
  const [orders, setOrders] = useState<CustomBouquetOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CustomBouquetStatus | "All">("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await customBouquetApi.getCustomBouquets({
        page: currentPage,
        per_page: 10,
        search: debouncedSearch || undefined,
        status: statusFilter === "All" ? undefined : statusFilter,
      });

      if (response.success && response.data) {
        setOrders(response.data.data || []);
        setCurrentPage(response.data.current_page || 1);
        setTotalPages(response.data.last_page || 1);
        setTotalOrders(response.data.total || 0);
      } else {
        setOrders([]);
        setTotalPages(1);
        setTotalOrders(0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch custom bouquet orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders, refreshIndex]);

  const counts = useMemo(() => {
    return orders.reduce<Record<string, number>>((acc, order) => {
      const status = normalizeStatus(order.status);
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});
  }, [orders]);

  const handleQuickAction = async (id: string, action: "approve" | "reject") => {
    try {
      setActionLoadingId(id);
      if (action === "approve") {
        await customBouquetApi.approveCustomBouquet(id);
      } else {
        await customBouquetApi.rejectCustomBouquet(id);
      }
      setRefreshIndex((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action} bouquet order`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const statusTabs: Array<CustomBouquetStatus | "All"> = ["All", "pending", "approved", "processing", "out_for_delivery", "delivered", "failed", "rejected", "canceled"];

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Custom Bouquet Orders</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Review quote requests, approve orders, and manage bouquet status.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-900/10">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {statusTabs.map((status) => {
          const active = statusFilter === status;
          const count = status === "All" ? totalOrders : counts[status] ?? 0;
          return (
            <button
              key={status}
              onClick={() => {
                setStatusFilter(status);
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-400"
              }`}
            >
              {status === "All" ? "All" : customBouquetStatusDisplayNames[status]}
              <span className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold ${active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.05]">
          <div className="relative w-full sm:max-w-sm">
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
            </svg>
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search request ID, name, phone…"
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/90 dark:placeholder:text-gray-500"
            />
          </div>

          <p className="shrink-0 text-sm text-gray-500 dark:text-gray-400">
            <span className="font-medium text-gray-700 dark:text-white/90">{loading ? "..." : orders.length}</span> orders on this page
          </p>
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center text-gray-500">Loading custom bouquet orders...</div>
        ) : orders.length === 0 ? (
          <div className="px-5 py-12 text-center text-gray-500">No custom bouquet orders found.</div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    {['Request', 'Customer', 'Delivery', 'Images', 'Date', 'Status', 'Actions'].map((header) => (
                      <TableCell key={header} isHeader className="px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                        {header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {orders.map((order) => {
                    const images = normalizeImages(order.image_urls);
                    const status = normalizeStatus(order.status);

                    return (
                      <TableRow key={order.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.02] transition-colors">
                        <TableCell className="px-5 py-4">
                          <div>
                            <p className="font-mono text-sm font-semibold text-brand-500">{order.request_id}</p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{order.delivery_type || 'N/A'}</p>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div>
                            <p className="text-sm font-medium text-gray-800 dark:text-white/90">{order.recipient_name || 'Guest'}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{order.recipient_email || order.recipient_phone || '—'}</p>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400">
                          <div className="space-y-1">
                            <p>{formatDate(order.delivery_date)}</p>
                            <p className="text-xs">{order.delivery_time || 'Any time'}</p>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {images.length} image{images.length === 1 ? '' : 's'}
                        </TableCell>
                        <TableCell className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(order.created_at)}</TableCell>
                        <TableCell className="px-5 py-4">
                          <Badge size="sm" color={customBouquetStatusColors[status]}>
                            {customBouquetStatusDisplayNames[status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Link href={`/admin/custom-bouquet-orders/${order.id}`} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-400 dark:hover:bg-white/[0.06]">
                              View
                            </Link>
                            {status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleQuickAction(String(order.id), 'approve')}
                                  disabled={actionLoadingId === String(order.id)}
                                  className="rounded-lg border border-green-200 px-3 py-1.5 text-xs font-medium text-green-600 hover:bg-green-50 disabled:opacity-60 dark:border-green-900/30 dark:text-green-400 dark:hover:bg-green-900/10"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleQuickAction(String(order.id), 'reject')}
                                  disabled={actionLoadingId === String(order.id)}
                                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/10"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-4 p-4 md:hidden">
              {orders.map((order) => {
                const images = normalizeImages(order.image_urls);
                const status = normalizeStatus(order.status);

                return (
                  <div key={order.id} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm font-semibold text-brand-500">{order.request_id}</p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{order.recipient_name || 'Guest'}</p>
                      </div>
                      <Badge size="sm" color={customBouquetStatusColors[status]}>
                        {customBouquetStatusDisplayNames[status]}
                      </Badge>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <div>
                        <span className="block font-medium text-gray-700 dark:text-gray-300">Delivery</span>
                        <span>{order.delivery_type || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="block font-medium text-gray-700 dark:text-gray-300">Images</span>
                        <span>{images.length}</span>
                      </div>
                      <div>
                        <span className="block font-medium text-gray-700 dark:text-gray-300">Date</span>
                        <span>{formatDate(order.created_at)}</span>
                      </div>
                      <div>
                        <span className="block font-medium text-gray-700 dark:text-gray-300">Time</span>
                        <span>{order.delivery_time || 'Any time'}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Link href={`/admin/custom-bouquet-orders/${order.id}`} className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-700 dark:border-white/10 dark:text-gray-300">
                        View
                      </Link>
                      {status === 'pending' && (
                        <button
                          onClick={() => handleQuickAction(String(order.id), 'approve')}
                          disabled={actionLoadingId === String(order.id)}
                          className="flex-1 rounded-lg bg-brand-500 px-3 py-2 text-xs font-medium text-white disabled:opacity-60"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-gray-100 px-5 py-4 dark:border-white/[0.05]">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Total: <span className="font-medium text-gray-700 dark:text-white/90">{totalOrders}</span> custom bouquet orders
          </p>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>
    </div>
  );
}
