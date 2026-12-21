"use client";

import React from "react";

export const BrandLogo: React.FC<{ size?: "sm" | "lg" }> = ({ size = "lg" }) => {
  const isLarge = size === "lg";
  return (
    <div className="flex flex-col items-center select-none">
      {/* Clean House + Search Glass SVG Icon */}
      <svg
        width={isLarge ? 76 : 36}
        height={isLarge ? 68 : 32}
        viewBox="0 0 80 72"
        fill="none"
        xmlns="http://w3.org"
        className="mb-1"
      >
        <path
          d="M12 32L40 10L68 32"
          stroke="#1877F2"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20 27V56C20 58.2091 21.7909 60 24 60H38"
          stroke="#1877F2"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle
          cx="47"
          cy="43"
          r="11"
          stroke="#1877F2"
          strokeWidth="6"
          fill="#E7F3FF"
        />
        <path
          d="M55 51L64 60"
          stroke="#1877F2"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Basha (Blue) + Khuji (Green) */}
      <div className={isLarge ? "text-3xl md:text-4xl font-extrabold tracking-tight" : "text-xl font-extrabold tracking-tight"}>
        <span className="text-[#1877F2]">Basha</span>
        <span className="text-[#109E4E]">Khuji</span>
      </div>
      <p className={isLarge ? "text-xs md:text-sm font-bold text-[#1C1E21] mt-0.5" : "text-[10px] font-semibold text-[#65676B]"}>
        Find Home &amp; Mess
      </p>
    </div>
  );
};
