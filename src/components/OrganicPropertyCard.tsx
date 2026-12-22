"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Image as ImageIcon,
  Home,
  Send,
  MoreHorizontal,
  UserPlus,
  UserCheck,
  Play,
  X,
  CornerDownRight,
  ArrowRight,
  Flag,
} from "lucide-react";

interface OrganicPropertyCardProps {
  property: any;
  currentUser?: string;
  isSaved: boolean;
  isFollowing?: boolean;
  onToggleSave: (id: string) => void;
  onToggleFollow?: (ownerName: string) => void;
  onExploreDetails: (property: any) => void;
  onOpenOwnerProfile?: (ownerName: string) => void;
  showToast?: (msg: string) => void;
}

interface CommentReply {
  id: string;
  author: string;
  text: string;
  time: string;
}

interface CardComment {
  id: string;
  author: string;
  text: string;
  time: string;
  likes: string[];
  replies: CommentReply[];
}

export default function OrganicPropertyCard({
  property,
  currentUser = "Member",
  isSaved,
  isFollowing = false,
  onToggleSave,
  onToggleFollow,
  onExploreDetails,
  onOpenOwnerProfile,
  showToast,
}: OrganicPropertyCardProps) {
  const propId = String(property.id);
  const ownerName = property.owner_name || property.ownerName || "Verified Host";

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState<number>(0);
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [comments, setComments] = useState<CardComment[]>([]);
  const [commentInput, setCommentInput] = useState("");
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const [ownerAvatar, setOwnerAvatar] = useState<string>("");
  const [playingVideoIdx, setPlayingVideoIdx] = useState<number | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Fake / Scam Listing");
  const [reportNote, setReportNote] = useState("");
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedLike = localStorage.getItem(`bk_like_${currentUser}_${propId}`) === "true";
    const storedCount = Number(localStorage.getItem(`bk_likecount_${propId}`) || "0");
    setLiked(savedLike);
    setLikeCount(storedCount);

    const savedComms = localStorage.getItem(`bk_comments_v2_${propId}`);
    if (savedComms) {
      try {
        setComments(JSON.parse(savedComms));
      } catch {}
    }

    const av = property.owner_avatar || localStorage.getItem(`bk_avatar_${ownerName}`);
    if (av) setOwnerAvatar(av);
  }, [propId, currentUser, ownerName, property.owner_avatar]);

  const persistComments = (updated: CardComment[]) => {
    setComments(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem(`bk_comments_v2_${propId}`, JSON.stringify(updated));
    }
  };

  const sendRemoteActivityNotif = async (
    targetUser: string,
    type: "Likes" | "Comments",
    title: string,
    desc: string
  ) => {
    if (!targetUser || targetUser === currentUser) return;
    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "push_remote_notification",
          payload: {
            to_user: targetUser,
            from_user: currentUser,
            type,
            title,
            desc,
          },
        }),
      });
    } catch {}
  };

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextLiked = !liked;
    const nextCount = nextLiked ? likeCount + 1 : Math.max(0, likeCount - 1);
    setLiked(nextLiked);
    setLikeCount(nextCount);
    if (typeof window !== "undefined") {
      localStorage.setItem(`bk_like_${currentUser}_${propId}`, String(nextLiked));
      localStorage.setItem(`bk_likecount_${propId}`, String(nextCount));
    }
    if (nextLiked) {
      sendRemoteActivityNotif(
        ownerName,
        "Likes",
        `${currentUser} liked your post`,
        `${currentUser} liked "${property.title}".`
      );
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    const commentText = commentInput.trim();
    const newComm: CardComment = {
      id: `c-${Date.now()}`,
      author: currentUser,
      text: commentText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      likes: [],
      replies: [],
    };
    persistComments([...comments, newComm]);
    setCommentInput("");
    showToast?.("Comment posted!");
    sendRemoteActivityNotif(
      ownerName,
      "Comments",
      `${currentUser} commented on your post`,
      `"${commentText}" — on "${property.title}"`
    );
  };

  const handleToggleCommentLike = (commentId: string) => {
    const updated = comments.map((c) => {
      if (c.id !== commentId) return c;
      const already = c.likes.includes(currentUser);
      const nextLikes = already
        ? c.likes.filter((u) => u !== currentUser)
        : [...c.likes, currentUser];
      if (!already) {
        sendRemoteActivityNotif(
          c.author,
          "Likes",
          `${currentUser} liked your comment`,
          `${currentUser} liked your comment: "${c.text}"`
        );
      }
      return { ...c, likes: nextLikes };
    });
    persistComments(updated);
  };

  const handleAddReply = (e: React.FormEvent, commentId: string, commentAuthor: string) => {
    e.preventDefault();
    if (!replyInput.trim()) return;
    const replyText = replyInput.trim();
    const newReply: CommentReply = {
      id: `r-${Date.now()}`,
      author: currentUser,
      text: replyText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const updated = comments.map((c) =>
      c.id === commentId ? { ...c, replies: [...c.replies, newReply] } : c
    );
    persistComments(updated);
    setReplyInput("");
    setReplyingToId(null);
    showToast?.("Reply added!");
    sendRemoteActivityNotif(
      commentAuthor,
      "Comments",
      `${currentUser} replied to your comment`,
      `"${replyText}"`
    );
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/?property=${encodeURIComponent(propId)}`;
    navigator.clipboard.writeText(url);
    showToast?.("Listing link copied to clipboard!");
  };

  const handleSubmitMobileReport = async () => {
    const finalReason = reportNote.trim()
      ? `${reportReason} — Note: ${reportNote.trim()}`
      : reportReason;
    setReportModalOpen(false);
    setReportNote("");
    showToast?.("Report sent to Admin! Thank you for keeping BashaKhuji safe.");
    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "report_post",
          payload: {
            property_id: propId,
            property_title: property.title,
            owner_name: ownerName,
            reported_by: currentUser,
            reason: finalReason,
          },
        }),
      });
    } catch {}
  };
  const validImages: string[] = Array.isArray(property.images)
    ? property.images.filter((img: string) => img && img.length > 25 && img !== "https://unsplash.com")
    : [];

  const isVideoItem = (src: string) =>
    src.startsWith("data:video/") || /\.(mp4|webm|ogg|mov)(\?|$)/i.test(src);

  const renderMediaSlot = (src: string, idx: number, altText: string) => {
    if (isVideoItem(src)) {
      if (playingVideoIdx === idx) {
        return (
          <video
            src={src}
            controls
            autoPlay
            playsInline
            onClick={(e) => e.stopPropagation()}
            className="w-full h-full object-cover bg-black"
          />
        );
      }
      return (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setPlayingVideoIdx(idx);
          }}
          className="relative w-full h-full bg-slate-900 cursor-pointer group/vid"
        >
          <video
            src={src}
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/vid:bg-black/35 transition-colors">
            <div className="w-11 h-11 rounded-full bg-[#1D61E7]/95 text-white flex items-center justify-center shadow-lg group-hover/vid:scale-110 transition-transform">
              <Play className="w-5 h-5 fill-white ml-0.5" />
            </div>
          </div>
        </div>
      );
    }

    return (
      <img
        src={src}
        alt={altText}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  };

  const priceNum = Number(String(property.price || 0).replace(/,/g, ""));

  const locationText = property.thana
    ? `${property.thana}, ${property.district || "Dhaka"}`
    : property.locationName || property.district || "Dhaka, Bangladesh";

  const timeLabel = property.created_at
    ? new Date(property.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "Just now";

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.25 }}
        onClick={() => onExploreDetails(property)}
        className="lg:hidden bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all overflow-hidden cursor-pointer"
      >
        <div className="p-3.5 sm:p-4 pb-2 flex items-start justify-between gap-2">
          <div
            onClick={(e) => {
              e.stopPropagation();
              onOpenOwnerProfile?.(ownerName);
            }}
            className="flex items-center gap-2.5 min-w-0 group"
          >
            <div className="relative w-10 h-10 shrink-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-[#1D61E7] font-extrabold text-xs flex items-center justify-center overflow-hidden ring-2 ring-blue-50">
                {ownerAvatar ? (
                  <img src={ownerAvatar} alt={ownerName} className="w-full h-full object-cover" />
                ) : (
                  ownerName.slice(0, 2).toUpperCase()
                )}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-[#1D61E7] transition-colors truncate">
                  {ownerName}
                </h4>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1D61E7] fill-blue-50 shrink-0" />
              </div>
              <p className="text-[11px] font-medium text-slate-500 truncate">
                {timeLabel} • {property.category || "Rent"} • {locationText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {currentUser && ownerName !== currentUser && onToggleFollow && (
              <motion.button
                type="button"
                layout
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFollow(ownerName);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-colors cursor-pointer ${
                  isFollowing
                    ? "bg-blue-50 text-[#1D61E7] border border-blue-200"
                    : "bg-[#1D61E7] hover:bg-blue-700 text-white shadow-2xs"
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Follow</span>
                  </>
                )}
              </motion.button>
            )}

            <div className="relative">
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
              </motion.button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -4 }}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-1 w-40 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-30"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setReportModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-extrabold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Report Post
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        <div className="px-3.5 sm:px-4 pb-2.5 space-y-1">
          {(property.status === "Rented" || property.status === "Sold") && (
            <span
              className={`inline-block text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full mb-1 ${
                property.status === "Rented" ? "bg-amber-500" : "bg-rose-600"
              }`}
            >
              {property.status}
            </span>
          )}
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
            {property.title}
          </h3>
          {property.description && (
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line line-clamp-3">
              {property.description}
            </p>
          )}
        </div>

        {validImages.length === 1 && (
          <div className="px-3.5 sm:px-4 pb-3">
            <div className="relative h-48 sm:h-52 rounded-2xl overflow-hidden bg-slate-100 group">
              {renderMediaSlot(validImages[0], 0, property.title)}
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onExploreDetails(property);
                }}
                className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 bg-white/95 hover:bg-white text-[#1D61E7] text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow-md backdrop-blur-xs cursor-pointer"
              >
                <span>View Details</span>
                <ArrowRight className="w-3 h-3" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.8 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(propId);
                }}
                aria-label="Save to wishlist"
                className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isSaved ? "fill-rose-500 text-rose-500" : "text-slate-700"
                  }`}
                />
              </motion.button>
              {playingVideoIdx !== 0 && (
                <span className="absolute bottom-2.5 left-2.5 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 pointer-events-none">
                  <ImageIcon className="w-3 h-3" /> 1 / 1
                </span>
              )}
            </div>
          </div>
        )}

        {validImages.length === 2 && (
          <div className="px-3.5 sm:px-4 pb-3">
            <div className="relative grid grid-cols-2 gap-1.5 h-48 sm:h-52 overflow-hidden rounded-2xl">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onExploreDetails(property);
                }}
                className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 bg-white/95 hover:bg-white text-[#1D61E7] text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow-md backdrop-blur-xs cursor-pointer"
              >
                <span>View Details</span>
                <ArrowRight className="w-3 h-3" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.8 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(propId);
                }}
                aria-label="Save to wishlist"
                className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isSaved ? "fill-rose-500 text-rose-500" : "text-slate-700"
                  }`}
                />
              </motion.button>
              {validImages.map((img, i) => (
                <div key={i} className="relative h-full overflow-hidden bg-slate-100 group">
                  {renderMediaSlot(img, i, `${property.title} ${i + 1}`)}
                  {i === 0 && playingVideoIdx !== 0 && (
                    <span className="absolute bottom-2 left-2 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 pointer-events-none">
                      <ImageIcon className="w-3 h-3" /> 1 / 2
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {validImages.length >= 3 && (
          <div className="px-3.5 sm:px-4 pb-3">
            <div className="relative grid grid-cols-12 gap-1.5 h-48 sm:h-52 overflow-hidden rounded-2xl">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onExploreDetails(property);
                }}
                className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 bg-white/95 hover:bg-white text-[#1D61E7] text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow-md backdrop-blur-xs cursor-pointer"
              >
                <span>View Details</span>
                <ArrowRight className="w-3 h-3" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.8 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(propId);
                }}
                aria-label="Save to wishlist"
                className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isSaved ? "fill-rose-500 text-rose-500" : "text-slate-700"
                  }`}
                />
              </motion.button>
              <div className="col-span-7 relative h-full overflow-hidden bg-slate-100 group">
                {renderMediaSlot(validImages[0], 0, property.title)}
                {playingVideoIdx !== 0 && (
                  <span className="absolute bottom-2 left-2 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 pointer-events-none">
                    <ImageIcon className="w-3 h-3" /> 1 / {validImages.length}
                  </span>
                )}
              </div>

              <div className="col-span-5 grid grid-rows-2 gap-1.5 h-full overflow-hidden">
                <div className="relative h-full overflow-hidden bg-slate-100 group">
                  {renderMediaSlot(validImages[1], 1, `${property.title} 2`)}
                </div>

                <div className="relative h-full overflow-hidden bg-slate-100 group">
                  {renderMediaSlot(validImages[2], 2, `${property.title} 3`)}
                  {validImages.length > 3 && playingVideoIdx !== 2 && (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center pointer-events-none">
                      <span className="text-white text-lg font-black tracking-tight">
                        +{validImages.length - 3}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="px-3.5 sm:px-4 pb-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 bg-[#1D61E7] text-white text-[11px] sm:text-xs font-extrabold px-2.5 py-1 rounded-xl shadow-2xs">
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>{priceNum > 0 ? `৳${priceNum.toLocaleString()} / Month` : "Negotiable"}</span>
          </span>

          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-xl">
            <MapPin className="w-3.5 h-3.5 text-[#1D61E7] shrink-0" />
            <span>{locationText}</span>
          </span>

          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-xl">
            <BedDouble className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>{property.beds || 2} Beds</span>
          </span>

          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-xl">
            <Bath className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>{property.baths || 2} Baths</span>
          </span>
        </div>

        <div
          onClick={(e) => e.stopPropagation()}
          className="px-3 sm:px-4 py-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5 bg-slate-50/40"
        >
          <div className="flex items-center gap-1 sm:gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.85 }}
              transition={{ type: "spring", stiffness: 450, damping: 18 }}
              onClick={handleToggleLike}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                liked
                  ? "bg-rose-50 text-rose-600 border border-rose-200"
                  : "bg-slate-100/90 hover:bg-slate-200/70 text-slate-700"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${liked ? "fill-rose-500 text-rose-500" : "text-[#1D61E7]"}`} />
              <span>Like{likeCount > 0 ? ` (${likeCount})` : ""}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.85 }}
              transition={{ type: "spring", stiffness: 450, damping: 18 }}
              onClick={() => setCommentModalOpen(true)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/70 text-slate-700 text-[11px] sm:text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />
              <span>Comment{comments.length > 0 ? ` (${comments.length})` : ""}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.85 }}
              transition={{ type: "spring", stiffness: 450, damping: 18 }}
              onClick={handleShare}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200/70 text-slate-700 text-[11px] sm:text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />
              <span>Share</span>
            </motion.button>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.85 }}
            transition={{ type: "spring", stiffness: 450, damping: 18 }}
            onClick={() => onToggleSave(propId)}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
              isSaved
                ? "bg-[#1D61E7] text-white shadow-xs"
                : "bg-blue-50 hover:bg-blue-100 text-[#1D61E7]"
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-white" : ""}`} />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </motion.button>
        </div>
      </motion.article>
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5, transition: { type: "spring", stiffness: 350, damping: 22 } }}
        onClick={() => onExploreDetails(property)}
        className="hidden lg:flex flex-col bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-blue-200 transition-all overflow-hidden cursor-pointer group"
      >
        <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
          {validImages.length > 0 ? (
            renderMediaSlot(validImages[0], 0, property.title)
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-bold">
              No Image
            </div>
          )}

          <span
            className={`absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-xs ${
              property.status === "Rented"
                ? "bg-amber-500/95"
                : property.status === "Sold"
                ? "bg-rose-600/95"
                : "bg-emerald-500/95"
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            {property.status === "Rented"
              ? "Rented"
              : property.status === "Sold"
              ? "Sold"
              : property.is_verified
              ? "Verified"
              : property.category || "Rent"}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.8 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(propId);
            }}
            aria-label="Save to wishlist"
            className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isSaved ? "fill-rose-500 text-rose-500" : "text-slate-700"
              }`}
            />
          </motion.button>

          <div className="absolute bottom-2.5 left-2.5 z-10 bg-[#1D61E7] text-white text-xs font-extrabold px-2.5 py-1 rounded-xl shadow-md">
            {priceNum > 0 ? `৳${priceNum.toLocaleString()} / Month` : "Negotiable"}
          </div>
        </div>

        <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-[#1D61E7] transition-colors line-clamp-1">
              {property.title}
            </h3>
            <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 text-[#1D61E7] shrink-0" />
              <span className="truncate">{locationText}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-600 pt-1 border-t border-slate-100">
            <span className="flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5 text-slate-400" /> {property.beds || 2}
            </span>
            <span className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5 text-slate-400" /> {property.baths || 2}
            </span>
            <span className="flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" /> {property.sqft || 850} Sq.Ft.
            </span>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenOwnerProfile?.(ownerName);
                }}
                className="flex items-center gap-1.5 min-w-0 hover:opacity-80 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-blue-100 text-[#1D61E7] font-extrabold text-[10px] flex items-center justify-center overflow-hidden shrink-0">
                  {ownerAvatar ? (
                    <img src={ownerAvatar} alt={ownerName} className="w-full h-full object-cover" />
                  ) : (
                    ownerName.slice(0, 2).toUpperCase()
                  )}
                </div>
                <span className="text-[11px] font-bold text-slate-700 truncate max-w-[75px]">
                  {ownerName}
                </span>
              </div>

              {currentUser && ownerName !== currentUser && onToggleFollow && (
                <motion.button
                  type="button"
                  layout
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 450, damping: 22 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFollow(ownerName);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                    isFollowing
                      ? "bg-blue-50 text-[#1D61E7] border border-blue-200"
                      : "bg-[#1D61E7] hover:bg-blue-700 text-white shadow-2xs"
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-3 h-3" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3 h-3" />
                      <span>Follow</span>
                    </>
                  )}
                </motion.button>
              )}
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05, x: 2 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: "spring", stiffness: 450, damping: 20 }}
              onClick={(e) => {
                e.stopPropagation();
                onExploreDetails(property);
              }}
              className="inline-flex items-center gap-1 bg-blue-50 hover:bg-[#1D61E7] text-[#1D61E7] hover:text-white text-[10px] font-extrabold px-2.5 py-1 rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap ml-auto"
            >
              <span>View Details</span>
              <ArrowRight className="w-3 h-3" />
            </motion.button>
          </div>
        </div>
      </motion.article>

      <AnimatePresence>
        {commentModalOpen && (
          <div
            onClick={() => setCommentModalOpen(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900">
                    {ownerName}&apos;s Post — Comments ({comments.length})
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate max-w-xs">{property.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCommentModalOpen(false)}
                  className="p-2 rounded-full hover:bg-slate-200/70 text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 p-4 sm:p-5 space-y-3.5 overflow-y-auto">
                {comments.length === 0 ? (
                  <div className="py-12 text-center space-y-1">
                    <p className="text-xs font-extrabold text-slate-700">No comments yet</p>
                    <p className="text-[11px] text-slate-400">
                      Be the first to comment or ask a question about this property!
                    </p>
                  </div>
                ) : (
                  comments.map((c) => {
                    const isCommentLiked = c.likes.includes(currentUser);
                    return (
                      <div key={c.id} className="space-y-2">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-[#1D61E7] font-extrabold text-xs flex items-center justify-center shrink-0">
                            {c.author.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="bg-[#F1F5F9] rounded-2xl px-3.5 py-2.5 inline-block max-w-full">
                              <p className="text-xs font-extrabold text-slate-900">{c.author}</p>
                              <p className="text-xs text-slate-700 mt-0.5 break-words">{c.text}</p>
                            </div>

                            <div className="flex items-center gap-3.5 px-2 mt-1 text-[11px] font-bold text-slate-500">
                              <span>{c.time}</span>
                              <button
                                type="button"
                                onClick={() => handleToggleCommentLike(c.id)}
                                className={`cursor-pointer hover:underline ${
                                  isCommentLiked ? "text-rose-600 font-extrabold" : ""
                                }`}
                              >
                                Like{c.likes.length > 0 ? ` (${c.likes.length})` : ""}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingToId(replyingToId === c.id ? null : c.id);
                                  setReplyInput("");
                                }}
                                className="cursor-pointer hover:underline text-[#1D61E7]"
                              >
                                Reply
                              </button>
                            </div>
                          </div>
                        </div>

                        {c.replies.length > 0 && (
                          <div className="pl-10 space-y-2">
                            {c.replies.map((r) => (
                              <div key={r.id} className="flex items-start gap-2">
                                <CornerDownRight className="w-3.5 h-3.5 text-slate-400 mt-2 shrink-0" />
                                <div className="bg-blue-50/70 border border-blue-100 rounded-2xl px-3 py-2 text-xs">
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-slate-900">{r.author}</span>
                                    <span className="text-[10px] text-slate-400">{r.time}</span>
                                  </div>
                                  <p className="text-slate-700 mt-0.5">{r.text}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {replyingToId === c.id && (
                          <form
                            onSubmit={(e) => handleAddReply(e, c.id, c.author)}
                            className="pl-10 flex items-center gap-2"
                          >
                            <input
                              type="text"
                              autoFocus
                              value={replyInput}
                              onChange={(e) => setReplyInput(e.target.value)}
                              placeholder={`Reply to ${c.author}...`}
                              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#1D61E7]"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1.5 rounded-xl bg-[#1D61E7] text-white text-xs font-bold cursor-pointer"
                            >
                              Send
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleAddComment}
                className="p-3.5 sm:p-4 border-t border-slate-100 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={`Comment as ${currentUser}...`}
                  className="flex-1 bg-[#F1F5F9] focus:bg-white border border-transparent focus:border-[#1D61E7] rounded-full px-4 py-2.5 text-xs outline-none"
                />
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="submit"
                  className="p-2.5 rounded-full bg-[#1D61E7] hover:bg-blue-700 text-white cursor-pointer shadow-xs"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {reportModalOpen && (
          <div
            onClick={() => setReportModalOpen(false)}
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
                  <Flag className="w-4 h-4 text-red-600" /> Report This Post
                </h4>
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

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
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleSubmitMobileReport}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow-sm cursor-pointer"
              >
                Submit Report to Admin
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
