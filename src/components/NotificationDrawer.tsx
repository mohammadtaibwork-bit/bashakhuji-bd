"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Bell,
  CheckCheck,
  Heart,
  MessageSquare,
  ShieldAlert,
  AlertOctagon,
} from "lucide-react";
import { LiveNotification } from "./NotificationsPageView";

export const NotificationDrawer: React.FC<{
  open: boolean;
  notifications: LiveNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
  onViewAllPage: () => void;
}> = ({ open, notifications, onClose, onMarkAllRead, onMarkOneRead, onViewAllPage }) => {
  const [drawerTab, setDrawerTab] = useState<"Unread" | "Read" | "Spam">("Unread");

  const unreadList = notifications.filter((n) => n.unread && !n.isSpam && n.type !== "Spam");
  const readList = notifications.filter((n) => !n.unread && !n.isSpam && n.type !== "Spam");
  const spamList = notifications.filter((n) => n.isSpam || n.type === "Spam");

  const visibleList =
    drawerTab === "Unread" ? unreadList : drawerTab === "Read" ? readList : spamList;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 backdrop-blur-2xs"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="relative w-full max-w-sm bg-white h-full shadow-2xl border-l border-[#E4E6EB] z-10 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-[#E4E6EB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#1877F2]" />
                <h3 className="font-extrabold text-sm text-[#1C1E21]">
                  Notifications ({unreadList.length})
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {unreadList.length > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11px] font-bold text-[#1877F2] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Read all
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  <X className="w-4 h-4 text-[#1C1E21]" />
                </button>
              </div>
            </div>

            {/* Unread / Read / Spam Filter Strip */}
            <div className="px-4 py-2.5 bg-slate-50 border-b border-[#E4E6EB] flex items-center gap-1.5">
              {(
                [
                  { key: "Unread", label: `Unread (${unreadList.length})` },
                  { key: "Read", label: `Read (${readList.length})` },
                  { key: "Spam", label: `Spam (${spamList.length})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setDrawerTab(t.key)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    drawerTab === t.key
                      ? t.key === "Spam"
                        ? "bg-red-600 text-white"
                        : "bg-[#1877F2] text-white"
                      : "bg-white text-[#65676B] border border-[#E4E6EB]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#E4E6EB]">
              {visibleList.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#65676B]">
                  No {drawerTab.toLowerCase()} notifications right now.
                </div>
              ) : (
                visibleList.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => onMarkOneRead(n.id)}
                    className={`p-4 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-gray-50 transition-colors ${
                      n.unread ? "bg-blue-50/40" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 shrink-0">
                        {n.isSpam || n.type === "Spam" ? (
                          <AlertOctagon className="w-4 h-4 text-red-500" />
                        ) : n.type === "Likes" ? (
                          <Heart className="w-4 h-4 text-rose-500" />
                        ) : n.type === "Security" ? (
                          <ShieldAlert className="w-4 h-4 text-amber-500" />
                        ) : (
                          <MessageSquare className="w-4 h-4 text-[#1877F2]" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#1C1E21]">{n.title}</p>
                        <p className="text-[11px] text-[#65676B] mt-0.5">{n.desc}</p>
                        <p className="text-[10px] text-[#65676B] mt-1">{n.time}</p>
                      </div>
                    </div>
                    {n.unread && <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-3.5 border-t border-[#E4E6EB]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewAllPage();
                }}
                className="w-full bg-[#E7F3FF] hover:bg-[#DCEBFA] text-[#1877F2] font-bold text-xs py-2.5 rounded-xl cursor-pointer"
              >
                Open Full Notifications Page
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
