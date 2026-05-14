"use client";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { notificationsApi, type AdminNotification } from "@/api/notifications";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setIsLoading(true);
        setLoadError(null);

        const response = await notificationsApi.getNotifications();
        setNotifications(response?.data ?? []);
      } catch (error) {
        console.error("Error loading notifications:", error);
        setNotifications([]);
        setLoadError("Failed to load notifications.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );

  const visibleNotifications = useMemo(() => {
    return [...notifications]
      .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
      .slice(0, 5);
  }, [notifications]);

  const formatRelativeTime = (value: string) => {
    const time = new Date(value).getTime();
    if (Number.isNaN(time)) {
      return "Just now";
    }

    const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000));
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
    return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  function toggleDropdown() {
    setIsOpen((current) => !current);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  const handleClick = () => {
    toggleDropdown();
  };

  const renderNotificationAvatar = (notification: AdminNotification) => {
    const label = notification.title?.trim() || notification.type || "N";
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
        {label
          .split(" ")
          .filter(Boolean)
          .map((word) => word[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()}
      </span>
    );
  };

  return (
    <div className="relative">
      <button
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
        onClick={handleClick}
        aria-label="Notifications"
      >
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0.5 z-10 inline-flex min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
        <svg
          className="fill-current"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M10.75 2.29248C10.75 1.87827 10.4143 1.54248 10 1.54248C9.58583 1.54248 9.25004 1.87827 9.25004 2.29248V2.83613C6.08266 3.20733 3.62504 5.9004 3.62504 9.16748V14.4591H3.33337C2.91916 14.4591 2.58337 14.7949 2.58337 15.2091C2.58337 15.6234 2.91916 15.9591 3.33337 15.9591H4.37504H15.625H16.6667C17.0809 15.9591 17.4167 15.6234 17.4167 15.2091C17.4167 14.7949 17.0809 14.4591 16.6667 14.4591H16.375V9.16748C16.375 5.9004 13.9174 3.20733 10.75 2.83613V2.29248ZM14.875 14.4591V9.16748C14.875 6.47509 12.6924 4.29248 10 4.29248C7.30765 4.29248 5.12504 6.47509 5.12504 9.16748V14.4591H14.875ZM8.00004 17.7085C8.00004 18.1228 8.33583 18.4585 8.75004 18.4585H11.25C11.6643 18.4585 12 18.1228 12 17.7085C12 17.2943 11.6643 16.9585 11.25 16.9585H8.75004C8.33583 16.9585 8.00004 17.2943 8.00004 17.7085Z"
            fill="currentColor"
          />
        </svg>
      </button>
      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-[17px] flex max-h-[520px] w-[350px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark sm:w-[361px]"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Notifications</h5>
            <p className="text-xs text-gray-500 dark:text-gray-400">{unreadCount} unread</p>
          </div>
          <button
            onClick={toggleDropdown}
            className="text-gray-500 transition dropdown-toggle dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            aria-label="Close notifications"
          >
            <svg
              className="fill-current"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M6.21967 7.28131C5.92678 6.98841 5.92678 6.51354 6.21967 6.22065C6.51256 5.92775 6.98744 5.92775 7.28033 6.22065L11.999 10.9393L16.7176 6.22078C17.0105 5.92789 17.4854 5.92788 17.7782 6.22078C18.0711 6.51367 18.0711 6.98855 17.7782 7.28144L13.0597 12L17.7782 16.7186C18.0711 17.0115 18.0711 17.4863 17.7782 17.7792C17.4854 18.0721 17.0105 18.0721 16.7176 17.7792L11.999 13.0607L7.28033 17.7794C6.98744 18.0722 6.51256 18.0722 6.21967 17.7794C5.92678 17.4865 5.92678 17.0116 6.21967 16.7187L10.9384 12L6.21967 7.28131Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center text-sm text-gray-500 dark:text-gray-400">
              Loading notifications...
            </div>
          ) : loadError ? (
            <div className="flex h-64 items-center justify-center px-4 text-center text-sm text-red-500 dark:text-red-400">
              {loadError}
            </div>
          ) : visibleNotifications.length === 0 ? (
            <div className="flex h-64 items-center justify-center px-4 text-center">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">No notifications yet</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">New notifications will appear here.</p>
              </div>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {visibleNotifications.map((notification) => (
                <li key={notification.id}>
                  <DropdownItem
                    onItemClick={closeDropdown}
                    href="/admin/notifications"
                    className={`flex gap-3 rounded-xl border p-3 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 ${notification.read
                      ? "border-gray-100 dark:border-gray-800"
                      : "border-brand-100 bg-brand-50/40 dark:border-brand-500/20 dark:bg-brand-500/10"
                      }`}
                  >
                    {renderNotificationAvatar(notification)}

                    <span className="min-w-0 flex-1">
                      <span className="mb-1 block text-sm text-gray-500 dark:text-gray-400">
                        <span className="font-medium text-gray-800 dark:text-white/90">{notification.title}</span>
                      </span>

                      {/* <span className="line-clamp-2 block text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {notification.message}
                      </span> */}

                      {/* <span className="mt-2 flex items-center gap-2 text-[11px] text-gray-400 dark:text-gray-500">
                        <span>{notification.type}</span>
                        {notification.data?.order_number ? (
                          <>
                            <span className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                            <span>{notification.data.order_number}</span>
                          </>
                        ) : null}
                        <span className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                        <span>{formatRelativeTime(notification.created_at)}</span>
                      </span> */}
                    </span>
                  </DropdownItem>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Link
          href="/admin/notifications"
          onClick={closeDropdown}
          className="mt-3 block rounded-lg border border-gray-300 bg-white px-4 py-2 text-center text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          View All Notifications
        </Link>
      </Dropdown>
    </div>
  );
}
