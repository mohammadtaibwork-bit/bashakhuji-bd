"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  UserPlus,
  UserCheck,
  MessageSquare,
  ArrowLeft,
  Camera,
  MapPin,
  Trash2,
  Edit3,
  Users,
  Calendar,
  Share2,
  Settings,
  X,
  Heart,
  Bell,
  Shield,
  Palette,
  HelpCircle,
  LogOut,
  ChevronRight,
  Star,
  BedDouble,
  Bath,
  Maximize2,
  ArrowRight,
  Bookmark,
  Activity,
  Info,
  Home,
  Check,
  Send,
  TrendingUp,
} from "lucide-react";
import { PropertyPost } from "./FeedEngine";
import { fetchUserProfileMedia, saveUserProfileMedia } from "./SupabaseServerless";

interface ProfileReview {
  id: string;
  reviewer: string;
  rating: number;
  comment: string;
  date: string;
}

interface ProfilePageProps {
  profileName: string;
  currentUserName?: string;
  userEmail?: string;
  userCategories: string[];
  userPosts: PropertyPost[];
  savedPosts?: PropertyPost[];
  messagesCount?: number;
  recentNotifications?: { id: string; title: string; desc: string; time: string }[];
  followedOwners: string[];
  avatarUrl?: string;
  initialPcTab?: "listings" | "saved" | "reviews" | "activity" | "about";
  onUpdateAvatar?: (img: string) => void;
  onToggleFollow: (ownerName: string) => void;
  onUpdatePostStatus: (id: string, status: "Available" | "Sold" | "Rented") => void;
  onUpdatePostPrivacy: (id: string, privacy: "Public" | "Followers" | "Only Me") => void;
  onDeletePost: (id: string) => void;
  onStartChat: () => void;
  onEditProfile?: () => void;
  onCreatePost?: () => void;
  onBackHome: () => void;
  onSelectPost: (post: PropertyPost) => void;
  onOpenSettings?: (subTab?: string) => void;
  onOpenNotifications?: () => void;
  onOpenSaved?: () => void;
  onLogout?: () => void;
  showToast: (msg: string) => void;
}
export const ProfilePageView: React.FC<ProfilePageProps> = ({
  profileName,
  currentUserName,
  userEmail,
  userCategories,
  userPosts,
  savedPosts = [],
  messagesCount = 0,
  recentNotifications = [],
  followedOwners,
  avatarUrl,
  initialPcTab = "listings",
  onUpdateAvatar,
  onToggleFollow,
  onUpdatePostStatus,
  onDeletePost,
  onStartChat,
  onEditProfile,
  onCreatePost,
  onBackHome,
  onSelectPost,
  onOpenSettings,
  onOpenNotifications,
  onOpenSaved,
  onLogout,
  showToast,
}) => {
  const [coverImg, setCoverImg] = useState<string>("");
  const [avatarImg, setAvatarImg] = useState<string>(avatarUrl || "");
  const [pcTab, setPcTab] = useState<"listings" | "saved" | "reviews" | "activity" | "about">(initialPcTab);
  const [mobileTab, setMobileTab] = useState<"listings" | "saved">("listings");
  const [joinedDate, setJoinedDate] = useState<string>("");
  const [isNidVerified, setIsNidVerified] = useState<boolean>(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState<boolean>(false);
  const [bio, setBio] = useState<string>(
    "Real estate enthusiast | Helping people find the perfect home in Bangladesh"
  );

  const [reviews, setReviews] = useState<ProfileReview[]>([]);
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewText, setNewReviewText] = useState<string>("");
  const [activityLogs, setActivityLogs] = useState<{ id: string; text: string; time: string }[]>([]);

  const [postStatuses, setPostStatuses] = useState<Record<string, "Available" | "Rented" | "Sold">>({});
  const [editedPostsMap, setEditedPostsMap] = useState<Record<string, Partial<PropertyPost>>>({});
  const [editingPost, setEditingPost] = useState<PropertyPost | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editCategory, setEditCategory] = useState("Rent");

  const isOwnProfile = !currentUserName || currentUserName === profileName;

  useEffect(() => {
    setPcTab(initialPcTab);
  }, [initialPcTab]);
  const logProfileActivity = (text: string) => {
    const item = {
      id: `act-${Date.now()}`,
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setActivityLogs((prev) => {
      const updated = [item, ...prev].slice(0, 15);
      if (typeof window !== "undefined") {
        localStorage.setItem(`bk_activity_${profileName}`, JSON.stringify(updated));
      }
      return updated;
    });
  };

  useEffect(() => {
    const todayFormatted = new Date().toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    const storedJoin = localStorage.getItem(`bk_joined_${profileName}`) || todayFormatted;
    localStorage.setItem(`bk_joined_${profileName}`, storedJoin);
    setJoinedDate(storedJoin);

    const localNid = localStorage.getItem(`bk_nid_verified_${profileName}`) === "true";
    setIsNidVerified(localNid);

    const localBio = localStorage.getItem(`bk_bio_${profileName}`);
    if (localBio) setBio(localBio);

    const savedReviews = localStorage.getItem(`bk_reviews_${profileName}`);
    if (savedReviews) {
      try {
        setReviews(JSON.parse(savedReviews));
      } catch {}
    } else {
      setReviews([]);
    }

    const savedAct = localStorage.getItem(`bk_activity_${profileName}`);
    if (savedAct) {
      try {
        setActivityLogs(JSON.parse(savedAct));
      } catch {}
    } else {
      setActivityLogs([
        { id: "init-1", text: "100% Free Organic Reach active on profile", time: storedJoin },
      ]);
    }

    const savedStatuses = localStorage.getItem(`bk_post_statuses_${profileName}`);
    if (savedStatuses) {
      try {
        setPostStatuses(JSON.parse(savedStatuses));
      } catch {}
    }

    const savedEdits = localStorage.getItem(`bk_post_edits_${profileName}`);
    if (savedEdits) {
      try {
        setEditedPostsMap(JSON.parse(savedEdits));
      } catch {}
    }

    const localCover = localStorage.getItem(`bk_cover_${profileName}`);
    const localAvatar = localStorage.getItem(`bk_avatar_${profileName}`);
    setCoverImg(localCover || "");
    if (localAvatar) {
      setAvatarImg(localAvatar);
      onUpdateAvatar?.(localAvatar);
    } else if (isOwnProfile && avatarUrl) {
      setAvatarImg(avatarUrl);
    } else {
      setAvatarImg("");
    }

    fetchUserProfileMedia(profileName).then((data) => {
      if (data?.joined_date) setJoinedDate(data.joined_date);
      else saveUserProfileMedia(profileName, { joined_date: storedJoin });

      if (data?.nid_verified) setIsNidVerified(true);
      if (data?.bio) setBio(data.bio);
      if (data?.cover_img) setCoverImg(data.cover_img);
      if (data?.avatar_img) {
        setAvatarImg(data.avatar_img);
        onUpdateAvatar?.(data.avatar_img);
      }
    });
  }, [profileName]);
  const isFollowing = followedOwners.includes(profileName);

  const handleFbStyleUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "avatar" | "cover"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = target === "cover" ? 1200 : 400;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const cleanDataUrl = canvas.toDataURL("image/jpeg", 0.88);
          if (target === "cover") {
            setCoverImg(cleanDataUrl);
            localStorage.setItem(`bk_cover_${profileName}`, cleanDataUrl);
            saveUserProfileMedia(profileName, { cover_img: cleanDataUrl });
            logProfileActivity("Updated profile cover photo");
            showToast("Cover photo updated!");
          } else {
            setAvatarImg(cleanDataUrl);
            localStorage.setItem(`bk_avatar_${profileName}`, cleanDataUrl);
            onUpdateAvatar?.(cleanDataUrl);
            saveUserProfileMedia(profileName, { avatar_img: cleanDataUrl });
            logProfileActivity("Updated profile photo");
            showToast("Profile photo updated!");
          }
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleShareProfile = () => {
    const link = `${window.location.origin}/?profile=${encodeURIComponent(profileName)}`;
    navigator.clipboard.writeText(link);
    showToast("Profile link copied to clipboard!");
  };

  const handleChangeStatus = (postId: string, newStatus: "Available" | "Rented" | "Sold") => {
    const updated = { ...postStatuses, [postId]: newStatus };
    setPostStatuses(updated);
    localStorage.setItem(`bk_post_statuses_${profileName}`, JSON.stringify(updated));
    onUpdatePostStatus(postId, newStatus);
    logProfileActivity(`Marked listing status as ${newStatus}`);
    showToast(`Marked as ${newStatus}!`);
  };

  const openEditModal = (post: PropertyPost) => {
    const merged = { ...post, ...editedPostsMap[post.id] };
    setEditingPost(merged);
    setEditTitle(merged.title);
    setEditPrice(String(merged.price).replace(/,/g, ""));
    setEditLocation(merged.locationName);
    setEditCategory(merged.category);
  };

  const handleSavePostEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    const formattedPrice = Number(editPrice || 0).toLocaleString();
    const updatedMap = {
      ...editedPostsMap,
      [editingPost.id]: {
        title: editTitle.trim() || editingPost.title,
        price: formattedPrice,
        locationName: editLocation.trim() || editingPost.locationName,
        category: editCategory as any,
      },
    };
    setEditedPostsMap(updatedMap);
    localStorage.setItem(`bk_post_edits_${profileName}`, JSON.stringify(updatedMap));
    logProfileActivity(`Edited listing "${editTitle.trim() || editingPost.title}"`);
    setEditingPost(null);
    showToast("Listing updated successfully!");
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;
    const rev: ProfileReview = {
      id: `rev-${Date.now()}`,
      reviewer: currentUserName || "Verified User",
      rating: newReviewRating,
      comment: newReviewText.trim(),
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
    const updated = [rev, ...reviews];
    setReviews(updated);
    localStorage.setItem(`bk_reviews_${profileName}`, JSON.stringify(updated));
    logProfileActivity(`New ${newReviewRating}★ review added by ${rev.reviewer}`);
    setNewReviewText("");
    showToast("Review posted!");
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "New";

  const myOwnPosts = userPosts
    .filter((p) => p.ownerName === profileName)
    .map((p) => ({
      ...p,
      ...editedPostsMap[p.id],
      status: postStatuses[p.id] || p.status || "Available",
    }));

  const combinedActivity = [
    ...recentNotifications.map((n) => ({
      id: n.id,
      text: `${n.title}: ${n.desc}`,
      time: n.time,
    })),
    ...activityLogs,
  ].slice(0, 6);

  const mobileMenuItems = [
    {
      label: "Edit Profile & Intro",
      icon: Edit3,
      color: "text-[#1D61E7] bg-blue-50",
      action: () => {
        setMobileSettingsOpen(false);
        onEditProfile ? onEditProfile() : onOpenSettings?.("account");
      },
    },
    {
      label: "Saved Properties",
      icon: Heart,
      color: "text-rose-500 bg-rose-50",
      action: () => {
        setMobileSettingsOpen(false);
        onOpenSaved ? onOpenSaved() : onOpenSettings?.("saved");
      },
    },
    {
      label: "Notifications",
      icon: Bell,
      color: "text-amber-600 bg-amber-50",
      action: () => {
        setMobileSettingsOpen(false);
        onOpenNotifications?.();
      },
    },
    {
      label: "Privacy & Security",
      icon: Shield,
      color: "text-emerald-600 bg-emerald-50",
      action: () => {
        setMobileSettingsOpen(false);
        onOpenSettings?.("security");
      },
    },
    {
      label: "Appearance (Dark / Light)",
      icon: Palette,
      color: "text-purple-600 bg-purple-50",
      action: () => {
        setMobileSettingsOpen(false);
        onOpenSettings?.("appearance");
      },
    },
    {
      label: "Help & Support",
      icon: HelpCircle,
      color: "text-slate-600 bg-slate-100",
      action: () => {
        setMobileSettingsOpen(false);
        onOpenSettings?.("help");
      },
    },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full"
    >
      {/* MOBILE PROFILE VIEW */}
      <div className="lg:hidden bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden pb-6">
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-slate-100">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onBackHome}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h2 className="text-base font-extrabold text-slate-900">
            {isOwnProfile ? "My Profile" : profileName}
          </h2>
          {isOwnProfile ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-blue-50 text-[#1D61E7] cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </motion.button>
          ) : (
            <div className="w-9" />
          )}
        </div>

        <div className="px-5 pt-6 pb-4 flex flex-col items-center text-center">
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-100 to-blue-100 p-1 shadow-md">
            <div className="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center text-2xl font-extrabold text-[#1D61E7]">
              {avatarImg ? (
                <img src={avatarImg} alt={profileName} className="w-full h-full object-cover" />
              ) : (
                profileName.slice(0, 2).toUpperCase()
              )}
            </div>
            {isOwnProfile && (
              <label className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#1D61E7] text-white flex items-center justify-center shadow-md border-2 border-white cursor-pointer">
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFbStyleUpload(e, "avatar")}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <h3 className="text-xl font-extrabold text-slate-900 mt-3">{profileName}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {userEmail || `@${profileName.toLowerCase().replace(/\s+/g, "")}`}
          </p>

          <div className="mt-2 flex items-center justify-center gap-1.5">
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold px-3 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1D61E7]" />
              {isNidVerified ? "Verified" : "Active Host"}
            </span>
          </div>

          <p className="text-xs text-slate-600 mt-2.5 max-w-xs leading-relaxed">{bio}</p>

          <div className="grid grid-cols-3 w-full max-w-xs mt-5 pt-4 border-t border-slate-100">
            <div>
              <p className="text-lg font-extrabold text-slate-900">{myOwnPosts.length}</p>
              <p className="text-[11px] font-semibold text-slate-500">Listings</p>
            </div>
            <div className="border-x border-slate-100">
              <p className="text-lg font-extrabold text-slate-900">{isFollowing ? 1 : 0}</p>
              <p className="text-[11px] font-semibold text-slate-500">Followers</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">{followedOwners.length}</p>
              <p className="text-[11px] font-semibold text-slate-500">Following</p>
            </div>
          </div>

          <div className="w-full max-w-xs mt-5 flex gap-2">
            {isOwnProfile ? (
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => onEditProfile?.()}
                className="flex-1 py-3 rounded-2xl bg-[#1D61E7] hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 cursor-pointer"
              >
                Edit Profile
              </motion.button>
            ) : (
              <>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onToggleFollow(profileName)}
                  className="flex-1 py-3 rounded-2xl bg-[#1D61E7] text-white font-bold text-sm shadow-md cursor-pointer"
                >
                  {isFollowing ? "Following ✓" : "Follow"}
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={onStartChat}
                  className="px-4 py-3 rounded-2xl bg-blue-50 text-[#1D61E7] font-bold text-xs flex items-center justify-center cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                </motion.button>
              </>
            )}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleShareProfile}
              className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#1D61E7]" />
            </motion.button>
          </div>
        </div>
        <div className="grid grid-cols-2 border-b border-slate-200 mt-2">
          <button
            type="button"
            onClick={() => setMobileTab("listings")}
            className={`py-3 text-xs font-extrabold text-center border-b-2 transition-colors cursor-pointer ${
              mobileTab === "listings"
                ? "border-[#1D61E7] text-[#1D61E7]"
                : "border-transparent text-slate-500"
            }`}
          >
            My Listings ({myOwnPosts.length})
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("saved")}
            className={`py-3 text-xs font-extrabold text-center border-b-2 transition-colors cursor-pointer ${
              mobileTab === "saved"
                ? "border-[#1D61E7] text-[#1D61E7]"
                : "border-transparent text-slate-500"
            }`}
          >
            Saved ({savedPosts.length})
          </button>
        </div>

        <div className="p-4">
          {(mobileTab === "listings" ? myOwnPosts : savedPosts).length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-xs font-bold text-slate-500">
                {mobileTab === "listings" ? "No properties posted yet." : "No saved properties yet."}
              </p>
              {mobileTab === "listings" && isOwnProfile && (
                <button
                  type="button"
                  onClick={() => onCreatePost?.()}
                  className="px-4 py-2 bg-[#1D61E7] text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  + Create Post
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {(mobileTab === "listings" ? myOwnPosts : savedPosts).map((post) => {
                const st = post.status || "Available";
                const badgeBg =
                  st === "Available"
                    ? "bg-emerald-500 text-white"
                    : st === "Rented"
                    ? "bg-amber-500 text-white"
                    : "bg-rose-600 text-white";

                return (
                  <motion.div
                    key={post.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelectPost(post)}
                    className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-2xs cursor-pointer flex flex-col justify-between"
                  >
                    <div className="relative h-28 bg-slate-100">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                      <span className={`absolute top-1.5 left-1.5 text-[9px] font-extrabold px-2 py-0.5 rounded-full ${badgeBg}`}>
                        {st}
                      </span>
                      {mobileTab === "listings" && isOwnProfile && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(post);
                          }}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/95 text-[#1D61E7] flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                      )}
                      <span className="absolute bottom-1.5 left-1.5 bg-[#1D61E7]/95 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                        ৳{post.price}
                      </span>
                    </div>

                    <div className="p-2.5 space-y-1">
                      <p className="text-[11px] font-bold text-slate-900 line-clamp-1">{post.title}</p>
                      {mobileTab === "listings" && isOwnProfile && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 pt-1"
                        >
                          {(["Available", "Rented", "Sold"] as const).map((statusOption) => (
                            <button
                              key={statusOption}
                              type="button"
                              onClick={() => handleChangeStatus(post.id, statusOption)}
                              className={`flex-1 py-0.5 rounded text-[8px] font-extrabold cursor-pointer ${
                                st === statusOption
                                  ? "bg-[#1D61E7] text-white"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {statusOption}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {/* PC / LAPTOP PROFILE VIEW */}
      <div className="hidden lg:block space-y-5">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="relative h-56 w-full bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] overflow-hidden">
            {coverImg ? (
              <img src={coverImg} alt="Cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-end pr-14 bg-gradient-to-r from-[#1E293B] via-[#1D4ED8] to-[#3B82F6] relative">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:18px_18px]" />
                <div className="text-right text-white select-none relative z-10">
                  <p className="text-3xl font-extrabold italic tracking-wide drop-shadow">Better Home</p>
                  <p className="text-2xl font-bold italic text-blue-200 drop-shadow">Better Life</p>
                </div>
              </div>
            )}

            {isOwnProfile && (
              <label className="absolute top-4 right-4 bg-white/95 hover:bg-white text-slate-800 text-xs font-bold px-3.5 py-2 rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer pro-lift">
                <Camera className="w-3.5 h-3.5 text-[#1D61E7]" />
                <span>Edit Cover</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFbStyleUpload(e, "cover")}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="px-7 pb-6">
            <div className="flex items-end justify-between gap-4 -mt-14 relative z-10">
              <div className="flex items-end gap-5">
                <div className="relative w-32 h-32 rounded-3xl bg-blue-50 border-4 border-white shadow-xl flex items-center justify-center text-3xl font-extrabold text-[#1D61E7] overflow-hidden shrink-0">
                  {avatarImg ? (
                    <img src={avatarImg} alt={profileName} className="w-full h-full object-cover" />
                  ) : (
                    profileName.slice(0, 2).toUpperCase()
                  )}
                  {isOwnProfile && (
                    <label className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#1D61E7] text-white flex items-center justify-center shadow-md cursor-pointer pro-lift">
                      <Camera className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFbStyleUpload(e, "avatar")}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="pt-16 space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-extrabold text-slate-900">{profileName}</h2>
                    <CheckCircle2 className="w-5 h-5 text-[#1D61E7] fill-blue-50" />
                  </div>
                  <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#1D61E7]" /> Dhaka, Bangladesh
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#1D61E7]" /> Joined {joinedDate}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-slate-700 font-bold">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {averageRating} ({reviews.length} reviews)
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 pt-0.5">{bio}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pb-1">
                {isOwnProfile ? (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onEditProfile?.()}
                    className="px-4 py-2.5 rounded-xl bg-[#1D61E7] hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-blue-500/25 cursor-pointer pro-lift"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                  </motion.button>
                ) : (
                  <>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onToggleFollow(profileName)}
                      className="px-4 py-2.5 rounded-xl bg-[#1D61E7] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer pro-lift"
                    >
                      {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                      {isFollowing ? "Following" : "Follow"}
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={onStartChat}
                      className="px-4 py-2.5 rounded-xl bg-blue-50 text-[#1D61E7] text-xs font-bold flex items-center gap-1.5 cursor-pointer pro-lift"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Chat
                    </motion.button>
                  </>
                )}

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleShareProfile}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer pro-lift"
                >
                  <Share2 className="w-3.5 h-3.5 text-slate-600" /> Share Profile
                </motion.button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mt-6">
              <div
                onClick={() => setPcTab("listings")}
                className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-blue-50/60 border border-slate-200/70 flex items-center gap-3.5 cursor-pointer transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-blue-100 text-[#1D61E7] flex items-center justify-center shrink-0">
                  <Home className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900">{myOwnPosts.length}</p>
                  <p className="text-xs font-semibold text-slate-500">My Listings</p>
                </div>
              </div>

              <div
                onClick={() => setPcTab("saved")}
                className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-rose-50/50 border border-slate-200/70 flex items-center gap-3.5 cursor-pointer transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-500 flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5 fill-rose-500" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900">{savedPosts.length}</p>
                  <p className="text-xs font-semibold text-slate-500">Saved Properties</p>
                </div>
              </div>

              <div
                onClick={onStartChat}
                className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-indigo-50/60 border border-slate-200/70 flex items-center gap-3.5 cursor-pointer transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900">{messagesCount}</p>
                  <p className="text-xs font-semibold text-slate-500">Messages</p>
                </div>
              </div>

              <div
                onClick={() => setPcTab("reviews")}
                className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-amber-50/60 border border-slate-200/70 flex items-center gap-3.5 cursor-pointer transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-500 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 fill-amber-400" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900">{averageRating}</p>
                  <p className="text-xs font-semibold text-slate-500">Total Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-5 items-start">
          <div className="col-span-9 space-y-4">
            <div className="flex items-center gap-2">
              {[
                { id: "listings", label: "My Listings", icon: Home },
                { id: "saved", label: "Saved Properties", icon: Bookmark },
                { id: "reviews", label: `Reviews (${reviews.length})`, icon: Star },
                { id: "activity", label: "Activity", icon: Activity },
                { id: "about", label: "About", icon: Info },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const active = pcTab === tab.id;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setPcTab(tab.id as any)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer pro-lift ${
                      active
                        ? "bg-[#1D61E7] text-white shadow-sm shadow-blue-500/25"
                        : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50"
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    {tab.label}
                  </motion.button>
                );
              })}
            </div>

            {(pcTab === "listings" || pcTab === "saved") && (
              <div>
                {(pcTab === "listings" ? myOwnPosts : savedPosts).length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
                    <p className="text-sm font-bold text-slate-700">
                      {pcTab === "listings" ? "No properties posted yet." : "No saved properties yet."}
                    </p>
                    {pcTab === "listings" && isOwnProfile && (
                      <button
                        type="button"
                        onClick={() => onCreatePost?.()}
                        className="px-5 py-2.5 bg-[#1D61E7] text-white text-xs font-bold rounded-xl cursor-pointer pro-lift"
                      >
                        + Create First Listing
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {(pcTab === "listings" ? myOwnPosts : savedPosts).map((post) => {
                      const st = post.status || "Available";
                      const badgeStyle =
                        st === "Available"
                          ? "bg-[#10B981] text-white"
                          : st === "Rented"
                          ? "bg-amber-500 text-white"
                          : "bg-rose-600 text-white";

                      return (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => onSelectPost(post)}
                          className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden card-elevate cursor-pointer flex flex-col justify-between group"
                        >
                          <div>
                            <div className="relative h-40 bg-slate-100 overflow-hidden">
                              <img
                                src={post.image}
                                alt={post.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <span className={`absolute top-2.5 left-2.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs ${badgeStyle}`}>
                                <CheckCircle2 className="w-3 h-3" /> {st}
                              </span>

                              {pcTab === "listings" && isOwnProfile && (
                                <button
                                  type="button"
                                  title="Delete Listing"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeletePost(post.id);
                                  }}
                                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/95 hover:bg-red-50 text-red-500 flex items-center justify-center shadow-xs cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              <span className="absolute bottom-2.5 left-2.5 bg-[#1D61E7] text-white text-xs font-extrabold px-2.5 py-1 rounded-lg shadow-md">
                                ৳{post.price} {post.period}
                              </span>
                            </div>

                            <div className="p-3.5 space-y-2">
                              <div>
                                <h4 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-[#1D61E7] transition-colors">
                                  {post.title}
                                </h4>
                                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 line-clamp-1">
                                  <MapPin className="w-3 h-3 text-[#1D61E7] shrink-0" />
                                  {post.locationName}
                                </p>
                              </div>

                              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 pt-2 border-t border-slate-100">
                                <span className="flex items-center gap-1">
                                  <BedDouble className="w-3.5 h-3.5 text-slate-400" /> {post.rooms || 2}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Bath className="w-3.5 h-3.5 text-slate-400" /> {post.baths || 2}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Maximize2 className="w-3.5 h-3.5 text-slate-400" /> {post.sqft || 850} Sq.Ft.
                                </span>
                              </div>
                            </div>
                          </div>

                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="px-3.5 pb-3.5 pt-1 space-y-2"
                          >
                            {pcTab === "listings" && isOwnProfile && (
                              <div className="flex items-center justify-between bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-500">Status:</span>
                                <div className="flex gap-1">
                                  {(["Available", "Rented", "Sold"] as const).map((opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => handleChangeStatus(post.id, opt)}
                                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold cursor-pointer ${
                                        st === opt
                                          ? "bg-[#1D61E7] text-white"
                                          : "bg-white text-slate-600 border border-slate-200"
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                              {pcTab === "listings" && isOwnProfile ? (
                                <button
                                  type="button"
                                  onClick={() => openEditModal(post)}
                                  className="py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D61E7] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" /> Edit
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onStartChat()}
                                  className="py-2 px-3 rounded-xl bg-blue-50 text-[#1D61E7] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" /> Message
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => onSelectPost(post)}
                                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-[#1D61E7] text-slate-700 hover:text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                              >
                                View Details <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {pcTab === "reviews" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Tenant &amp; Buyer Reviews ({reviews.length})
                </h3>
                <form onSubmit={handleAddReview} className="space-y-2.5 bg-slate-50 p-3.5 rounded-2xl">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setNewReviewRating(num)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            num <= newReviewRating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                      placeholder={`Write a review for ${profileName}...`}
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-[#1D61E7]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#1D61E7] text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Post
                    </button>
                  </div>
                </form>

                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No reviews yet. Be the first to leave a review!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {reviews.map((r) => (
                      <div key={r.id} className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-900">{r.reviewer}</span>
                          <span className="text-xs font-bold text-amber-500">{"★".repeat(r.rating)}</span>
                        </div>
                        <p className="text-xs text-slate-600">{r.comment}</p>
                        <p className="text-[10px] text-slate-400">{r.date}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {pcTab === "activity" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">Account Activity Log</h3>
                {combinedActivity.map((act) => (
                  <div key={act.id} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{act.text}</span>
                    <span className="text-[11px] text-slate-400">{act.time}</span>
                  </div>
                ))}
              </div>
            )}

            {pcTab === "about" && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 text-xs">
                <h3 className="text-sm font-extrabold text-slate-900">About {profileName}</h3>
                <p className="text-slate-600 leading-relaxed">{bio}</p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-400 font-bold">Location</p>
                    <p className="font-extrabold text-slate-800 mt-0.5">Dhaka, Bangladesh</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-400 font-bold">Member Since</p>
                    <p className="font-extrabold text-slate-800 mt-0.5">{joinedDate}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-400 font-bold">Interested Categories</p>
                    <p className="font-extrabold text-slate-800 mt-0.5">
                      {userCategories.join(", ") || "Rent, House Find"}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-400 font-bold">Reach Plan</p>
                    <p className="font-extrabold text-emerald-600 mt-0.5">100% Free Organic Reach</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="col-span-3 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#1D61E7]" /> Quick Stats
                </h4>
                <svg viewBox="0 0 80 28" className="w-16 h-6 overflow-visible">
                  <path
                    d="M2 24 L20 18 L36 21 L54 10 L76 3"
                    fill="none"
                    stroke="#1D61E7"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="69,3 76,3 76,10"
                    fill="none"
                    stroke="#1D61E7"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1D61E7] flex items-center justify-center">
                    <Home className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{myOwnPosts.length}</p>
                    <p className="text-[11px] text-slate-500">Total Listings</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Bookmark className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{savedPosts.length}</p>
                    <p className="text-[11px] text-slate-500">Saved Properties</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{messagesCount}</p>
                    <p className="text-[11px] text-slate-500">Messages</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{averageRating}</p>
                    <p className="text-[11px] text-slate-500">Rating</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900">Recent Activity</h4>
                <button
                  type="button"
                  onClick={() => setPcTab("activity")}
                  className="text-[11px] font-bold text-[#1D61E7] cursor-pointer"
                >
                  See All →
                </button>
              </div>
              <div className="space-y-2.5">
                {combinedActivity.slice(0, 4).map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-[#1D61E7] mt-1.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-slate-700 leading-snug">{act.text}</p>
                      <p className="text-[10px] text-slate-400">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Post Modal */}
      <AnimatePresence>
        {editingPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingPost(null)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onSubmit={handleSavePostEdit}
              className="relative w-full max-w-md bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-2xl z-10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-[#1D61E7]" /> Edit Property Post
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Property Title</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold outline-none focus:border-[#1D61E7]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Rent / Price (৳)</label>
                    <input
                      type="number"
                      required
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold outline-none focus:border-[#1D61E7]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Category</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold bg-white outline-none focus:border-[#1D61E7]"
                    >
                      <option value="Rent">Rent</option>
                      <option value="Mess / Sublet">Mess / Sublet</option>
                      <option value="Buy & Sell">Buy &amp; Sell</option>
                      <option value="House Find">House Find</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold outline-none focus:border-[#1D61E7]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1D61E7] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer pro-lift"
                >
                  <Check className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Settings Drawer */}
      <AnimatePresence>
        {mobileSettingsOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSettingsOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 lg:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 max-h-[88vh] bg-white rounded-t-3xl shadow-2xl z-50 lg:hidden flex flex-col overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#1D61E7] text-white flex items-center justify-center shadow-xs">
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Settings &amp; Account</h3>
                    <p className="text-[11px] text-slate-500">Manage preferences &amp; privacy</p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileSettingsOpen(false)}
                  className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto space-y-1.5">
                {mobileMenuItems.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <motion.button
                      key={item.label}
                      whileTap={{ scale: 0.98 }}
                      onClick={item.action}
                      className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.color}`}>
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-slate-800">{item.label}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </motion.button>
                  );
                })}

                {onLogout && (
                  <div className="pt-2 mt-2 border-t border-slate-100">
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setMobileSettingsOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center justify-between p-3 rounded-2xl bg-red-50/70 hover:bg-red-100/80 text-red-600 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                          <LogOut className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-extrabold">Log Out</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-red-400" />
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

