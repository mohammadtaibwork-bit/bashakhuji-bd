"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle2, LogOut, ShieldCheck, ArrowLeft } from "lucide-react";
import { PropertyPost } from "./FeedEngine";

export const InAppChatView: React.FC<{
  chatPartner: string;
  propertyTitle: string;
  onBackHome: () => void;
}> = ({ chatPartner, propertyTitle, onBackHome }) => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "owner", text: `Assalamu Alaikum! Interested in "${propertyTitle}"?` },
    { from: "me", text: "Walaikum Assalam! Yes, when can I visit the flat?" },
  ]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { from: "me", text: input.trim() }]);
    setInput("");
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E4E6EB] shadow-xs overflow-hidden flex flex-col h-[70vh]">
      <div className="p-4 border-b border-[#E4E6EB] flex items-center justify-between bg-[#F8FAFC]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackHome}
            className="p-1.5 rounded-full hover:bg-gray-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h3 className="font-bold text-sm text-[#1C1E21] flex items-center gap-1">
              {chatPartner} <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
            </h3>
            <p className="text-[11px] text-[#65676B] truncate max-w-[220px]">{propertyTitle}</p>
          </div>
        </div>
        <span className="text-[11px] font-bold text-[#10B981] bg-emerald-50 px-2.5 py-1 rounded-full">
          Direct Chat
        </span>
      </div>

      <div className="flex-1 p-4 space-y-2.5 overflow-y-auto bg-[#F4F6F9]">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm ${
              m.from === "me"
                ? "ml-auto bg-[#1877F2] text-white rounded-br-xs"
                : "bg-white text-[#1C1E21] border border-[#E4E6EB] rounded-bl-xs"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="p-3 bg-white border-t border-[#E4E6EB] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-[#F4F6F9] rounded-full px-4 py-2.5 text-xs sm:text-sm outline-none"
        />
        <motion.button
          type="submit"
          whileTap={{ scale: 0.92 }}
          className="bg-[#1877F2] text-white p-2.5 rounded-full cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </motion.button>
      </form>
    </div>
  );
};

export const ProfileAndListingsView: React.FC<{
  userName: string;
  userCategories: string[];
  myPosts: PropertyPost[];
  onLogout: () => void;
  onBackHome: () => void;
}> = ({ userName, userCategories, myPosts, onLogout, onBackHome }) => (
  <div className="space-y-4">
    <div className="bg-white rounded-3xl border border-[#E4E6EB] p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-full bg-[#1877F2] text-white text-xl font-extrabold flex items-center justify-center">
          {userName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-[#1C1E21] flex items-center gap-1.5">
            {userName} <ShieldCheck className="w-4 h-4 text-[#10B981]" />
          </h3>
          <p className="text-xs text-[#65676B]">
            Interests: {userCategories.join(", ")}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="bg-[#E7F3FF] text-[#1877F2] text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
        >
          Back to Feed
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="bg-red-50 text-red-600 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E4E6EB] p-5 space-y-3">
      <h4 className="font-extrabold text-sm text-[#1C1E21]">
        Active Listings ({myPosts.length})
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {myPosts.map((p) => (
          <div key={p.id} className="border border-[#E4E6EB] rounded-2xl p-3 flex gap-3 items-center">
            <img src={p.image} alt={p.title} className="w-16 h-16 rounded-xl object-cover" />
            <div>
              <p className="text-xs font-bold text-[#1C1E21] line-clamp-1">{p.title}</p>
              <p className="text-xs font-extrabold text-[#1877F2]">৳{p.price} {p.period}</p>
              <p className="text-[11px] text-[#65676B]">{p.locationName}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);
