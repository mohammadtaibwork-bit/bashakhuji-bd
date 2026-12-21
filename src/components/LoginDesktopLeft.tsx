"use client";

import React from "react";
import { motion } from "framer-motion";

const pills = ["Verified listings", "Map-based search", "Direct owner contact"];

export const LoginDesktopLeft: React.FC = () => {
  return (
    <div className="hidden lg:flex lg:w-1/2 bg-[#E3ECF8] flex-col justify-between pt-12 px-14 overflow-hidden relative select-none">
      {/* Top Mini Brand Logo */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45 }}
        className="flex items-center gap-2.5"
      >
        <svg width="34" height="30" viewBox="0 0 80 72" fill="none">
          <path d="M12 32L40 10L68 32" stroke="#1877F2" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 27V56C20 58.2 21.8 60 24 60H56C58.2 60 60 58.2 60 56V27" stroke="#1877F2" strokeWidth="7" strokeLinecap="round" />
          <rect x="34" y="42" width="12" height="18" rx="2" stroke="#1877F2" strokeWidth="5" />
        </svg>
        <span className="text-2xl font-extrabold tracking-tight text-[#1E3A8A]">
          Basha<span className="text-[#1877F2]">Khuji</span>
        </span>
      </motion.div>

      {/* Center Headline & Interactive Feature Pills */}
      <div className="my-auto max-w-md space-y-5 z-10">
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-4xl xl:text-[42px] font-extrabold text-[#1E293B] leading-[1.18]"
        >
          Find your next home or mess, without the hassle.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-sm text-[#475569] leading-relaxed"
        >
          Search rooms, flats and mess seats near you, compare them side by side and talk to owners directly.
        </motion.p>

        <div className="flex flex-wrap gap-2.5 pt-2">
          {pills.map((pill, idx) => (
            <motion.span
              key={pill}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + idx * 0.08 }}
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="bg-white/95 text-[#1E293B] text-xs font-semibold px-4 py-2 rounded-full shadow-xs cursor-pointer"
            >
              {pill}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Bottom Exact Desktop Illustration (Buildings + Dark Navy House + Trees) */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.65 }}
        className="w-full -mx-6"
      >
        <svg viewBox="0 0 540 165" fill="none" className="w-full h-auto block">
          {/* Left Light Blue Apartment Buildings */}
          <rect x="35" y="42" width="68" height="110" rx="3" fill="#B6CDF0" />
          <rect x="46" y="54" width="18" height="20" fill="#E3ECF8" />
          <rect x="74" y="54" width="18" height="20" fill="#E3ECF8" />
          <rect x="46" y="84" width="18" height="20" fill="#E3ECF8" />
          <rect x="74" y="84" width="18" height="20" fill="#E3ECF8" />
          <rect x="46" y="114" width="18" height="20" fill="#E3ECF8" />
          <rect x="74" y="114" width="18" height="20" fill="#E3ECF8" />

          <rect x="115" y="68" width="64" height="84" rx="3" fill="#B6CDF0" />
          <rect x="125" y="78" width="17" height="18" fill="#E3ECF8" />
          <rect x="152" y="78" width="17" height="18" fill="#E3ECF8" />
          <rect x="125" y="106" width="17" height="18" fill="#E3ECF8" />
          <rect x="152" y="106" width="17" height="18" fill="#E3ECF8" />

          {/* Center House with Dark Navy Roof & Royal Blue Body */}
          <path d="M188 76L275 30L362 76H188Z" fill="#0F294A" />
          <circle cx="275" cy="58" r="7" fill="#E3ECF8" />
          <rect x="202" y="76" width="146" height="76" fill="#1D5BD6" />
          <rect x="218" y="94" width="24" height="22" rx="2" fill="#E3ECF8" />
          <path d="M261 152V112C261 106.5 265.5 102 271 102H279C284.5 102 289 106.5 289 112V152H261Z" fill="#E3ECF8" />
          <rect x="308" y="94" width="24" height="22" rx="2" fill="#E3ECF8" />

          {/* Right Light Blue Building */}
          <rect x="374" y="45" width="66" height="107" rx="3" fill="#B6CDF0" />
          <rect x="385" y="57" width="17" height="20" fill="#E3ECF8" />
          <rect x="412" y="57" width="17" height="20" fill="#E3ECF8" />
          <rect x="385" y="87" width="17" height="20" fill="#E3ECF8" />
          <rect x="412" y="87" width="17" height="20" fill="#E3ECF8" />
          <rect x="385" y="117" width="17" height="20" fill="#E3ECF8" />
          <rect x="412" y="117" width="17" height="20" fill="#E3ECF8" />

          {/* Green Trees & Trunks */}
          <rect x="24" y="140" width="4" height="12" fill="#0F294A" />
          <circle cx="26" cy="130" r="14" fill="#3B8258" />
          <rect x="182" y="142" width="4" height="10" fill="#0F294A" />
          <circle cx="184" cy="133" r="12" fill="#3B8258" />
          <rect x="360" y="143" width="3" height="9" fill="#0F294A" />
          <circle cx="361" cy="136" r="10" fill="#3B8258" />

          {/* Ground Strip */}
          <rect x="0" y="152" width="540" height="13" fill="#CBDDF6" />
        </svg>
      </motion.div>
    </div>
  );
};
