import type { Metadata } from "next";
import { EcommerceMetrics } from "@/components/ecommerce/EcommerceMetrics";
import React from "react";
import MonthlySalesChart from "@/components/ecommerce/MonthlySalesChart";
import StatisticsChart from "@/components/ecommerce/StatisticsChart";
import RecentOrders from "@/components/ecommerce/RecentOrders";
import TopSellingProducts from "@/components/ecommerce/TopSellingProducts";

export const metadata: Metadata = {
  title:
    "Baskit Admin Dashboard",
  description: "This is Baskit Admin Dashboard",
};

export default function Ecommerce() {
  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <EcommerceMetrics />

      {/* Charts Row - Sales Chart & Top Products */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 h-full">
          <StatisticsChart />
        </div>
        <div className="col-span-12 lg:col-span-4 h-full">
          <TopSellingProducts />
        </div>
      </div>

      {/* Recent Orders */}
      <RecentOrders />
    </div>
  );
}
