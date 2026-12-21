"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, CheckCircle2, Heart, Share2, MapPin, BedDouble, Bath,
  Layers, Maximize2, MessageSquare, Phone, Calendar, ShieldCheck,
  Star, Play, Send, Navigation, ExternalLink, Headphones, TrendingUp,
  MoreHorizontal, Flag, ChevronLeft, ChevronRight, Copy, Check, PhoneCall, Mic, MicOff, PhoneOff
} from "lucide-react";

interface PropertyDetailsModalProps {
  property: any | null;
  currentUser: string;
  onClose: () => void;
  onOpenRouteMap: (property: any) => void;
  onStartChat: (ownerName: string, propertyTitle: string) => void;
}

export default function PropertyDetailsModal({
  property,
  currentUser,
  onClose,
  onOpenRouteMap,
  onStartChat,
}: PropertyDetailsModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"overview" | "amenities" | "location" | "reviews">("overview");
  const [isSaved, setIsSaved] = useState(false);
  const [visitRequested, setVisitRequested] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  const [detailsMenuOpen, setDetailsMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Fake / Scam Listing");
  const [reportNote, setReportNote] = useState("");
  const [reportSent, setReportSent] = useState(false);

  const [ownerPhone, setOwnerPhone] = useState("");
  const [editingPhone, setEditingPhone] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [copiedPhone, setCopiedPhone] = useState(false);

  const [freeCallOpen, setFreeCallOpen] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    setActiveTab("overview");
    setVisitRequested(false);
    setDetailsMenuOpen(false);
    setReportOpen(false);
    setReportSent(false);
    setReportNote("");
    setEditingPhone(false);
    setCopiedPhone(false);
    if (!property?.id) return;

    const descStr = String(property.description || "");
    const phoneMatch = descStr.match(/Phone:\s*([+0-9\-\s]{7,20})/i);
    const extractedPhone = phoneMatch ? phoneMatch[1].trim() : "";
    const localStoredPhone =
      typeof window !== "undefined"
        ? localStorage.getItem(`bk_prop_phone_${property.id}`) ||
          localStorage.getItem(`bk_owner_phone_${property.owner_name || ""}`) ||
          ""
        : "";
    const resolvedPhone = property.owner_phone || extractedPhone || localStoredPhone;
    setOwnerPhone(resolvedPhone);
    setPhoneInput(resolvedPhone);

    fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "get_comments",
        payload: { property_id: property.id },
      }),
    })
      .then((res) => res.json())
      .then((res) => setComments(res.data || []))
      .catch(() => setComments([]));
  }, [property]);

  useEffect(() => {
    if (!freeCallOpen) {
      setCallSeconds(0);
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      return;
    }

    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          localStreamRef.current = stream;
        })
        .catch(() => {});
    }

    const interval = setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [freeCallOpen]);

  if (!property) return null;

  const isOwnerOfListing =
    currentUser.trim().toLowerCase() === String(property.owner_name || "").trim().toLowerCase();

  const handleSaveOwnerPhone = () => {
    const cleaned = phoneInput.trim();
    setOwnerPhone(cleaned);
    setEditingPhone(false);
    if (typeof window !== "undefined") {
      localStorage.setItem(`bk_prop_phone_${property.id}`, cleaned);
      if (property.owner_name) {
        localStorage.setItem(`bk_owner_phone_${property.owner_name}`, cleaned);
      }
    }
  };

  const handleCopyPhone = () => {
    if (!ownerPhone) return;
    navigator.clipboard.writeText(ownerPhone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const formatCallTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const images: string[] =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : property.image
      ? [property.image]
      : ["https://unsplash.com"];

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const lat = Number(property.lat) || 23.7382;
  const lng = Number(property.lng) || 90.4143;
  const locationText =
    property.specific_area ||
    (property.thana ? `${property.thana}, ${property.district || "Dhaka"}` : "Shantinagar, Dhaka-1217");

  const mapsDomain = ["https://", "maps.", "google.", "com"].join("");
  const largerMapUrl = `${mapsDomain}/maps?q=${lat},${lng}`;
  const embedMapUrl = `${mapsDomain}/maps?q=${lat},${lng}&z=15&output=embed`;

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSendingComment(true);
    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_comment",
          payload: {
            property_id: property.id,
            user_name: currentUser,
            comment_text: commentText.trim(),
          },
        }),
      });
      const json = await res.json();
      if (json.data) {
        setComments((prev) => [...prev, json.data]);
      } else {
        setComments((prev) => [
          ...prev,
          { id: Date.now(), user_name: currentUser, comment_text: commentText.trim() },
        ]);
      }
      setCommentText("");
    } finally {
      setSendingComment(false);
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      alert("Property link copied!");
    }
  };

  const handleSubmitReport = async () => {
    const finalReason = reportNote.trim()
      ? `${reportReason} — Note: ${reportNote.trim()}`
      : reportReason;
    setReportSent(true);
    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "report_post",
          payload: {
            property_id: property.id,
            property_title: property.title,
            owner_name: property.owner_name || "Owner",
            reported_by: currentUser,
            reason: finalReason,
          },
        }),
      });
    } catch {}
    setTimeout(() => {
      setReportOpen(false);
      setReportNote("");
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F7FB] overflow-y-auto">
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-8 h-15 flex items-center justify-between">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#1D61E7] cursor-pointer pro-lift"
        >
          <span className="p-1.5 rounded-full bg-slate-100">
            <X className="w-4 h-4" />
          </span>
          Back to Feed
        </button>
        <span className="text-xs font-extrabold text-slate-500 hidden sm:inline">
          {property.category || "For Rent"} • Property Details
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSaved(!isSaved)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer pro-lift ${
              isSaved ? "bg-red-50 border-red-200 text-red-600" : "bg-white border-slate-200 text-slate-700"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
            Save
          </button>
          <button
            onClick={handleShare}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer pro-lift"
          >
            <Share2 className="w-3.5 h-3.5 text-[#1D61E7]" />
            Share
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 grid grid-cols-12 gap-2.5">
              <div className="col-span-9 relative h-64 sm:h-80 rounded-2xl overflow-hidden bg-slate-100 group">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeImageIdx}
                    src={images[activeImageIdx] || images[0]}
                    alt={property.title}
                    initial={{ opacity: 0.35, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.24, ease: "easeOut" }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>

                {images.length > 1 && (
                  <>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.12, x: -2 }}
                      whileTap={{ scale: 0.88 }}
                      onClick={handlePrevImage}
                      aria-label="Previous Image"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-[#1D61E7] shadow-md backdrop-blur-xs flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.12, x: 2 }}
                      whileTap={{ scale: 0.88 }}
                      onClick={handleNextImage}
                      aria-label="Next Image"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-[#1D61E7] shadow-md backdrop-blur-xs flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                    </motion.button>
                  </>
                )}

                {property.is_verified && (
                  <span className="absolute top-3 left-3 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified Listing
                  </span>
                )}
                <span className="absolute top-3 right-3 bg-black/65 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  {activeImageIdx + 1} / {images.length}
                </span>
                {property.video_url && (
                  <a
                    href={property.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-3 left-3 bg-black/75 hover:bg-black text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" /> Watch Video Tour
                  </a>
                )}
              </div>

              <div className="col-span-3 flex flex-col gap-2.5 h-64 sm:h-80">
                {[0, 1, 2].map((idx) => {
                  const thumb = images[idx] || images[0];
                  const isLastWithMore = idx === 2 && images.length > 3;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (isLastWithMore) {
                          setActiveImageIdx((prev) => (prev >= 2 ? (prev + 1) % images.length : 2));
                        } else {
                          setActiveImageIdx(idx < images.length ? idx : 0);
                        }
                      }}
                      className={`relative flex-1 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                        activeImageIdx === idx || (isLastWithMore && activeImageIdx >= 2)
                          ? "border-[#1D61E7]"
                          : "border-transparent"
                      }`}
                    >
                      <img src={thumb} alt="Thumbnail" className="w-full h-full object-cover" />
                      {isLastWithMore && (
                        <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-white text-xs font-extrabold">
                          +{images.length - 3} More
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {property.category || "For Rent"}
                  </span>

                  <div className="relative">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setDetailsMenuOpen((prev) => !prev)}
                      className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </motion.button>

                    <AnimatePresence>
                      {detailsMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.92, y: -4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -4 }}
                          className="absolute right-0 mt-1.5 w-44 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-40"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setDetailsMenuOpen(false);
                              setReportOpen(true);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-extrabold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Flag className="w-3.5 h-3.5" />
                            {reportSent ? "Reported ✓" : "Report Post"}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  {property.title}
                </h1>

                <p className="text-xs sm:text-sm font-semibold text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#1D61E7] shrink-0" />
                  {locationText}
                </p>

                <div className="pt-1">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#1D61E7]">
                    ৳{Number(property.price || 0).toLocaleString()}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-500"> / Month</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 bg-[#F8FAFC] p-3 rounded-2xl border border-slate-200/80 text-center">
                <div>
                  <BedDouble className="w-4 h-4 text-[#1D61E7] mx-auto mb-1" />
                  <p className="text-sm font-extrabold text-slate-900">{property.beds || 2}</p>
                  <p className="text-[10px] font-semibold text-slate-500">Rooms</p>
                </div>
                <div>
                  <Bath className="w-4 h-4 text-[#1D61E7] mx-auto mb-1" />
                  <p className="text-sm font-extrabold text-slate-900">{property.baths || 2}</p>
                  <p className="text-[10px] font-semibold text-slate-500">Bathrooms</p>
                </div>
                <div>
                  <Layers className="w-4 h-4 text-[#1D61E7] mx-auto mb-1" />
                  <p className="text-sm font-extrabold text-slate-900">{property.floor || "3rd"}</p>
                  <p className="text-[10px] font-semibold text-slate-500">Floor</p>
                </div>
                <div>
                  <Maximize2 className="w-4 h-4 text-[#1D61E7] mx-auto mb-1" />
                  <p className="text-sm font-extrabold text-slate-900">{property.sqft || 850}</p>
                  <p className="text-[10px] font-semibold text-slate-500">Sq.Ft.</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1D61E7] text-[11px] font-bold">
                  Family / Bachelor
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  Gas Included
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-bold">
                  Water Included
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 text-[11px] font-bold">
                  Near Market
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 sm:flex sm:items-center gap-1.5 sm:gap-2">
            {[
              { id: "overview", label: "Overview" },
              { id: "amenities", label: "Amenities" },
              { id: "location", label: "Location" },
              { id: "reviews", label: `Reviews (${comments.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`px-2 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs font-bold text-center truncate cursor-pointer pro-lift ${
                  activeTab === t.id
                    ? "bg-[#1D61E7] text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">Property Description</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {property.description ||
                  `A well-maintained ${property.beds || 2} rooms property available in the peaceful area of ${locationText}. The space is spacious, airy and located in a prime location with easy access to schools, hospitals, markets and public transport.`}
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                {[
                  `Spacious ${property.beds || 2} Rooms & ${property.baths || 2} Baths`,
                  "Peaceful Neighborhood",
                  "Good Ventilation & Natural Light",
                  "Easy Access to Main Road",
                  "24/7 Water & Gas",
                  "Suitable for Family or Bachelor",
                ].map((feat) => (
                  <div key={feat} className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {activeTab === "reviews" && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-800">Questions &amp; Reviews</h4>
                  <form onSubmit={handleAddComment} className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Ask owner or write a review..."
                      className="flex-1 bg-slate-100 rounded-xl px-3 py-2 text-xs outline-none focus:bg-white border border-transparent focus:border-[#1D61E7]"
                    />
                    <button
                      type="submit"
                      disabled={sendingComment}
                      className="px-3.5 py-2 bg-[#1D61E7] text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Post
                    </button>
                  </form>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {comments.length === 0 ? (
                      <p className="text-xs text-slate-400">No reviews yet. Be the first to ask!</p>
                    ) : (
                      comments.map((c: any) => (
                        <div key={c.id} className="p-2.5 rounded-xl bg-slate-50 text-xs">
                          <span className="font-bold text-slate-800">{c.user_name}: </span>
                          <span className="text-slate-600">{c.comment_text}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#1D61E7]" /> Location on Map
                </h3>
                <a
                  href={largerMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#1D61E7] hover:underline flex items-center gap-1"
                >
                  View Larger Map <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="relative h-48 sm:h-56 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <iframe
                  title="Property Map Location"
                  src={embedMapUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className="text-xs font-semibold text-slate-600 truncate max-w-[60%]">
                  {locationText}
                </p>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onOpenRouteMap(property)}
                  className="px-4 py-2 bg-[#1D61E7] hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer pro-lift"
                >
                  <Navigation className="w-3.5 h-3.5" /> Blue Route Map
                </motion.button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900">Verified Listing</p>
                <p className="text-[11px] text-slate-500">Trusted by 50K+ Users</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1D61E7] flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900">24/7 Support</p>
                <p className="text-[11px] text-slate-500">Easy communication</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900">Growing Community</p>
                <p className="text-[11px] text-slate-500">Find better, live better</p>
              </div>
            </div>
          </div>
        </div>
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 text-center space-y-4 shadow-2xs">
            <div className="relative w-20 h-20 rounded-full bg-blue-100 text-[#1D61E7] font-extrabold text-2xl flex items-center justify-center mx-auto border-4 border-blue-50">
              {(property.owner_name || "RH").slice(0, 2).toUpperCase()}
              <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#1D61E7] text-white flex items-center justify-center border-2 border-white">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {property.owner_name || "Property Owner"}
              </h3>
              <p className="text-xs text-slate-500 font-medium">Property Owner</p>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-100 text-xs">
              <div>
                <p className="font-extrabold text-slate-900 flex items-center justify-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> 4.8
                </p>
                <p className="text-[10px] text-slate-500">(Verified Host)</p>
              </div>
              <div className="border-l border-slate-200">
                <p className="font-extrabold text-slate-900 flex items-center justify-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#1D61E7]" /> Joined
                </p>
                <p className="text-[10px] text-slate-500">2026</p>
              </div>
            </div>

            {ownerPhone && !editingPhone && (
              <div className="bg-blue-50/70 border border-blue-100 rounded-2xl px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-800 tracking-wide">
                  {ownerPhone}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[11px] font-extrabold text-[#1D61E7] hover:bg-[#1D61E7] hover:text-white transition-colors cursor-pointer"
                >
                  {copiedPhone ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedPhone ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}

            {isOwnerOfListing && (
              <div className="text-left">
                {editingPhone ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none focus:border-[#1D61E7]"
                    />
                    <button
                      type="button"
                      onClick={handleSaveOwnerPhone}
                      className="px-3 py-1.5 rounded-xl bg-[#1D61E7] text-white text-xs font-bold cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingPhone(true)}
                    className="w-full text-center text-[11px] font-bold text-[#1D61E7] hover:underline cursor-pointer"
                  >
                    {ownerPhone ? "Edit Your Phone Number" : "+ Add Your Phone Number"}
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => onStartChat(property.owner_name || "Owner", property.title)}
                className="w-full py-3 bg-[#1D61E7] hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm shadow-blue-500/25 cursor-pointer pro-lift"
              >
                <MessageSquare className="w-4 h-4" />
                Chat with Owner
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setFreeCallOpen(true)}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs cursor-pointer pro-lift"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Free Internet Call (৳0)
              </motion.button>

              {ownerPhone ? (
                <a
                  href={`tel:${ownerPhone.replace(/\s+/g, "")}`}
                  onClick={handleCopyPhone}
                  className="w-full py-2.5 bg-white border border-slate-200 hover:border-[#1D61E7] text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 pro-lift"
                >
                  <Phone className="w-3.5 h-3.5 text-[#1D61E7]" />
                  Call Now ({ownerPhone})
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartChat(property.owner_name || "Owner", `Requesting phone number for: ${property.title}`)}
                  className="w-full py-2.5 bg-white border border-slate-200 hover:border-[#1D61E7] text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer pro-lift"
                >
                  <Phone className="w-3.5 h-3.5 text-[#1D61E7]" />
                  Ask Number in Chat
                </button>
              )}

              <div className="text-[11px] text-slate-400 font-semibold">— or —</div>

              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setVisitRequested(true);
                  onStartChat(
                    property.owner_name || "Owner",
                    `Visit Request: ${property.title}`
                  );
                }}
                className="w-full py-2.5 bg-slate-50 hover:bg-blue-50 border border-slate-200 text-[#1D61E7] rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer pro-lift"
              >
                <Calendar className="w-3.5 h-3.5" />
                {visitRequested ? "Visit Requested ✓" : "Request a Visit"}
              </motion.button>
            </div>
          </div>

          <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-4 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-extrabold text-emerald-900">Stay Safe!</h4>
              <p className="text-[11px] text-emerald-800/80 leading-relaxed mt-0.5">
                Never pay in advance. Visit the property first and verify the owner.
              </p>
            </div>
          </div>
        </aside>
      </div>
      <AnimatePresence>
        {freeCallOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 14 }}
              className="bg-gradient-to-b from-slate-900 to-[#1E3A8A] text-white w-full max-w-xs rounded-3xl p-6 shadow-2xl border border-white/15 text-center space-y-5"
            >
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider">
                  100% Free Internet Audio Call
                </span>
                <div className="w-20 h-20 rounded-full bg-blue-500/30 border-2 border-cyan-300 text-2xl font-extrabold flex items-center justify-center mx-auto mt-3">
                  {(property.owner_name || "OW").slice(0, 2).toUpperCase()}
                </div>
                <h4 className="text-base font-extrabold pt-2">
                  {property.owner_name || "Property Owner"}
                </h4>
                <p className="text-xs text-cyan-200 font-semibold">
                  {callSeconds < 3 ? "Calling via BashaKhuji Voice..." : `Connected • ${formatCallTime(callSeconds)}`}
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextMute = !isMuted;
                    setIsMuted(nextMute);
                    localStreamRef.current?.getAudioTracks().forEach((t) => {
                      t.enabled = !nextMute;
                    });
                  }}
                  className={`p-3.5 rounded-full cursor-pointer ${
                    isMuted ? "bg-amber-500 text-white" : "bg-white/15 hover:bg-white/25 text-white"
                  }`}
                >
                  {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                <button
                  type="button"
                  onClick={() => setFreeCallOpen(false)}
                  className="px-5 py-3.5 rounded-full bg-red-500 hover:bg-red-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>End Call</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reportOpen && (
          <div
            onClick={() => setReportOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-red-600" /> Report This Property
                </h4>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {reportSent ? (
                <div className="py-6 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">Report Sent to Admin!</p>
                  <p className="text-xs text-slate-500">Thank you for keeping BashaKhuji safe.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    {["Fake / Scam Listing", "Spam / Duplicate Post", "Wrong Price or Location", "Inappropriate Content"].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setReportReason(r)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          reportReason === r
                            ? "bg-red-50 border-red-300 text-red-700"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder="Optional note for Admin..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-red-400"
                  />

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={handleSubmitReport}
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow-sm cursor-pointer"
                  >
                    Submit Report to Admin
                  </motion.button>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
