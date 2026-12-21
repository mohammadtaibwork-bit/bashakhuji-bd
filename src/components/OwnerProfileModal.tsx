"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, UserPlus, UserCheck, MessageSquare, MapPin } from "lucide-react";
import { PropertyPost } from "./FeedEngine";

interface OwnerProfileProps {
  ownerName: string | null;
  ownerPhone: string;
  allPosts: PropertyPost[];
  onClose: () => void;
  onStartChat: (owner: string, title: string) => void;
  onSelectPost: (post: PropertyPost) => void;
}

export const OwnerProfileModal: React.FC<OwnerProfileProps> = ({
  ownerName,
  ownerPhone,
  allPosts,
  onClose,
  onStartChat,
  onSelectPost,
}) => {
  const [following, setFollowing] = useState(false);

  if (!ownerName) return null;

  const ownerPosts = allPosts.filter((p) => p.ownerName === ownerName);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          className="relative bg-white rounded-3xl w-full max-w-xl max-h-[88vh] overflow-y-auto p-5 sm:p-6 shadow-2xl z-10"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E4E6EB]">
            <h3 className="font-extrabold text-base text-[#1C1E21]">Owner Public Profile</h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 cursor-pointer"
            >
              <X className="w-4 h-4 text-[#1C1E21]" />
            </button>
          </div>

          <div className="py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E6EB]">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#1877F2] text-white text-xl font-extrabold flex items-center justify-center">
                {ownerName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="font-extrabold text-base text-[#1C1E21] flex items-center gap-1">
                  {ownerName} <CheckCircle2 className="w-4 h-4 text-[#1877F2]" />
                </h4>
                <p className="text-xs text-[#65676B]">
                  Verified Property Owner &bull; {following ? "149" : "148"} Followers
                </p>
                <p className="text-[11px] text-[#10B981] font-semibold mt-0.5">{ownerPhone}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setFollowing(!following)}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  following
                    ? "bg-[#E7F3FF] text-[#1877F2]"
                    : "bg-[#1877F2] text-white shadow-xs"
                }`}
              >
                {following ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>{following ? "Following" : "Follow"}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  onClose();
                  onStartChat(ownerName, ownerPosts[0]?.title || "Property Inquiry");
                }}
                className="bg-[#F4F6F9] hover:bg-gray-200 text-[#1C1E21] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#1877F2]" />
                <span>Message</span>
              </motion.button>
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <h5 className="text-xs font-bold text-[#65676B] uppercase">
              Listings by {ownerName} ({ownerPosts.length})
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ownerPosts.map((post) => (
                <motion.div
                  key={post.id}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    onClose();
                    onSelectPost(post);
                  }}
                  className="border border-[#E4E6EB] rounded-2xl overflow-hidden cursor-pointer hover:shadow-sm"
                >
                  <img src={post.image} alt={post.title} className="h-28 w-full object-cover" />
                  <div className="p-2.5">
                    <p className="text-xs font-bold text-[#1C1E21] line-clamp-1">{post.title}</p>
                    <p className="text-xs font-extrabold text-[#1877F2] mt-0.5">৳{post.price}</p>
                    <p className="text-[10px] text-[#65676B] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#1877F2]" /> {post.locationName}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
