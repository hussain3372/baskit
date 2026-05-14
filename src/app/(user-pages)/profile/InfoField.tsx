"use client";

import React from "react";

type InfoFieldProps = {
  label: string;
  value: string;
  icon: React.ReactNode;
  isEditing?: boolean;
  inputValue?: string;
  onChange?: (value: string) => void;
   type?: string;
};

const InfoField = ({
  label,
  value,
  icon,
  isEditing = false,
  inputValue = "",
  type = "text",
  onChange,
}: InfoFieldProps) => {
  return (
    <div className="flex items-start justify-between gap-4 px-0 py-4 sm:px-0 sm:py-3">
      <div className="min-w-0">
        <p className="text-[15px] leading-[22px] text-[#4A443C]">{label}</p>

        {isEditing ? (
          <input
           type={type}
            value={inputValue}
            onChange={(e) => onChange?.(e.target.value)}
             onClick={(e) => { // 👈 add this
              if (type === "date" && typeof e.currentTarget.showPicker === "function") {
                e.currentTarget.showPicker();
              }
            }}
            className="mt-1 w-full max-w-[220px] border-b border-[#D8D1C4] bg-transparent pb-1 text-[16px] text-[#7B7469] outline-none"
          />
        ) : (
          <p className="mt-1 text-[16px] leading-[22px] text-[#7B7469]">
            {value || "-"}
          </p>
        )}
      </div>

      <div className="mr-2 mt-[2px] shrink-0 text-[#70695E]">{icon}</div>
    </div>
  );
};

export default InfoField;