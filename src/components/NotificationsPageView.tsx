"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MessageSquare,
  CheckCircle2,
  Bell,
  Heart,
  ShieldAlert,
  AlertOctagon,
  UserPlus,
  Trash2,
} from "lucide-react";

export interface LiveNotification {
  id: string;
  type: "Messages" | "Updates" | "Likes" | "Comments" | "Security" | "Spam";
  title: string;
  desc: string;
  time: string;
  unread: boolean;
  isSpam?: boolean;
}

export const NotificationsPageView: React.FC<{
  notifications: LiveNotification[];
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
  onToggleSpam?: (id: string) => void;
  onDeleteNotification?: (id: string) => void;
  onBackHome: () => void;
  onOpenSettings: () => void;
}> = ({
  notifications,
  onMarkAllRead,
  onMarkOneRead,
  onToggleSpam,
  onDeleteNotification,
  onBackHome,
  onOpenSettings,
}) => {
  const [filter, setFilter] = useState<"Unread" | "Read" | "Spam">("Unread");

  const unreadList = notifications.filter((i) => i.unread && !i.isSpam && i.type !== "Spam");
  const readList = notifications.filter((i) => !i.unread && !i.isSpam && i.type !== "Spam");
  const spamList = notifications.filter((i) => i.isSpam || i.type === "Spam");

  const visible =
    filter === "Unread" ? unreadList : filter === "Read" ? readList : spamList;

  const getIconConfig = (n: LiveNotification) => {
    if (n.isSpam || n.type === "Spam") {
      return { icon: AlertOctagon, bg: "bg-red-50 text-red-600" };
    }
    if (n.type === "Likes" || n.title.toLowerCase().includes("love") || n.title.toLowerCase().includes("saved")) {
      return { icon: Heart, bg: "bg-rose-50 text-rose-500" };
    }
    if (n.type === "Comments" || n.type === "Messages" || n.title.toLowerCase().includes("comment")) {
      return { icon: MessageSquare, bg: "bg-blue-50 text-[#1877F2]" };
    }
    if (n.type === "Security" || n.title.toLowerCase().includes("login") || n.title.toLowerCase().includes("logout")) {
      return { icon: ShieldAlert, bg: "bg-amber-50 text-amber-600" };
    }
    if (n.title.toLowerCase().includes("follow")) {
      return { icon: UserPlus, bg: "bg-indigo-50 text-indigo-600" };
    }
    if (n.title.includes("Approved")) {
      return { icon: CheckCircle2, bg: "bg-emerald-50 text-[#10B981]" };
    }
    return { icon: Bell, bg: "bg-emerald-50 text-[#10B981]" };
  };

  return (
    <div className="space-y-4">
      <div className="lg:hidden bg-white -mx-4 -mt-4 px-4 py-3.5 border-b border-[#E4E6EB] flex items-center justify-between">
        <button type="button" onClick={onBackHome} className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer">
          <ArrowLeft className="w-5 h-5 text-[#1C1E21]" />
        </button>
        <h2 className="font-extrabold text-base text-[#1C1E21]">
          Notifications ({unreadList.length})
        </h2>
        {unreadList.length > 0 ? (
          <button type="button" onClick={onMarkAllRead} className="text-xs font-bold text-[#1877F2] cursor-pointer">
            Read all
          </button>
        ) : (
          <div className="w-8" />
        )}
      </div>

      <div className="hidden lg:flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#1C1E21]">Notifications</h1>
        <span className="text-xs font-bold text-[#1877F2] bg-blue-50 px-3 py-1 rounded-full">
          {unreadList.length} Unread Live
        </span>
      </div>

      {/* Read / Unread / Spam Tabs */}
      <div className="flex items-center gap-2">
        {(
          [
            { key: "Unread", label: `Unread (${unreadList.length})` },
            { key: "Read", label: `Read (${readList.length})` },
            { key: "Spam", label: `Spam (${spamList.length})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <motion.button
              key={tab.key}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? tab.key === "Spam"
                    ? "bg-red-600 text-white"
                    : "bg-[#1877F2] text-white"
                  : "bg-white text-[#65676B] border border-[#E4E6EB] hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </motion.button>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <div className="flex-1 w-full bg-white rounded-2xl border border-[#E4E6EB] divide-y divide-[#E4E6EB] overflow-hidden">
          {visible.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <p className="text-xs font-bold text-[#1C1E21]">
                No {filter.toLowerCase()} notifications right now.
              </p>
              <p className="text-[11px] text-[#65676B]">
                Live likes, comments, login/logout alerts, and updates appear here automatically.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {visible.map((n) => {
                const { icon: IconComponent, bg } = getIconConfig(n);
                return (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    onClick={() => onMarkOneRead(n.id)}
                    className={`p-4 flex items-start justify-between gap-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                      n.unread ? "bg-blue-50/40" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${bg}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#1C1E21]">{n.title}</h4>
                        <p className="text-xs text-[#65676B] mt-0.5">{n.desc}</p>
                        <p className="text-[11px] text-[#65676B] mt-1">{n.time}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onToggleSpam && (
                        <button
                          type="button"
                          title={n.isSpam || n.type === "Spam" ? "Not Spam" : "Move to Spam"}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSpam(n.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                        >
                          <AlertOctagon className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDeleteNotification && (
                        <button
                          type="button"
                          title="Delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteNotification(n.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {n.unread && <span className="w-2.5 h-2.5 rounded-full bg-red-500" />}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        <aside className="hidden lg:block w-72 bg-white rounded-2xl p-5 border border-[#E4E6EB] shrink-0 space-y-3">
          <p className="text-[11px] font-bold tracking-wider text-[#65676B] uppercase">
            Quick Actions
          </p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onMarkAllRead}
            className="w-full bg-[#1877F2] hover:bg-[#1565D8] text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer"
          >
            Mark all as read
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenSettings}
            className="w-full bg-white border border-[#E4E6EB] hover:bg-gray-50 text-[#1C1E21] font-bold text-xs py-2.5 rounded-xl cursor-pointer"
          >
            Notification settings
          </motion.button>
        </aside>
      </div>
    </div>
  );
};
