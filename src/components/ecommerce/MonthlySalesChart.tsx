"use client";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { MoreDotIcon } from "@/icons";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { useMemo, useState } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { useQuery } from "@tanstack/react-query";
import { dashboardQueryKeys } from "@/api/dashboard/queryKeys";
import { dashboardApi } from "@/api/dashboard";
import type { DashboardTimelineTimeframe } from "@/api/dashboard";

// Dynamically import the ReactApexChart component
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export default function MonthlySalesChart() {
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<DashboardTimelineTimeframe>("today");

  const { data: timeline, isLoading } = useQuery({
    queryKey: dashboardQueryKeys.orderTimeline(selectedTimeframe),
    queryFn: async () => {
      const response = await dashboardApi.getOrderTimeline(selectedTimeframe);
      return response.data ?? [];
    },
  });

  const categories = useMemo(
    () => (timeline && timeline.length > 0 ? timeline.map((point) => point.label) : []),
    [timeline]
  );

  const ordersSeries = useMemo(
    () => (timeline && timeline.length > 0 ? timeline.map((point) => point.orders) : []),
    [timeline]
  );

  const options: ApexOptions = {
    colors: ["#465fff"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "bar",
      height: 180,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "39%",
        borderRadius: 5,
        borderRadiusApplication: "end",
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 4,
      colors: ["transparent"],
    },
    xaxis: {
      categories,
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "left",
      fontFamily: "Outfit",
    },
    yaxis: {
      title: {
        text: undefined,
      },
    },
    grid: {
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    fill: {
      opacity: 1,
    },

    tooltip: {
      x: {
        show: false,
      },
      y: {
        formatter: (val: number) => `${val}`,
      },
    },
  };
  const series = [
    {
      name: "Orders",
      data: ordersSeries,
    },
  ];
  const [isOpen, setIsOpen] = useState(false);

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  function selectTimeframe(timeframe: DashboardTimelineTimeframe) {
    setSelectedTimeframe(timeframe);
    closeDropdown();
  }

  const timeframeLabelMap: Record<DashboardTimelineTimeframe, string> = {
    today: "Today",
    week: "Week",
    month: "Month",
    year: "Year",
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Monthly Sales
        </h3>

        <div className="relative inline-block text-right">
          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
            {timeframeLabelMap[selectedTimeframe]}
          </p>
          <button onClick={toggleDropdown} className="dropdown-toggle">
            <MoreDotIcon className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-300" />
          </button>
          <Dropdown
            isOpen={isOpen}
            onClose={closeDropdown}
            className="w-40 p-2"
          >
            <DropdownItem
              onItemClick={() => selectTimeframe("today")}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Today
            </DropdownItem>
            <DropdownItem
              onItemClick={() => selectTimeframe("week")}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Week
            </DropdownItem>
            <DropdownItem
              onItemClick={() => selectTimeframe("month")}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Month
            </DropdownItem>
            <DropdownItem
              onItemClick={() => selectTimeframe("year")}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Year
            </DropdownItem>
          </Dropdown>
        </div>
      </div>

      {isLoading && (
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Loading order timeline...</p>
      )}

      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="-ml-5 min-w-[650px] xl:min-w-full pl-2">
          <ReactApexChart
            options={options}
            series={series}
            type="bar"
            height={180}
          />
        </div>
      </div>
    </div>
  );
}
