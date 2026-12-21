"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Heart,
  CalendarCheck,
  Star,
  HelpCircle,
  PhoneCall,
  FileText,
  ShieldCheck,
  Share2,
  ChevronRight,
  Send,
  CheckCircle2,
  Copy,
  Check,
} from "lucide-react";
import OrganicPropertyCard from "./OrganicPropertyCard";

interface MorePageViewProps {
  userName: string;
  savedProperties: any[];
  onToggleSave: (id: string) => void;
  onSelectProperty: (prop: any) => void;
  onBackHome: () => void;
  showToast: (msg: string) => void;
}

export const MorePageView: React.FC<MorePageViewProps> = ({
  userName,
  savedProperties,
  onToggleSave,
  onSelectProperty,
  onBackHome,
  showToast,
}) => {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviews, setReviews] = useState([
    { id: "r1", author: userName, rating: 5, text: "Very clean and verified platform for finding homes in Dhaka!" },
  ]);
  const [contactMsg, setContactMsg] = useState("");
  const [contactSent, setContactSent] = useState(false);
  const [copiedApp, setCopiedApp] = useState(false);

  const handleShareApp = () => {
    const shareUrl = typeof window !== "undefined" ? window.location.origin : "https://bashakhuji.app";
    navigator.clipboard.writeText(shareUrl);
    setCopiedApp(true);
    showToast("BashaKhuji app link copied! Share with friends.");
    setTimeout(() => setCopiedApp(false), 2000);
  };

  const menuItems = [
    { id: "Saved Properties", label: "Saved Properties", icon: Heart, badge: savedProperties.length },
    { id: "My Visits", label: "My Visits", icon: CalendarCheck },
    { id: "My Reviews", label: "My Reviews", icon: Star },
    { id: "Help Center", label: "Help Center", icon: HelpCircle },
    { id: "Contact Us", label: "Contact Us", icon: PhoneCall },
    { id: "Terms & Conditions", label: "Terms & Conditions", icon: FileText },
    { id: "Privacy Policy", label: "Privacy Policy", icon: ShieldCheck },
    { id: "Share App", label: "Share App", icon: Share2, onClick: handleShareApp },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E4E6EB] px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => (activeSection ? setActiveSection(null) : onBackHome())}
            className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#1C1E21]" />
          </button>
          <h2 className="font-extrabold text-base sm:text-lg text-[#1C1E21]">
            {activeSection || "More"}
          </h2>
        </div>
        <span className="text-[11px] font-bold text-[#1D61E7] bg-blue-50 px-3 py-1 rounded-full">
          100% Free Organic
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!activeSection ? (
          <motion.div
            key="more-menu"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-white rounded-2xl border border-[#E4E6EB] divide-y divide-[#E4E6EB] overflow-hidden"
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => (item.onClick ? item.onClick() : setActiveSection(item.id))}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className="w-5 h-5 text-[#1C1E21]" />
                    <span className="text-sm font-bold text-[#1C1E21]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="bg-[#1D61E7] text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {item.id === "Share App" && copiedApp ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#65676B]" />
                    )}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="bg-white rounded-2xl border border-[#E4E6EB] p-5 space-y-4"
          >
            {activeSection === "Saved Properties" && (
              savedProperties.length === 0 ? (
                <p className="text-xs text-[#65676B] py-8 text-center">
                  No saved properties yet. Tap the heart icon on any listing to save it here.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedProperties.map((p) => (
                    <OrganicPropertyCard
                      key={p.id}
                      property={p}
                      isSaved={true}
                      onToggleSave={onToggleSave}
                      onExploreDetails={onSelectProperty}
                    />
                  ))}
                </div>
              )
            )}

            {activeSection === "My Visits" && (
              <div className="space-y-2 text-xs text-[#475569]">
                <p className="font-bold text-sm text-[#1C1E21]">Scheduled Property Visits</p>
                <p>You have no upcoming house visits. Open any property listing and message the owner to schedule a visit.</p>
              </div>
            )}

            {activeSection === "My Reviews" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#1C1E21]">Write a Community Review</p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= reviewRating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your experience with BashaKhuji..."
                      className="flex-1 border border-[#E4E6EB] rounded-xl px-3.5 py-2 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (reviewText.trim()) {
                          setReviews([{ id: String(Date.now()), author: userName, rating: reviewRating, text: reviewText.trim() }, ...reviews]);
                          setReviewText("");
                          showToast("Review submitted!");
                        }
                      }}
                      className="bg-[#1D61E7] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                    >
                      Post
                    </button>
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-[#E4E6EB]">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-3 rounded-xl bg-slate-50 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1C1E21]">{r.author}</span>
                        <span className="text-xs font-bold text-amber-500">{"★".repeat(r.rating)}</span>
                      </div>
                      <p className="text-xs text-[#475569]">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === "Help Center" && (
              <div className="space-y-3 text-xs text-[#475569]">
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="font-bold text-[#1C1E21]">1. How do I post a house or mess for rent?</p>
                  <p className="mt-1">Click "+ Post Property Free" from the sidebar or "+" button at the bottom on mobile.</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="font-bold text-[#1C1E21]">2. Is BashaKhuji completely free?</p>
                  <p className="mt-1">Yes! Every listing gets 100% free organic reach without any paid boost.</p>
                </div>
              </div>
            )}

            {activeSection === "Contact Us" && (
              <div className="space-y-3">
                <p className="text-xs text-[#475569]">Need direct assistance? Send us a message below:</p>
                <textarea
                  rows={3}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Write your message or feedback..."
                  className="w-full border border-[#E4E6EB] rounded-xl p-3 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (contactMsg.trim()) {
                      setContactSent(true);
                      setContactMsg("");
                      showToast("Message sent to BashaKhuji team!");
                    }
                  }}
                  className="bg-[#1D61E7] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Send Message
                </button>
                {contactSent && (
                  <p className="text-xs font-bold text-[#10B981] flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Thank you! We will reply shortly.
                  </p>
                )}
              </div>
            )}

            {activeSection === "Terms & Conditions" && (
              <div className="space-y-2 text-xs text-[#475569]">
                <p className="font-bold text-sm text-[#1C1E21]">Terms &amp; Conditions</p>
                <p>
                  All property listings must contain accurate rent, location, and genuine photos.
                  Fraudulent or duplicate listings will be removed automatically.
                </p>
              </div>
            )}

            {activeSection === "Privacy Policy" && (
              <div className="space-y-2 text-xs text-[#475569]">
                <p className="font-bold text-sm text-[#1C1E21]">Privacy Policy</p>
                <p>
                  Your personal phone number, email, and NID verification details are encrypted and
                  never shared with third-party advertisers.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
