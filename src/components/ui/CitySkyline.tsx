"use client";

import React from "react";
import { motion } from "framer-motion";

export const CitySkyline: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 45 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.75, ease: "easeOut" }}
    className="w-full overflow-hidden pointer-events-none select-none"
  >
    <svg
      viewBox="0 0 1200 220"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://w3.org"
      className="w-full h-44 sm:h-52 md:h-64 lg:h-72 block"
    >
      {/* Background Light Blue Buildings */}
      <rect x="20" y="90" width="65" height="110" rx="3" fill="#93C5FD" />
      <rect x="190" y="95" width="75" height="105" rx="3" fill="#60A5FA" />
      <rect x="360" y="80" width="70" height="120" rx="3" fill="#93C5FD" />
      <rect x="540" y="90" width="80" height="110" rx="3" fill="#60A5FA" />
      <rect x="720" y="75" width="75" height="125" rx="3" fill="#93C5FD" />
      <rect x="910" y="88" width="85" height="112" rx="3" fill="#60A5FA" />
      <rect x="1095" y="82" width="80" height="118" rx="3" fill="#93C5FD" />

      {/* Foreground Royal Blue Towers */}
      <path d="M95 200V65L125 35L155 65V200H95Z" fill="#2563EB" />
      <rect x="122" y="15" width="6" height="22" fill="#2563EB" />
      <rect x="108" y="80" width="12" height="14" rx="1" fill="#BFDBFE" />
      <rect x="130" y="80" width="12" height="14" rx="1" fill="#BFDBFE" />

      <rect x="275" y="105" width="75" height="95" rx="3" fill="#1D4ED8" />
      <rect x="290" y="120" width="14" height="12" fill="#93C5FD" />
      <rect x="320" y="120" width="14" height="12" fill="#93C5FD" />

      <rect x="445" y="70" width="70" height="130" rx="3" fill="#1E40AF" />
      <rect x="460" y="88" width="12" height="16" fill="#60A5FA" />
      <rect x="488" y="88" width="12" height="16" fill="#60A5FA" />

      <path d="M635 200V55L665 25L695 55V200H635Z" fill="#2563EB" />
      <rect x="662" y="8" width="6" height="20" fill="#2563EB" />

      <rect x="810" y="95" width="85" height="105" rx="3" fill="#1D4ED8" />
      <rect x="830" y="112" width="14" height="12" fill="#93C5FD" />
      <rect x="860" y="112" width="14" height="12" fill="#93C5FD" />

      <path d="M1005 200V60L1035 30L1065 60V200H1005Z" fill="#1E40AF" />
      <rect x="1032" y="12" width="6" height="20" fill="#1E40AF" />

      {/* Gentle Breeze Swaying Trees */}
      <motion.g
        animate={{ y: [0, -2, 0] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
      >
        <circle cx="30" cy="190" r="22" fill="#22C55E" />
        <circle cx="75" cy="194" r="18" fill="#16A34A" />
        <circle cx="170" cy="192" r="20" fill="#22C55E" />
        <circle cx="240" cy="190" r="22" fill="#15803D" />
        <circle cx="355" cy="193" r="19" fill="#22C55E" />
        <circle cx="425" cy="190" r="22" fill="#16A34A" />
        <circle cx="530" cy="192" r="21" fill="#22C55E" />
        <circle cx="615" cy="190" r="23" fill="#15803D" />
        <circle cx="715" cy="193" r="20" fill="#22C55E" />
        <circle cx="795" cy="190" r="22" fill="#16A34A" />
        <circle cx="900" cy="192" r="21" fill="#22C55E" />
        <circle cx="985" cy="190" r="23" fill="#15803D" />
        <circle cx="1085" cy="193" r="20" fill="#22C55E" />
        <circle cx="1165" cy="190" r="24" fill="#16A34A" />
      </motion.g>

      {/* Ground Base */}
      <rect x="0" y="196" width="1200" height="24" fill="#DBEAFE" />
    </svg>
  </motion.div>
);
