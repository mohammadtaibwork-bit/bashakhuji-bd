"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  ListChecks,
  Calendar,
  Lock,
  Sun,
  Moon,
  HelpCircle,
  Info,
  LogOut,
  Copy,
  Check,
  Link2,
} from "lucide-react";
import { PropertyPost } from "./FeedEngine";
import { EditProfileSubView, GenericSettingsDetail } from "./SettingsSubViews";

interface SettingsViewProps {
  userName: string;
  userEmail?: string;
  avatarUrl?: string;
  userCategories: string[];
  myPosts: PropertyPost[];
  initialSubView?: string | null;
  onUpdateUser: (newName: string, newCats: string[]) => void;
  onLogout: () => void;
  onBackHome: () => void;
  showToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  userName,
  userEmail,
  avatarUrl,
  userCategories,
  myPosts,
  initialSubView = null,
  onUpdateUser,
  onLogout,
  onBackHome,
  showToast,
}) => {
  const [subView, setSubView] = useState<string | null>(initialSubView);
  const [unreadCount, setUnreadCount] = useState(1);
  const [appearance, setAppearance] = useState<"Light" | "Dark">("Light");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (initialSubView) setSubView(initialSubView);
  }, [initialSubView]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = (localStorage.getItem("bk_theme") as "Light" | "Dark") || "Light";
      setAppearance(savedTheme);
      applyTheme(savedTheme);
    }
  }, []);

  const applyTheme = (mode: "Light" | "Dark") => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (mode === "Dark") {
      root.classList.add("dark");
      root.style.filter = "invert(0.92) hue-rotate(180deg)";
    } else {
      root.classList.remove("dark");
      root.style.filter = "";
    }
  };

  const toggleAppearance = () => {
    const next = appearance === "Light" ? "Dark" : "Light";
    setAppearance(next);
    localStorage.setItem("bk_theme", next);
    applyTheme(next);
    showToast(`Appearance switched to ${next} mode`);
  };

  const profileLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/?profile=${encodeURIComponent(userName)}`
      : `https://bashakhuji.app{encodeURIComponent(userName)}`;

  const handleCopyProfileLink = () => {
    navigator.clipboard.writeText(profileLink);
    setCopiedLink(true);
    showToast("Profile link copied! Share it anywhere.");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (subView === "Edit Profile") {
    return (
      <EditProfileSubView
        userName={userName}
        userCategories={userCategories}
        onSaveProfile={(newName, newCats) => {
          onUpdateUser(newName, newCats);
          showToast("Profile & Intro updated successfully!");
        }}
        onBack={() => setSubView(null)}
      />
    );
  }

  if (subView === "My Listings") {
    return (
      <div className="bg-white rounded-3xl border border-[#E4E6EB] p-5 space-y-3">
        <div className="flex items-center gap-2.5 border-b border-[#E4E6EB] pb-3">
          <button
            type="button"
            onClick={() => setSubView(null)}
            className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h3 className="font-extrabold text-base text-[#1C1E21]">
            My Listings ({myPosts.length})
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {myPosts.map((p) => (
            <div
              key={p.id}
              className="border border-[#E4E6EB] rounded-2xl p-3 flex gap-3 items-center"
            >
              <img src={p.image} alt={p.title} className="w-16 h-16 rounded-xl object-cover" />
              <div>
                <p className="text-xs font-bold text-[#1C1E21] line-clamp-1">{p.title}</p>
                <p className="text-xs font-extrabold text-[#1877F2]">
                  ৳{p.price} {p.period}
                </p>
                <p className="text-[11px] text-[#65676B]">{p.locationName}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subView) {
    return (
      <GenericSettingsDetail
        section={subView}
        userName={userName}
        unreadCount={unreadCount}
        onClearNotifications={() => {
          setUnreadCount(0);
          showToast("All notifications marked as read.");
        }}
        onBack={() => setSubView(null)}
      />
    );
  }
  const leftColumnItems = [
    { id: "My Listings", label: "My Listings", icon: ListChecks, iconColor: "text-[#1C1E21]" },
    { id: "My Bookings", label: "My Bookings", icon: Calendar, iconColor: "text-[#1C1E21]" },
    {
      id: "Notifications",
      label: "Notifications",
      icon: Bell,
      iconColor: "text-red-500",
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: "Privacy & Security", label: "Privacy & Security", icon: Lock, iconColor: "text-[#1C1E21]" },
  ];

  const rightColumnItems = [
    {
      id: "Appearance",
      label: "Appearance",
      icon: appearance === "Dark" ? Moon : Sun,
      value: appearance,
      onClick: toggleAppearance,
    },
    {
      id: "Help & Support",
      label: "Help & Support",
      icon: HelpCircle,
      onClick: () => setSubView("Help & Support"),
    },
    {
      id: "About BashaKhuji",
      label: "About BashaKhuji",
      icon: Info,
      onClick: () => setSubView("About BashaKhuji"),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="lg:hidden bg-white -mx-4 -mt-4 px-4 py-3.5 border-b border-[#E4E6EB] flex items-center justify-between">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onBackHome}
          className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-[#1C1E21]" />
        </motion.button>
        <h2 className="font-extrabold text-base text-[#1C1E21]">Settings</h2>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => setSubView("Notifications")}
          className="relative p-1.5 cursor-pointer"
        >
          <Bell className="w-5 h-5 text-[#1C1E21]" />
          {unreadCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1 right-1" />
          )}
        </motion.button>
      </div>

      <h1 className="hidden lg:block text-2xl font-extrabold text-[#1C1E21]">Settings</h1>

      <motion.div
        whileTap={{ scale: 0.99 }}
        onClick={() => setSubView("Edit Profile")}
        className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E4E6EB] shadow-2xs flex items-center justify-between cursor-pointer"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E1E8F5] text-[#1E3A8A] font-extrabold text-base sm:text-lg flex items-center justify-center shrink-0 overflow-hidden">
            {avatarUrl ? (
              <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
            ) : (
              initials || "MT"
            )}
          </div>
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-[#1C1E21]">{userName}</h3>
            <p className="text-xs text-[#65676B]">{userEmail || "Verified BashaKhuji Member"}</p>
          </div>
        </div>

        <ChevronRight className="lg:hidden w-5 h-5 text-[#65676B]" />

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            setSubView("Edit Profile");
          }}
          className="hidden lg:inline-flex bg-white border border-[#E4E6EB] hover:bg-gray-50 text-[#1C1E21] text-xs font-bold px-4 py-2 rounded-xl cursor-pointer pro-lift"
        >
          Edit Profile
        </motion.button>
      </motion.div>

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E4E6EB] shadow-2xs space-y-3">
        <div>
          <h4 className="text-xs sm:text-sm font-extrabold text-[#1C1E21] flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-[#1877F2]" />
            Your Direct Profile Link
          </h4>
          <p className="text-[11px] text-[#65676B]">
            Share this link so anyone can open your profile directly
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#F4F6F9] p-2.5 rounded-xl border border-[#E4E6EB]">
          <input
            type="text"
            readOnly
            value={profileLink}
            className="bg-transparent text-xs font-semibold text-[#1C1E21] flex-1 outline-none truncate"
          />
          <button
            type="button"
            onClick={handleCopyProfileLink}
            className="px-3.5 py-1.5 bg-[#1877F2] text-white text-xs font-bold rounded-lg flex items-center gap-1 shrink-0 cursor-pointer pro-lift"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedLink ? "Copied" : "Copy Link"}
          </button>
        </div>
      </div>

      {/* Mobile Settings List */}
      <div className="lg:hidden bg-white rounded-2xl border border-[#E4E6EB] divide-y divide-[#E4E6EB] overflow-hidden">
        {leftColumnItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setSubView(item.id)}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-50 cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-[#1C1E21]">
                <Icon className={`w-4 h-4 ${item.iconColor}`} />
                <span>{item.label}</span>
              </span>
              <span className="flex items-center gap-2">
                {item.badge && (
                  <span className="bg-red-500 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#65676B]" />
              </span>
            </motion.button>
          );
        })}

        {rightColumnItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={item.onClick}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-50 cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-[#1C1E21]">
                <Icon className="w-4 h-4 text-[#1C1E21]" />
                <span>{item.label}</span>
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#65676B]">
                {item.value && <span>{item.value}</span>}
                <ChevronRight className="w-4 h-4" />
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Desktop Settings Grid */}
      <div className="hidden lg:grid lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#E4E6EB] divide-y divide-[#E4E6EB] overflow-hidden">
          {leftColumnItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setSubView(item.id)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-50 cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#1C1E21]">
                  <Icon className={`w-4 h-4 ${item.iconColor}`} />
                  <span>{item.label}</span>
                </span>
                <span className="flex items-center gap-2">
                  {item.badge && (
                    <span className="bg-red-500 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-[#65676B]" />
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-[#E4E6EB] divide-y divide-[#E4E6EB] overflow-hidden">
          {rightColumnItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={item.onClick}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-50 cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#1C1E21]">
                  <Icon className="w-4 h-4 text-[#1C1E21]" />
                  <span>{item.label}</span>
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#65676B]">
                  {item.value && <span>{item.value}</span>}
                  <ChevronRight className="w-4 h-4" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Compact Log Out Button on Desktop, Full Width on Mobile */}
      <div className="flex justify-start">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onLogout}
          className="w-full lg:w-auto lg:px-6 py-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border border-red-200 cursor-pointer pro-lift"
        >
          <LogOut className="w-4 h-4" /> Log Out
        </motion.button>
      </div>
    </div>
  );
};
