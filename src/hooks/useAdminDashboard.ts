"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/api/dashboard";
import { dashboardQueryKeys } from "@/api/dashboard/queryKeys";
import type { DashboardData } from "@/api/dashboard";

const DEFAULT_DASHBOARD_DATA: DashboardData = {
  key_statistics: {
    total_products: 0,
    total_orders: 0,
    total_users: 0,
    current_week_orders: 0,
    last_week_orders: 0,
  },
  product_stats: {
    total: 0,
    active: 0,
    inactive: 0,
    featured: 0,
    total_sold: 0,
  },
  order_status_breakdown: [],
  order_time_stats: {
    today: 0,
    this_month: 0,
    this_year: 0,
    total_revenue_today: "0",
    total_revenue_month: "0",
    total_revenue_year: "0",
  },
  top_selling_products: [],
  recent_orders: [],
};

export function useAdminDashboard(enabled = true) {
  const query = useQuery({
    queryKey: dashboardQueryKeys.all,
    queryFn: async () => {
      const response = await dashboardApi.getDashboard();
      return response?.data ?? DEFAULT_DASHBOARD_DATA;
    },
    enabled,
    staleTime: 1 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  return {
    data: query.data ?? DEFAULT_DASHBOARD_DATA,
    isLoading: query.isPending,
    isFetching: query.isFetching,
    error: query.error,
    isError: query.isError,
    refetch: query.refetch,
  };
}
