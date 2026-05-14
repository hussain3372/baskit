"use client";
import React, { useMemo } from "react";
import Badge from "../ui/badge/Badge";
import { ArrowDownIcon, ArrowUpIcon, BoxIconLine, GroupIcon } from "@/icons";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export const EcommerceMetrics = () => {
  const { data, isLoading, isError } = useAdminDashboard();

  const cards = useMemo(
    () => [
      {
        label: "Total Products",
        value: formatNumber(data.key_statistics.total_products),
        icon: <BoxIconLine className="text-gray-800 dark:text-white/90" />,
        trend: (
          <Badge color="success">
            <ArrowUpIcon />
            Live
          </Badge>
        ),
      },
      {
        label: "Total Orders (This Week)",
        value: formatNumber(data.key_statistics.current_week_orders),
        icon: <BoxIconLine className="text-gray-800 dark:text-white/90" />,
        trend: (
          <Badge
            color={
              data.key_statistics.current_week_orders >= data.key_statistics.last_week_orders
                ? "success"
                : "error"
            }
          >
            {data.key_statistics.current_week_orders >= data.key_statistics.last_week_orders ? (
              <ArrowUpIcon />
            ) : (
              <ArrowDownIcon className="text-error-500" />
            )}
            vs Last Week
          </Badge>
        ),
      },
      {
        label: "Total Users Signup",
        value: formatNumber(data.key_statistics.total_users),
        icon: <GroupIcon className="text-gray-800 size-6 dark:text-white/90" />,
        trend: (
          <Badge color={isError ? "error" : "success"}>
            {isError ? <ArrowDownIcon className="text-error-500" /> : <ArrowUpIcon />}
            {isError ? "N/A" : "Live"}
          </Badge>
        ),
      },
    ],
    [data, isError]
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 md:gap-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
        >
          <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
            {card.icon}
          </div>

          <div className="flex items-end justify-between mt-5">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">{card.label}</span>
              <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                {isLoading ? "Loading..." : card.value}
              </h4>
            </div>
            {card.trend}
          </div>
        </div>
      ))}
    </div>
  );
};
