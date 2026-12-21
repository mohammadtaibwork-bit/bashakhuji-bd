"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Home,
  MessageSquare,
  User,
  Bell,
  Settings,
  MoreHorizontal,
  PlusSquare,
  Sparkles,
} from "lucide-react";

interface NavProps {
  activeNav: string;
  unreadNotifications?: number;
  onSelectNav: (nav: string) => void;
  onOpenCreatePost: () => void;
}

export const DesktopSidebar: React.FC<NavProps> = ({
  activeNav,
  unreadNotifications = 0,
  onSelectNav,
  onOpenCreatePost,
}) => {
  const pcMenu = [
    { id: "Home", label: "Home", icon: Home },
    { id: "Messages", label: "Messages", icon: MessageSquare },
    { id: "My Profile", label: "My Profile", icon: User },
    { id: "Notifications", label: "Notifications", icon: Bell, badge: unreadNotifications },
    { id: "Settings", label: "Settings", icon: Settings },
    { id: "More", label: "More", icon: MoreHorizontal },
  ];

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E4E6EB] p-4 justify-between z-30">
      <div className="space-y-5">
        <div
          onClick={() => onSelectNav("Home")}
          className="flex items-center gap-2.5 px-2 pt-1 cursor-pointer"
        >
          <svg width="32" height="28" viewBox="0 0 80 72" fill="none">
            <path d="M12 32L40 10L68 32" stroke="#1877F2" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 27V56C20 58.2 21.8 60 24 60H38" stroke="#1877F2" strokeWidth="7" strokeLinecap="round" />
            <circle cx="47" cy="43" r="11" stroke="#1877F2" strokeWidth="6" fill="#E7F3FF" />
            <path d="M55 51L64 60" stroke="#1877F2" strokeWidth="7" strokeLinecap="round" />
          </svg>
          <span className="text-xl font-extrabold tracking-tight">
            <span className="text-[#1877F2]">Basha</span>
            <span className="text-[#109E4E]">Khuji</span>
          </span>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpenCreatePost}
          className="w-full bg-[#1877F2] hover:bg-[#1565D8] text-white font-semibold py-2.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2 text-sm cursor-pointer"
        >
          <PlusSquare className="w-4 h-4" />
          <span>Post Property Free</span>
        </motion.button>

        <nav className="space-y-1">
          {pcMenu.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectNav(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1877F2] text-white shadow-xs"
                    : "text-[#475569] hover:bg-[#F4F6F9]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>

      <div className="bg-[#E7F3FF] border border-blue-100 rounded-2xl p-3.5 space-y-1">
        <div className="flex items-center gap-1.5 text-[#1877F2] font-bold text-xs">
          <Sparkles className="w-4 h-4" />
          <span>100% Free Organic Reach</span>
        </div>
        <p className="text-[11px] text-[#475569] leading-snug">
          No paid boost needed. Every post reaches real tenants &amp; buyers fairly.
        </p>
      </div>
    </aside>
  );
};

export const MobileBottomBar: React.FC<NavProps> = ({
  activeNav,
  onSelectNav,
  onOpenCreatePost,
}) => {
  const items = [
    { id: "Home", label: "Home", icon: Home },
    { id: "Post", label: "Post", icon: PlusSquare },
    { id: "Messages", label: "Messages", icon: MessageSquare },
    { id: "My Profile", label: "Profile", icon: User },
    { id: "More", label: "More", icon: MoreHorizontal },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E4E6EB] px-2 py-2 flex items-center justify-around z-30 shadow-lg">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeNav === item.id;
        return (
          <motion.button
            key={item.id}
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => {
              if (item.id === "Post") onOpenCreatePost();
              else onSelectNav(item.id);
            }}
            className={`relative flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
              active ? "text-[#1877F2]" : "text-[#65676B]"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </motion.button>
        );
      })}
    </nav>
  );
};
