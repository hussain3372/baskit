"use client";

import React, { useEffect, useMemo, useState } from "react";
import Badge from "@/components/ui/badge/Badge";
import Pagination from "@/components/tables/Pagination";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { AdminNotification, notificationsApi } from "@/api/notifications";

const ITEMS_PER_PAGE = 10;

const getStatusColor = (status: string): "success" | "warning" | "error" | "info" | "light" => {
  const normalized = status.toUpperCase();

  if (normalized === "SENT" || normalized === "DELIVERED") {
    return "success";
  }

  if (normalized === "FAILED" || normalized === "ERROR") {
    return "error";
  }

  if (normalized === "PENDING" || normalized === "QUEUED") {
    return "warning";
  }

  return "info";
};

const formatDateTime = (value: string | null | undefined): string => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      setPageError("");

      const response = await notificationsApi.getNotifications();
      setNotifications(response?.data || []);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setNotifications([]);
      setPageError("Failed to load notifications.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return notifications;
    }

    return notifications.filter((item) => {
      const orderNumber = typeof item.data?.order_number === "string" ? item.data.order_number : "";

      return (
        item.title.toLowerCase().includes(keyword) ||
        item.message.toLowerCase().includes(keyword) ||
        item.type.toLowerCase().includes(keyword) ||
        item.status.toLowerCase().includes(keyword) ||
        orderNumber.toLowerCase().includes(keyword)
      );
    });
  }, [notifications, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this notification?")) {
      return;
    }

    try {
      setIsDeleting(id);
      setPageError("");
      await notificationsApi.deleteNotification(id);
      setNotifications((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Error deleting notification:", error);
      setPageError("Failed to delete notification.");
    } finally {
      setIsDeleting(null);
    }
  };

  const unreadCount = notifications.filter((item) => !item.read).length;
  const firstItem = filtered.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const lastItem = Math.min(currentPage * ITEMS_PER_PAGE, filtered.length);

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Admin notifications from API with secure bearer token requests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge size="sm" color="info">Total: {notifications.length}</Badge>
          <Badge size="sm" color={unreadCount > 0 ? "warning" : "success"}>
            Unread: {unreadCount}
          </Badge>
          <button
            onClick={fetchNotifications}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
          >
            Refresh
          </button>
        </div>
      </div>

      {pageError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          {pageError}
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/5 dark:bg-white/3">
        <div className="border-b border-gray-100 px-5 py-4 dark:border-white/5">
          {/* <div className="relative w-full sm:max-w-sm">
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
            </svg>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search notifications"
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500 dark:border-white/10 dark:bg-white/3 dark:text-white/90 dark:placeholder:text-gray-500"
            />
          </div> */}
        </div>

        {isLoading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Loading notifications...
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex min-h-[40vh] items-center justify-center px-4">
            <div className="max-w-sm text-center">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">No notifications found</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">No records match your current search.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="hidden max-w-full overflow-x-auto md:block">
              <div className="min-w-[1120px]">
                <Table>
                  <TableHeader className="border-b border-gray-100 dark:border-white/5">
                    <TableRow>
                      {["Title", "Message","Order #", "Created", "Actions"].map((header) => (
                        <TableCell key={header} isHeader className="px-5 py-3 text-left text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                          {header}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                    {paginated.map((item) => {
                      const orderNumber = typeof item.data?.order_number === "string" ? item.data.order_number : "-";

                      return (
                        <TableRow key={item.id} className="hover:bg-gray-50/60 dark:hover:bg-white/2">
                          <TableCell className="px-5 py-4">
                            <p className="text-sm font-medium text-gray-800 dark:text-white/90">{item.title}</p>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">
                            <p className="line-clamp-2 max-w-[350px]">{item.message}</p>
                          </TableCell>
                          {/* <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">{item.type}</TableCell> */}
                          {/* <TableCell className="px-5 py-4">
                            <Badge size="sm" color={getStatusColor(item.status)}>{item.status}</Badge>
                          </TableCell> */}
                          <TableCell className="px-5 py-4 text-xs font-mono text-gray-600 dark:text-gray-400">{orderNumber}</TableCell>
                          {/* <TableCell className="px-5 py-4">
                            <Badge size="sm" color={item.read ? "success" : "warning"}>{item.read ? "Read" : "Unread"}</Badge>
                          </TableCell> */}
                          <TableCell className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">{formatDateTime(item.created_at)}</TableCell>
                          <TableCell className="px-5 py-4">
                            <button
                              onClick={() => handleDelete(item.id)}
                              disabled={isDeleting === item.id}
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                            >
                              {isDeleting === item.id ? "Deleting..." : "Delete"}
                            </button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="grid gap-4 p-4 md:hidden">
              {paginated.map((item) => {
                const orderNumber = typeof item.data?.order_number === "string" ? item.data.order_number : "-";

                return (
                  <div key={item.id} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/5 dark:bg-white/3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{item.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Order: {orderNumber}</p>
                      </div>
                      <Badge size="sm" color={item.read ? "success" : "warning"}>{item.read ? "Read" : "Unread"}</Badge>
                    </div>

                    <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{item.message}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Badge size="sm" color="light">{item.type}</Badge>
                      <Badge size="sm" color={getStatusColor(item.status)}>{item.status}</Badge>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400">{formatDateTime(item.created_at)}</p>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={isDeleting === item.id}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                      >
                        {isDeleting === item.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-100 px-4 py-4 dark:border-white/5 sm:px-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Showing <span className="font-medium text-gray-700 dark:text-white/90">{firstItem}</span> to <span className="font-medium text-gray-700 dark:text-white/90">{lastItem}</span> of <span className="font-medium text-gray-700 dark:text-white/90">{filtered.length}</span> notifications
                </p>
                <div className="overflow-x-auto">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => page >= 1 && page <= totalPages && setCurrentPage(page)}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
