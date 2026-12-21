"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  CheckCircle2,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  X,
  AlertCircle,
  Home,
} from "lucide-react";
import { TactileButton, InteractiveCard, PopIcon } from "./MotionPrimitives";

export interface PropertyCardProps {
  id: string;
  title: string;
  price: string;
  period?: string;
  location: string;
  image: string;
  verified?: boolean;
  rooms?: number;
  baths?: number;
  sqft?: number;
  onClick?: () => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  title,
  price,
  period = "/ Month",
  location,
  image,
  verified = true,
  rooms = 2,
  baths = 2,
  sqft = 850,
  onClick,
}) => {
  const [liked, setLiked] = useState(false);

  return (
    <InteractiveCard onClick={onClick} className="overflow-hidden cursor-pointer group">
      <div className="relative h-44 w-full overflow-hidden bg-gray-100">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {verified && (
          <span className="absolute top-2.5 right-11 bg-[#10B981] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
            <CheckCircle2 className="w-3 h-3" /> Verified
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setLiked(!liked);
          }}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm"
        >
          <PopIcon active={liked}>
            <Heart
              className={`w-4 h-4 ${
                liked ? "fill-red-500 text-red-500" : "text-[#1C1E21]"
              }`}
            />
          </PopIcon>
        </button>
      </div>

      <div className="p-3.5 space-y-2">
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold text-[#1C1E21]">৳{price}</span>
          <span className="text-xs text-[#65676B] font-medium">{period}</span>
        </div>
        <p className="text-xs text-[#65676B] flex items-center gap-1 truncate">
          <MapPin className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
          {location}
        </p>
        <div className="pt-2 border-t border-[#E4E6EB] flex items-center justify-between text-xs text-[#65676B] font-medium">
          <span className="flex items-center gap-1">
            <BedDouble className="w-3.5 h-3.5 text-[#1877F2]" /> {rooms}
          </span>
          <span className="flex items-center gap-1">
            <Bath className="w-3.5 h-3.5 text-[#1877F2]" /> {baths}
          </span>
          <span className="flex items-center gap-1">
            <Maximize2 className="w-3.5 h-3.5 text-[#1877F2]" /> {sqft} Sq.Ft.
          </span>
        </div>
      </div>
    </InteractiveCard>
  );
};

export const CategoryTabs: React.FC<{
  tabs: string[];
  activeTab: string;
  onChange: (tab: string) => void;
}> = ({ tabs, activeTab, onChange }) => (
  <div className="flex items-center gap-2 overflow-x-auto pb-1">
    {tabs.map((tab) => {
      const isActive = activeTab === tab;
      return (
        <TactileButton
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
            isActive
              ? "bg-[#1877F2] text-white shadow-sm"
              : "bg-white text-[#65676B] border border-[#E4E6EB] hover:bg-gray-50"
          }`}
        >
          {tab}
        </TactileButton>
      );
    })}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          className="relative bg-white rounded-2xl w-full max-w-md p-5 shadow-xl z-10"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E4E6EB]">
            <h3 className="font-bold text-base text-[#1C1E21]">{title}</h3>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
              <X className="w-4 h-4 text-[#65676B]" />
            </button>
          </div>
          <div className="pt-4">{children}</div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export const Toast: React.FC<{ message: string; visible: boolean }> = ({
  message,
  visible,
}) => (
  <AnimatePresence>
    {visible && (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#1C1E21] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2"
      >
        <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
        {message}
      </motion.div>
    )}
  </AnimatePresence>
);

export const PropertySkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-[#E4E6EB] overflow-hidden">
    <div className="h-44 w-full skeleton-shimmer" />
    <div className="p-3.5 space-y-2.5">
      <div className="h-5 w-1/2 rounded skeleton-shimmer" />
      <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
      <div className="h-4 w-full rounded skeleton-shimmer mt-2" />
    </div>
  </div>
);

export const EmptyState: React.FC<{ title?: string; subtitle?: string }> = ({
  title = "No Properties Found",
  subtitle = "Try adjusting your search or filter to find what you're looking for.",
}) => (
  <div className="bg-white rounded-2xl border border-[#E4E6EB] p-8 text-center space-y-2">
    <div className="w-12 h-12 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center mx-auto">
      <Home className="w-6 h-6" />
    </div>
    <h4 className="font-bold text-[#1C1E21]">{title}</h4>
    <p className="text-xs text-[#65676B] max-w-xs mx-auto">{subtitle}</p>
  </div>
);

export const ErrorState: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = "Something went wrong while loading data.",
  onRetry,
}) => (
  <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center space-y-2">
    <AlertCircle className="w-6 h-6 text-red-500 mx-auto" />
    <p className="text-xs font-medium text-red-700">{message}</p>
    {onRetry && (
      <button onClick={onRetry} className="text-xs font-bold text-[#1877F2] underline">
        Try Again
      </button>
    )}
  </div>
);
