import React, { useState } from "react";
import type { DashboardTimelineTimeframe } from "@/api/dashboard";

interface ChartTabProps {
  value?: DashboardTimelineTimeframe;
  onChange?: (value: DashboardTimelineTimeframe) => void;
}

const tabItems: Array<{ label: string; value: DashboardTimelineTimeframe }> = [
  { label: "Today", value: "today" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Year", value: "year" },
];

const ChartTab: React.FC<ChartTabProps> = ({ value, onChange }) => {
  const [internalSelected, setInternalSelected] =
    useState<DashboardTimelineTimeframe>("today");
  const selected = value ?? internalSelected;

  const handleChange = (nextValue: DashboardTimelineTimeframe) => {
    setInternalSelected(nextValue);
    onChange?.(nextValue);
  };

  const getButtonClass = (option: DashboardTimelineTimeframe) =>
    selected === option
      ? "shadow-theme-xs text-gray-900 dark:text-white bg-white dark:bg-gray-800"
      : "text-gray-500 dark:text-gray-400";

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
      {tabItems.map((item) => (
        <button
          key={item.value}
          onClick={() => handleChange(item.value)}
          className={`px-3 py-2 font-medium w-full rounded-md text-theme-sm hover:text-gray-900 dark:hover:text-white ${getButtonClass(
            item.value
          )}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

export default ChartTab;
