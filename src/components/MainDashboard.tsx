"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, MessageSquare, User, Bell, Settings, MoreHorizontal,
  Search, SlidersHorizontal, MapPin, ArrowRight, Plus,
  Award, UserCheck, ChevronDown, Heart, LogOut,
  Camera, Video, BarChart2, Send,
  Sparkles, HelpCircle, Building2, Users, RefreshCw
} from "lucide-react";
import { PropertyPost } from "./FeedEngine";
import { HeroBanner } from "./HeroBanner";
import OrganicPropertyCard from "./OrganicPropertyCard";
import AdvancedFilterModal from "./AdvancedFilterModal";
import PropertyDetailsModal from "./PropertyDetailsModal";
import BlueRouteMapModal from "./BlueRouteMapModal";
import { CreatePostModal } from "./CreatePostModal";
import { ChatPageView } from "./ChatPageView";
import { ProfilePageView } from "./ProfilePageView";
import { SettingsView } from "./SettingsView";
import { NotificationsPageView, LiveNotification } from "./NotificationsPageView";
import { NotificationDrawer } from "./NotificationDrawer";
import { MorePageView } from "./MorePageView";
import { AdminStudioModal, HeroSlideItem, PopularAreaItem } from "./AdminStudioModal";
import { CuteSupportMascot } from "./CuteSupportMascot";

interface MainDashboardProps {
  userName: string;
  userEmail?: string;
  userCategories: string[];
  onLogout: () => void;
  showToast: (msg: string) => void;
}
const ADMIN_USERNAME = "mdsaimoonislamofficial";
const CATEGORIES = ["All", "Rent", "Mess / Sublet", "Buy & Sell", "House Find", "Hostel"];

const ALL_64_DISTRICTS = [
  "Dhaka", "Gazipur", "Narayanganj", "Narsingdi", "Munshiganj", "Manikganj",
  "Tangail", "Kishoreganj", "Faridpur", "Gopalganj", "Madaripur", "Rajbari",
  "Shariatpur", "Chattogram", "Cox's Bazar", "Cumilla", "Brahmanbaria",
  "Chandpur", "Feni", "Lakshmipur", "Noakhali", "Khagrachhari", "Rangamati",
  "Bandarban", "Sylhet", "Moulvibazar", "Habiganj", "Sunamganj", "Rajshahi",
  "Bogura", "Pabna", "Sirajganj", "Naogaon", "Natore", "Chapainawabganj",
  "Joypurhat", "Khulna", "Jashore", "Satkhira", "Bagerhat", "Kushtia",
  "Jhenaidah", "Chuadanga", "Meherpur", "Magura", "Narail", "Barishal",
  "Bhola", "Patuakhali", "Pirojpur", "Jhalokati", "Barguna", "Rangpur",
  "Dinajpur", "Kurigram", "Gaibandha", "Nilphamari", "Lalmonirhat",
  "Thakurgaon", "Panchagarh", "Mymensingh", "Jamalpur", "Netrokona", "Sherpur"
];

const DEFAULT_HERO_SLIDES: HeroSlideItem[] = [
  { id: 1, image: "", subtitle: "Find Your Dream Home in Bangladesh" },
  { id: 2, image: "", subtitle: "Verified Flats, Mess & Sublets Near You" },
  { id: 3, image: "", subtitle: "Direct Owner Chat — Zero Broker Fees" },
  { id: 4, image: "", subtitle: "100% Free Organic Reach Across Bangladesh" },
  { id: 5, image: "", subtitle: "Live GPS Tracking & Blue Route Navigation" },
];

const DEFAULT_POPULAR_AREAS: PopularAreaItem[] = [
  { name: "Gulshan", img: "" },
  { name: "Dhanmondi", img: "" },
  { name: "Mirpur", img: "" },
  { name: "Banani", img: "" },
];

function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dp / 2) * Math.sin(dp / 2) +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
export default function MainDashboard({
  userName: initialName,
  userEmail,
  userCategories: initialCats,
  onLogout,
  showToast,
}: MainDashboardProps) {
  const [currentUser, setCurrentUser] = useState(initialName || "Mohammad Taib");
  const [userCategories, setUserCategories] = useState<string[]>(initialCats || ["Rent"]);
  const [avatarUrl, setAvatarUrl] = useState<string>("");

  const isAdminUser =
    currentUser.trim().toLowerCase() === ADMIN_USERNAME.toLowerCase() ||
    (userEmail || "").toLowerCase().includes(ADMIN_USERNAME.toLowerCase());
  const [isAdminStudioOpen, setIsAdminStudioOpen] = useState(false);
  const [heroSlides, setHeroSlides] = useState<HeroSlideItem[]>(DEFAULT_HERO_SLIDES);
  const [popularAreas, setPopularAreas] = useState<PopularAreaItem[]>(DEFAULT_POPULAR_AREAS);

  const [activeNav, setActiveNav] = useState<"home" | "messages" | "profile" | "notifications" | "settings" | "more">("home");
  const [settingsSubView, setSettingsSubView] = useState<string | null>(null);
  const [viewingProfileName, setViewingProfileName] = useState<string>(initialName || "Mohammad Taib");
  const [profileInitialTab, setProfileInitialTab] = useState<"listings" | "saved" | "reviews" | "activity" | "about">("listings");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [createInitialMode, setCreateInitialMode] = useState<"full" | "quick">("full");
  const [composerDraft, setComposerDraft] = useState("");

  const [chatPartner, setChatPartner] = useState<string>("");
  const [chatProperty, setChatProperty] = useState<PropertyPost | null>(null);
  const [returnToProperty, setReturnToProperty] = useState<any | null>(null);

  const [properties, setProperties] = useState<any[]>([]);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [liveOnlineUserNames, setLiveOnlineUserNames] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedBadgeSeen, setSavedBadgeSeen] = useState(false);
  const [followedOwners, setFollowedOwners] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);
  const [totalMessagesCount, setTotalMessagesCount] = useState(0);
  const [notifications, setNotifications] = useState<LiveNotification[]>([
    {
      id: "welcome-1",
      type: "Updates",
      title: "Welcome to BashaKhuji!",
      desc: "Your 100% free organic reach is active across all categories.",
      time: "Just now",
      unread: true,
    },
  ]);
  const openDualCreateModal = (mode: "full" | "quick", draft = "") => {
    setCreateInitialMode(mode);
    setComposerDraft(draft);
    setIsCreateOpen(true);
  };

  const pushLiveNotification = useCallback(
    (item: Omit<LiveNotification, "id" | "time" | "unread">) => {
      const newNotif: LiveNotification = {
        ...item,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        unread: true,
      };
      setNotifications((prev) => {
        const updated = [newNotif, ...prev];
        if (typeof window !== "undefined") {
          localStorage.setItem(`bk_notifs_${currentUser}`, JSON.stringify(updated.slice(0, 50)));
        }
        return updated;
      });
    },
    [currentUser]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedSlides = localStorage.getItem("bk_admin_hero_slides");
    const savedAreas = localStorage.getItem("bk_admin_popular_areas");
    if (savedSlides) {
      try {
        setHeroSlides(JSON.parse(savedSlides));
      } catch {}
    }
    if (savedAreas) {
      try {
        setPopularAreas(JSON.parse(savedAreas));
      } catch {}
    }

    fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "get_site_media" }),
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.heroSlides) {
          setHeroSlides(json.data.heroSlides);
          try {
            localStorage.setItem("bk_admin_hero_slides", JSON.stringify(json.data.heroSlides));
          } catch {}
        }
        if (json.data?.popularAreas?.length >= 4) {
          setPopularAreas(json.data.popularAreas);
          try {
            localStorage.setItem("bk_admin_popular_areas", JSON.stringify(json.data.popularAreas));
          } catch {}
        }
      })
      .catch(() => {});

    const savedStored = localStorage.getItem(`bk_saved_${currentUser}`);
    if (savedStored) {
      try {
        setSavedIds(JSON.parse(savedStored));
      } catch {}
    }

    const localAv = localStorage.getItem(`bk_avatar_${currentUser}`);
    if (localAv) setAvatarUrl(localAv);

    const notifStored = localStorage.getItem(`bk_notifs_${currentUser}`);
    if (notifStored) {
      try {
        setNotifications(JSON.parse(notifStored));
      } catch {}
    }

    const sessionLoginKey = `bk_login_notified_${currentUser}`;
    if (!sessionStorage.getItem(sessionLoginKey)) {
      sessionStorage.setItem(sessionLoginKey, "true");
      pushLiveNotification({
        type: "Security",
        title: "New Login Detected",
        desc: `Signed in as ${currentUser} on this device.`,
      });
    }
  }, [currentUser, pushLiveNotification]);
  const handleMarkAllNotifsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, unread: false }));
      localStorage.setItem(`bk_notifs_${currentUser}`, JSON.stringify(updated));
      return updated;
    });
    fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "mark_remote_notifications_read",
        payload: { user_name: currentUser },
      }),
    }).catch(() => {});
  };

  const handleMarkOneNotifRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, unread: false } : n));
      localStorage.setItem(`bk_notifs_${currentUser}`, JSON.stringify(updated));
      return updated;
    });
  };

  const handleToggleNotifSpam = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, isSpam: !n.isSpam, unread: false } : n
      );
      localStorage.setItem(`bk_notifs_${currentUser}`, JSON.stringify(updated));
      return updated;
    });
    showToast("Notification updated.");
  };

  const handleDeleteNotif = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      localStorage.setItem(`bk_notifs_${currentUser}`, JSON.stringify(updated));
      return updated;
    });
  };

  const handleLogoutWithAlert = () => {
    try {
      sessionStorage.removeItem(`bk_login_notified_${currentUser}`);
      if (typeof window !== "undefined") {
        localStorage.setItem("bk_session_step", "login");
        localStorage.removeItem("bk_session_name");
        localStorage.removeItem("bk_session_email");
        localStorage.removeItem("bk_session_cats");
        localStorage.removeItem("bk_active_nav");
        window.dispatchEvent(new Event("bk_force_logout"));
        onLogout();
        window.location.replace("/?logout=1");
        return;
      }
    } catch {}
    onLogout();
  };

  const unreadNotifCount = notifications.filter(
    (n) => n.unread && !n.isSpam && n.type !== "Spam"
  ).length;
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [userGPS, setUserGPS] = useState<{ lat: number; lng: number }>({ lat: 23.6943, lng: 90.4357 });
  const [locationLabel, setLocationLabel] = useState("Shampur, Dhaka");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<any | null>(null);
  const [routeProperty, setRouteProperty] = useState<any | null>(null);

  const [filters, setFilters] = useState({
    radiusMeters: 0,
    division: "All Divisions",
    district: "All Districts",
    thana: "All Areas",
    specificArea: "",
    propertyType: "All Types",
    minRooms: "Any",
    maxBudget: 50000,
  });
  const fetchProperties = useCallback(
    async (pageNum = 0, resetList = true) => {
      if (pageNum === 0) {
        if (typeof window !== "undefined" && activeCategory === "All" && !searchQuery) {
          const cached = localStorage.getItem("bk_cached_feed_v1");
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setProperties(parsed);
                setLoading(false);
              } else {
                setLoading(true);
              }
            } catch {
              setLoading(true);
            }
          } else {
            setLoading(true);
          }
        } else {
          setLoading(true);
        }
      } else {
        setLoadingMore(true);
      }

      const loadFromApi = async (): Promise<any[] | null> => {
        try {
          const res = await fetch("/api/db", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "get_properties",
              payload: {
                category: activeCategory,
                district: filters.district,
                thana: filters.thana,
                propertyType: filters.propertyType,
                minRooms: filters.minRooms,
                maxBudget: filters.maxBudget,
                search: searchQuery,
                page: pageNum,
                limit: 12,
              },
            }),
          });
          if (!res.ok) return null;
          const json = await res.json();
          return Array.isArray(json.data) ? json.data : null;
        } catch {
          return null;
        }
      };

      try {
        let fetched = await loadFromApi();
        if (!fetched) {
          await new Promise((r) => setTimeout(r, 700));
          fetched = await loadFromApi();
        }

        if (fetched) {
          if (filters.radiusMeters > 0) {
            fetched = fetched.filter((p) => {
              if (!p.lat || !p.lng) return false;
              return getDistanceInMeters(userGPS.lat, userGPS.lng, p.lat, p.lng) <= filters.radiusMeters;
            });
          }

          if (activeCategory === "All" && userCategories.length > 0) {
            fetched.sort((a, b) => {
              const aMatch = userCategories.includes(a.category) ? 1 : 0;
              const bMatch = userCategories.includes(b.category) ? 1 : 0;
              if (bMatch !== aMatch) return bMatch - aMatch;
              return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
            });
          }

          if (resetList) {
            setProperties(fetched);
            if (typeof window !== "undefined" && pageNum === 0 && activeCategory === "All" && !searchQuery && fetched.length > 0) {
              try {
                const lightCache = fetched.slice(0, 6).map((item) => ({
                  ...item,
                  images: Array.isArray(item.images) ? item.images.slice(0, 1) : [],
                }));
                localStorage.setItem("bk_cached_feed_v1", JSON.stringify(lightCache));
              } catch {}
            }
          } else {
            setProperties((prev) => [...prev, ...fetched!]);
          }
          setHasMore(fetched.length === 12);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeCategory, filters, searchQuery, userGPS, userCategories]
  );
  useEffect(() => {
    const loadAllUsers = () => {
      fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get_all_profiles" }),
      })
        .then((res) => res.json())
        .then((res) => {
          const map = new Map();
          const list = res.profiles || res.data?.profiles || [];
          const owners = res.owners || res.data?.owners || [];

          list.forEach((u: any) => {
            if (u.user_name) map.set(u.user_name, u);
          });
          owners.forEach((o: any) => {
            if (o.owner_name && !map.has(o.owner_name)) {
              map.set(o.owner_name, { user_name: o.owner_name });
            }
          });

          if (map.size > 0) {
            setAllProfiles(Array.from(map.values()));
          }
        })
        .catch(() => {});
    };

    loadAllUsers();
    const userSyncTimer = setInterval(loadAllUsers, 5000);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlProfile = params.get("profile");
      const urlProp = params.get("property");
      if (urlProfile) {
        setViewingProfileName(urlProfile);
        setActiveNav("profile");
      } else if (urlProp) {
        setSearchQuery(urlProp);
      }
    }

    return () => clearInterval(userSyncTimer);
  }, []);

  useEffect(() => {
    setPage(0);
    fetchProperties(0, true);
  }, [fetchProperties]);

  useEffect(() => {
    if (typeof window !== "undefined" && activeNav === "home") {
      window.history.replaceState(null, "", "/");
    }
  }, [activeNav]);

  useEffect(() => {
    const syncLiveStatusAndNotifs = async () => {
      try {
        const hbRes = await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "heartbeat_online",
            payload: { user_name: currentUser },
          }),
        });
        const hbJson = await hbRes.json();
        if (Array.isArray(hbJson.onlineUsers)) {
          setLiveOnlineUserNames(hbJson.onlineUsers);
        }

        const notifRes = await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "get_remote_notifications",
            payload: { user_name: currentUser },
          }),
        });
        const notifJson = await notifRes.json();
        const remoteList: LiveNotification[] = notifJson.data || [];
        if (remoteList.length > 0) {
          setNotifications((prev) => {
            const existingIds = new Set(prev.map((n) => n.id));
            const brandNew = remoteList.filter((r) => !existingIds.has(r.id));
            if (brandNew.length === 0) return prev;
            const merged = [...brandNew, ...prev].slice(0, 60);
            if (typeof window !== "undefined") {
              localStorage.setItem(`bk_notifs_${currentUser}`, JSON.stringify(merged));
            }
            return merged;
          });
        }
      } catch {}
    };

    syncLiveStatusAndNotifs();
    const liveTimer = setInterval(syncLiveStatusAndNotifs, 15000);
    return () => clearInterval(liveTimer);
  }, [currentUser]);

  useEffect(() => {
    const checkMessages = async () => {
      try {
        const res = await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "get_messages", payload: { user_name: currentUser } }),
        });
        const json = await res.json();
        const list = json.data || [];
        setTotalMessagesCount(list.length);

        const incoming = list.filter((m: any) => m.receiver_name === currentUser);
        const readStorageKey = `bk_msg_read_count_${currentUser}`;

        if (activeNav === "messages") {
          localStorage.setItem(readStorageKey, String(incoming.length));
          setUnreadMsgCount(0);
        } else {
          const lastSeen = Number(localStorage.getItem(readStorageKey) || "0");
          setUnreadMsgCount(Math.max(0, incoming.length - lastSeen));
        }
      } catch {}
    };
    checkMessages();
    const timer = setInterval(checkMessages, 4000);
    return () => clearInterval(timer);
  }, [currentUser, activeNav]);

  const handlePublishNewPost = async (newPost: any) => {
    const rawImages: string[] =
      Array.isArray(newPost.images) && newPost.images.length > 0
        ? newPost.images
        : newPost.image
        ? [newPost.image]
        : [];

    const validImages = rawImages.filter((img) => img && img.length > 30);

    const dbPayload = {
      owner_name: currentUser,
      title: newPost.title,
      description: newPost.description || "",
      category: newPost.category,
      property_type: newPost.property_type || "Flat",
      floor: newPost.floor || "3rd",
      price: Number(String(newPost.price || 0).replace(/,/g, "")) || 0,
      district: "Dhaka",
      thana: newPost.locationName || "Shampur",
      specific_area: newPost.locationName,
      lat: Number(newPost.lat) || 23.6943,
      lng: Number(newPost.lng) || 90.4357,
      beds: Number(newPost.rooms) || 2,
      baths: Number(newPost.baths) || 1,
      sqft: Number(newPost.sqft) || 850,
      images: validImages,
      video_url: newPost.video_url || "",
      status: "Available",
      is_verified: false,
    };

    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_property", payload: dbPayload }),
      });
      const json = await res.json();
      if (json.data) {
        setProperties((prev) => [json.data, ...prev]);
        showToast("Property published live to everyone!");
        pushLiveNotification({
          type: "Updates",
          title: "New Post Published Live!",
          desc: `Your post "${newPost.title}" is now live in ${newPost.category}.`,
        });
      } else {
        showToast(json.error || "Could not save to database. Check SQL setup.");
      }
    } catch {
      showToast("Network error while saving post.");
    }
    setActiveNav("home");
  };

  const handleUpdatePostStatus = async (id: string, status: "Available" | "Sold" | "Rented") => {
    const strId = String(id);
    setProperties((prev) => {
      const updated = prev.map((p) => (String(p.id) === strId ? { ...p, status } : p));
      if (typeof window !== "undefined") {
        try {
          const lightCache = updated.slice(0, 6).map((item) => ({
            ...item,
            images: Array.isArray(item.images) ? item.images.slice(0, 1) : [],
          }));
          localStorage.setItem("bk_cached_feed_v1", JSON.stringify(lightCache));
        } catch {}
      }
      return updated;
    });

    showToast(`Listing marked as ${status}!`);

    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_property_status",
          payload: { id: strId, status },
        }),
      });
    } catch {}
  };

  const handleTrackGPS = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserGPS({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationLabel("Live GPS Location");
          showToast("Live GPS location updated!");
        },
        () => showToast("Please allow GPS permission in browser.")
      );
    }
  };

  const handleResetFilters = () => {
    setFilters({
      radiusMeters: 0,
      division: "All Divisions",
      district: "All Districts",
      thana: "All Areas",
      specificArea: "",
      propertyType: "All Types",
      minRooms: "Any",
      maxBudget: 50000,
    });
    setSearchQuery("");
    setActiveCategory("All");
    setReturnToProperty(null);
    setActiveNav("home");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSave = async (id: string) => {
    const strId = String(id);
    const alreadySaved = savedIds.includes(strId);
    const updated = alreadySaved
      ? savedIds.filter((x) => x !== strId)
      : [...savedIds, strId];

    setSavedIds(updated);
    localStorage.setItem(`bk_saved_${currentUser}`, JSON.stringify(updated));

    const targetProp = properties.find((p) => String(p.id) === strId);
    if (!alreadySaved) {
      setSavedBadgeSeen(false);
      showToast("Saved to Wishlist!");
      pushLiveNotification({
        type: "Likes",
        title: "Property Saved",
        desc: `You saved "${targetProp?.title || "a property"}" to your wishlist.`,
      });
    } else {
      showToast("Removed from Saved Properties.");
    }

    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_save_property",
          payload: { user_name: currentUser, property_id: strId, saved: !alreadySaved },
        }),
      });
    } catch {}
  };

  const mappedPostsForViews: PropertyPost[] = properties.map((p) => ({
    id: String(p.id),
    title: p.title,
    category: (p.category as any) || "Rent",
    price: Number(p.price || 0).toLocaleString(),
    period: "/ Month",
    locationName: p.thana ? `${p.thana}, ${p.district}` : p.district || "Dhaka",
    lat: p.lat || 23.6943,
    lng: p.lng || 90.4357,
    image: p.images?.[0] || "",
    rooms: p.beds || 1,
    baths: p.baths || 1,
    sqft: p.sqft || 500,
    verified: !!p.is_verified,
    ownerName: p.owner_name || currentUser,
    ownerPhone: "01711-000000",
    likes: 1,
    comments: 0,
    shares: 0,
    reports: 0,
    isNew: true,
    status: p.status || "Available",
    privacy: "Public",
  }));

  const cleanSearchQ = searchQuery.trim().toLowerCase();
  const matchedUsers =
    cleanSearchQ.length > 0
      ? allProfiles.filter((u) => u.user_name?.toLowerCase().includes(cleanSearchQ))
      : [];

  const onlineUsersList = liveOnlineUserNames
    .filter((name) => name && name !== currentUser)
    .map((name) => {
      const found = allProfiles.find((u) => u.user_name === name);
      return found || { user_name: name };
    })
    .slice(0, 6);

  const profileDropdownItems = [
    {
      label: "My Profile",
      icon: User,
      badge: 0,
      action: () => {
        setViewingProfileName(currentUser);
        setProfileInitialTab("listings");
        setActiveNav("profile");
      },
    },
    {
      label: "My Listings",
      icon: Home,
      badge: 0,
      action: () => {
        setViewingProfileName(currentUser);
        setProfileInitialTab("listings");
        setActiveNav("profile");
      },
    },
    {
      label: "Saved Properties",
      icon: Heart,
      badge: savedBadgeSeen ? 0 : savedIds.length,
      action: () => {
        setSavedBadgeSeen(true);
        setViewingProfileName(currentUser);
        setProfileInitialTab("saved");
        setActiveNav("profile");
      },
    },
    {
      label: "Reviews",
      icon: Award,
      badge: 0,
      action: () => {
        setViewingProfileName(currentUser);
        setProfileInitialTab("reviews");
        setActiveNav("profile");
      },
    },
    {
      label: "Settings",
      icon: Settings,
      badge: 0,
      action: () => {
        setSettingsSubView(null);
        setActiveNav("settings");
      },
    },
    {
      label: "Help & Support",
      icon: HelpCircle,
      badge: 0,
      action: () => setActiveNav("more"),
    },
  ];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden lg:overscroll-none w-full overflow-x-clip bg-[#F1F5FB] text-slate-900 flex flex-col pb-24 lg:pb-0">
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-7 h-16 shrink-0 flex items-center justify-between gap-4 shadow-2xs">
        <div onClick={handleResetFilters} className="flex items-center gap-2.5 pro-lift shrink-0 cursor-pointer">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1D61E7] to-[#2563EB] flex items-center justify-center text-white shadow-md shadow-blue-500/25">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
              Basha<span className="text-[#1D61E7]">Khuji</span>
            </h1>
            <p className="text-[10px] font-semibold text-slate-500 mt-0.5">Find Home &amp; Mess</p>
          </div>
        </div>

        <div className="hidden md:block relative flex-1 max-w-2xl">
          <div className="flex items-center bg-[#F4F7FB] rounded-full px-4 py-2 border border-slate-200/70 focus-within:border-[#1D61E7] focus-within:bg-white transition-all shadow-2xs">
            <Search className="w-4 h-4 text-slate-400 mr-2.5" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowUserDropdown(true)}
              onBlur={() => setTimeout(() => setShowUserDropdown(false), 200)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowUserDropdown(true);
                if (activeNav !== "home") setActiveNav("home");
              }}
              placeholder="Search by location, area, property or owner name..."
              className="bg-transparent text-sm w-full outline-none text-slate-700 placeholder:text-slate-400"
            />
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-1.5 bg-white text-slate-700 hover:text-[#1D61E7] px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs border border-slate-200/80 pro-lift cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D61E7]" />
              Filter
            </motion.button>
          </div>

          {showUserDropdown && matchedUsers.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 px-3 py-1 uppercase">
                People &amp; Owners ({matchedUsers.length})
              </p>
              {matchedUsers.slice(0, 6).map((u) => {
                const userImg =
                  u.avatar_url ||
                  (typeof window !== "undefined" ? localStorage.getItem(`bk_avatar_${u.user_name}`) : "") ||
                  "";
                return (
                  <div
                    key={u.user_name}
                    onMouseDown={() => {
                      setViewingProfileName(u.user_name);
                      setProfileInitialTab("listings");
                      setActiveNav("profile");
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-blue-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#1D61E7] text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                        {userImg ? (
                          <img src={userImg} alt={u.user_name} className="w-full h-full object-cover" />
                        ) : (
                          u.user_name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <p className="text-xs font-extrabold text-slate-800">{u.user_name}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#1D61E7] flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5" /> View Profile
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {isAdminUser && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsAdminStudioOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-extrabold shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin Studio</span>
            </motion.button>
          )}

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => openDualCreateModal("full")}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#1D61E7] to-[#2563EB] hover:opacity-95 text-white text-xs font-extrabold shadow-sm shadow-blue-500/25 cursor-pointer pro-lift"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> Create Post
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsNotifDrawerOpen((prev) => !prev)}
            className="relative p-2.5 rounded-full bg-slate-100/80 hover:bg-blue-50 text-slate-700 pro-lift cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center shadow-xs">
                {unreadNotifCount}
              </span>
            )}
          </motion.button>

          <div className="hidden lg:block relative">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:border-[#1D61E7] bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
            >
              <div className="relative w-8 h-8 shrink-0">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-[#1D61E7] font-extrabold text-xs flex items-center justify-center overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={currentUser} className="w-full h-full object-cover" />
                  ) : (
                    currentUser.slice(0, 2).toUpperCase()
                  )}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>
              <span className="text-xs font-extrabold text-slate-800">{currentUser}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </motion.button>

            <AnimatePresence>
              {profileMenuOpen && (
                <>
                  <div onClick={() => setProfileMenuOpen(false)} className="fixed inset-0 z-[9998]" />
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-2 z-[9999] space-y-1"
                  >
                    <div className="flex items-center gap-3 p-2.5 border-b border-slate-100 mb-1">
                      <div className="relative w-10 h-10 shrink-0">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-[#1D61E7] font-extrabold text-sm flex items-center justify-center overflow-hidden">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt={currentUser} className="w-full h-full object-cover" />
                          ) : (
                            currentUser.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900 truncate">{currentUser}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {userEmail || `@${currentUser.toLowerCase().replace(/\s+/g, "")}`}
                        </p>
                      </div>
                    </div>
                    {profileDropdownItems.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            item.action();
                          }}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#1D61E7] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <ItemIcon className="w-4 h-4" />
                            {item.label}
                          </span>
                          {item.badge > 0 && (
                            <span className="bg-red-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <div className="pt-1 mt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setProfileMenuOpen(false);
                          handleLogoutWithAlert();
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setProfileMenuOpen(false);
                          handleLogoutWithAlert();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-extrabold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <div className="w-full px-3 sm:px-4 lg:px-7 py-4 sm:py-5 lg:py-0 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start lg:flex-1 lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
        <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:py-5 flex-col justify-between space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-3.5 shadow-2xs space-y-1">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => openDualCreateModal("full")}
              className="w-full py-3 px-4 bg-gradient-to-r from-[#1D61E7] to-[#2563EB] hover:opacity-95 text-white rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 pro-lift mb-3 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Post Property Free
            </motion.button>
            {[
              { id: "home", icon: Home, label: "Home", badge: 0 },
              { id: "messages", icon: MessageSquare, label: "Messages", badge: unreadMsgCount },
              { id: "profile", icon: User, label: "My Profile", badge: 0 },
              { id: "notifications", icon: Bell, label: "Notifications", badge: unreadNotifCount },
              { id: "saved_shortcut", icon: Heart, label: "Saved Properties", badge: savedBadgeSeen ? 0 : savedIds.length },
              { id: "settings", icon: Settings, label: "Settings", badge: 0 },
              { id: "more", icon: MoreHorizontal, label: "More", badge: 0 },
            ].map((nav) => {
              const isActive = activeNav === nav.id;
              return (
                <motion.button
                  key={nav.id}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    if (nav.id === "profile") {
                      setViewingProfileName(currentUser);
                      setProfileInitialTab("listings");
                      setActiveNav("profile");
                    } else if (nav.id === "saved_shortcut") {
                      setSavedBadgeSeen(true);
                      setViewingProfileName(currentUser);
                      setProfileInitialTab("saved");
                      setActiveNav("profile");
                    } else {
                      if (nav.id === "settings") setSettingsSubView(null);
                      setReturnToProperty(null);
                      setActiveNav(nav.id as any);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-blue-50/90 text-[#1D61E7] border-l-4 border-[#1D61E7]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <nav.icon className={`w-4 h-4 ${isActive ? "text-[#1D61E7]" : "text-slate-500"}`} />
                    {nav.label}
                  </span>
                  {nav.badge > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                      {nav.badge}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
          <div className="pt-3">
            <CuteSupportMascot
              currentUser={currentUser}
              adminUsername={ADMIN_USERNAME}
              isAdmin={isAdminUser}
              variant="card"
            />
          </div>

          <div className="mt-4 bg-gradient-to-br from-blue-50 to-indigo-50/70 border border-blue-100 rounded-3xl p-4 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[#1D61E7] font-extrabold text-xs mb-1">
              <Award className="w-4 h-4 shrink-0" />
              100% Free Organic Reach
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              No boost needed. Every post reaches real tenants &amp; buyers fairly across categories.
            </p>
          </div>
        </aside>

        <main className={activeNav === "home" ? "lg:col-span-6 xl:col-span-7 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:py-5 lg:pr-1 space-y-4 min-w-0" : "lg:col-span-9 xl:col-span-10 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:py-5 min-w-0"}>
          {activeNav === "messages" && (
            <ChatPageView
              currentUserName={currentUser}
              initialPartnerName={chatPartner}
              activeProperty={chatProperty}
              allPosts={mappedPostsForViews}
              onBackHome={() => {
                if (returnToProperty) {
                  setSelectedProperty(returnToProperty);
                  setReturnToProperty(null);
                }
                setActiveNav("home");
              }}
              onViewListing={(p) => {
                const found = properties.find((x) => String(x.id) === p.id);
                if (found) setSelectedProperty(found);
              }}
              onOpenUserProfile={(owner) => {
                setViewingProfileName(owner);
                setProfileInitialTab("listings");
                setActiveNav("profile");
              }}
            />
          )}

          {activeNav === "profile" && (
            <ProfilePageView
              profileName={viewingProfileName}
              currentUserName={currentUser}
              userEmail={userEmail}
              userCategories={userCategories}
              userPosts={mappedPostsForViews}
              savedPosts={mappedPostsForViews.filter((p) => savedIds.includes(p.id))}
              messagesCount={totalMessagesCount}
              recentNotifications={notifications.slice(0, 5)}
              followedOwners={followedOwners}
              avatarUrl={viewingProfileName === currentUser ? avatarUrl : undefined}
              initialPcTab={profileInitialTab}
              onUpdateAvatar={(img) => setAvatarUrl(img)}
              onToggleFollow={(owner) => {
                const isAlready = followedOwners.includes(owner);
                setFollowedOwners((prev) =>
                  isAlready ? prev.filter((x) => x !== owner) : [...prev, owner]
                );
                if (!isAlready) {
                  pushLiveNotification({
                    type: "Updates",
                    title: "New Following",
                    desc: `You started following ${owner}.`,
                  });
                }
              }}
              onUpdatePostStatus={handleUpdatePostStatus}
              onUpdatePostPrivacy={() => showToast("Privacy updated!")}
              onDeletePost={(id) => {
                setProperties((prev) => prev.filter((p) => String(p.id) !== id));
                showToast("Post deleted.");
              }}
              onStartChat={() => {
                setChatPartner(viewingProfileName);
                setActiveNav("messages");
              }}
              onEditProfile={() => {
                setSettingsSubView("Edit Profile");
                setActiveNav("settings");
              }}
              onCreatePost={() => openDualCreateModal("full")}
              onBackHome={() => setActiveNav("home")}
              onSelectPost={(p) => {
                const found = properties.find((x) => String(x.id) === p.id);
                if (found) setSelectedProperty(found);
              }}
              onOpenSettings={() => {
                setSettingsSubView(null);
                setActiveNav("settings");
              }}
              onOpenNotifications={() => setActiveNav("notifications")}
              onOpenSaved={() => setActiveNav("more")}
              onLogout={handleLogoutWithAlert}
              showToast={showToast}
            />
          )}

          {activeNav === "settings" && (
            <SettingsView
              userName={currentUser}
              userEmail={userEmail}
              avatarUrl={avatarUrl}
              userCategories={userCategories}
              myPosts={mappedPostsForViews.filter((p) => p.ownerName === currentUser)}
              initialSubView={settingsSubView}
              onUpdateUser={(newName, newCats) => {
                setCurrentUser(newName);
                setViewingProfileName(newName);
                setUserCategories(newCats);
                if (typeof window !== "undefined") {
                  localStorage.setItem("bk_session_name", newName);
                  localStorage.setItem("bk_session_cats", JSON.stringify(newCats));
                  if (userEmail) {
                    localStorage.setItem(`bk_saved_name_${userEmail}`, newName);
                    localStorage.setItem(`bk_saved_cats_${userEmail}`, JSON.stringify(newCats));
                  }
                }
                setSettingsSubView(null);
              }}
              onLogout={handleLogoutWithAlert}
              onBackHome={() => {
                setSettingsSubView(null);
                setActiveNav("home");
              }}
              showToast={showToast}
            />
          )}

          {activeNav === "notifications" && (
            <NotificationsPageView
              notifications={notifications}
              onMarkAllRead={handleMarkAllNotifsRead}
              onMarkOneRead={handleMarkOneNotifRead}
              onToggleSpam={handleToggleNotifSpam}
              onDeleteNotification={handleDeleteNotif}
              onBackHome={() => setActiveNav("home")}
              onOpenSettings={() => {
                setSettingsSubView(null);
                setActiveNav("settings");
              }}
            />
          )}

          {activeNav === "more" && (
            <MorePageView
              userName={currentUser}
              savedProperties={properties.filter((p) => savedIds.includes(String(p.id)))}
              onToggleSave={toggleSave}
              onSelectProperty={(item) => setSelectedProperty(item)}
              onBackHome={() => setActiveNav("home")}
              showToast={showToast}
            />
          )}

          {activeNav === "home" && (
            <>
              <div className="relative md:hidden">
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 flex items-center bg-white rounded-full px-4 py-2.5 border border-slate-200 focus-within:border-[#1D61E7] shadow-xs">
                    <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onFocus={() => setShowUserDropdown(true)}
                      onBlur={() => setTimeout(() => setShowUserDropdown(false), 200)}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowUserDropdown(true);
                      }}
                      placeholder="Search by location, area, property or owner..."
                      className="bg-transparent text-sm w-full outline-none"
                    />
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsFilterOpen(true)}
                    className="p-3 bg-[#1D61E7] text-white rounded-full shadow-sm shadow-blue-500/30 pro-lift shrink-0"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </motion.button>
                </div>

                {showUserDropdown && matchedUsers.length > 0 && (
                  <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 px-3 py-1 uppercase">
                      People &amp; Owners ({matchedUsers.length})
                    </p>
                    {matchedUsers.slice(0, 6).map((u) => {
                      const userImg =
                        u.avatar_url ||
                        (typeof window !== "undefined" ? localStorage.getItem(`bk_avatar_${u.user_name}`) : "") ||
                        "";
                      return (
                        <div
                          key={u.user_name}
                          onMouseDown={() => {
                            setViewingProfileName(u.user_name);
                            setProfileInitialTab("listings");
                            setActiveNav("profile");
                          }}
                          className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-blue-50 cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#1D61E7] text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                              {userImg ? (
                                <img src={userImg} alt={u.user_name} className="w-full h-full object-cover" />
                              ) : (
                                u.user_name.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <p className="text-xs font-extrabold text-slate-800">{u.user_name}</p>
                          </div>
                          <span className="text-[11px] font-semibold text-[#1D61E7] flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5" /> View Profile
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <HeroBanner onExplore={() => setIsFilterOpen(true)} />

              <div className="bg-white rounded-3xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs space-y-3">
                <div className="flex items-center gap-2.5">
                  <div
                    onClick={() => {
                      setViewingProfileName(currentUser);
                      setActiveNav("profile");
                    }}
                    className="w-10 h-10 rounded-full bg-blue-100 text-[#1D61E7] font-extrabold text-xs flex items-center justify-center overflow-hidden shrink-0 cursor-pointer ring-2 ring-blue-50"
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={currentUser} className="w-full h-full object-cover" />
                    ) : (
                      currentUser.slice(0, 2).toUpperCase()
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openDualCreateModal("quick")}
                    className="flex-1 min-w-0 text-left bg-[#F4F7FB] hover:bg-slate-200/70 text-slate-500 text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full transition-colors cursor-pointer truncate"
                  >
                    Share something or post a property...
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => openDualCreateModal("full")}
                    className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#1D61E7] to-[#2563EB] hover:opacity-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-blue-500/20 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" /> Post
                  </motion.button>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2.5 pt-2 border-t border-slate-100 flex-wrap">
                  <button
                    type="button"
                    onClick={() => openDualCreateModal("full")}
                    className="px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-[#1D61E7] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" /> Photo
                  </button>

                  <button
                    type="button"
                    onClick={() => openDualCreateModal("full")}
                    className="px-3 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" /> Video
                  </button>

                  <button
                    type="button"
                    onClick={() => openDualCreateModal("full")}
                    className="px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Location
                  </button>

                  <button
                    type="button"
                    onClick={() => openDualCreateModal("quick")}
                    className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <BarChart2 className="w-3.5 h-3.5" /> Poll
                  </button>
                </div>
              </div>

              <div className="w-full flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => (
                  <motion.button
                    key={cat}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap pro-lift cursor-pointer ${
                      activeCategory === cat
                        ? "bg-[#1D61E7] text-white shadow-sm shadow-blue-500/25"
                        : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50"
                    }`}
                  >
                    {cat}
                  </motion.button>
                ))}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div
                      key={n}
                      className="bg-white rounded-3xl border border-slate-200/80 p-3.5 space-y-3 animate-pulse"
                    >
                      <div className="h-44 w-full rounded-2xl bg-slate-200/80" />
                      <div className="h-4 w-3/4 rounded-lg bg-slate-200/80" />
                      <div className="h-3 w-1/2 rounded-lg bg-slate-100" />
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-200" />
                          <div className="h-3 w-16 rounded bg-slate-200" />
                        </div>
                        <div className="h-6 w-20 rounded-xl bg-blue-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : properties.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3">
                  <p className="text-sm font-extrabold text-slate-800">No Properties Posted Yet</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Your feed has zero fake/demo posts. Click below to publish your first real property or community post!
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openDualCreateModal("full")}
                    className="px-6 py-2.5 bg-[#1D61E7] text-white text-xs font-bold rounded-full shadow-sm pro-lift cursor-pointer"
                  >
                    + Post Property Free
                  </motion.button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                    <AnimatePresence>
                      {properties.map((property) => {
                        const postOwner = property.owner_name || property.ownerName || "";
                        return (
                          <OrganicPropertyCard
                            key={property.id}
                            property={property}
                            currentUser={currentUser}
                            isSaved={savedIds.includes(String(property.id))}
                            isFollowing={followedOwners.includes(postOwner)}
                            onToggleSave={toggleSave}
                            onToggleFollow={async (owner) => {
                              const isAlready = followedOwners.includes(owner);
                              setFollowedOwners((prev) =>
                                isAlready ? prev.filter((x) => x !== owner) : [...prev, owner]
                              );
                              if (!isAlready) {
                                showToast(`You are now following ${owner}!`);
                                pushLiveNotification({
                                  type: "Updates",
                                  title: "New Following",
                                  desc: `You started following ${owner}.`,
                                });
                              } else {
                                showToast(`Unfollowed ${owner}.`);
                              }
                              try {
                                await fetch("/api/db", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    action: "toggle_follow",
                                    payload: { targetUser: owner, currentUser },
                                  }),
                                });
                                if (!isAlready) {
                                  await fetch("/api/db", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      action: "push_remote_notification",
                                      payload: {
                                        to_user: owner,
                                        from_user: currentUser,
                                        type: "Updates",
                                        title: `${currentUser} started following you`,
                                        desc: `${currentUser} is now following your listings.`,
                                      },
                                    }),
                                  });
                                }
                              } catch {}
                            }}
                            onExploreDetails={(p) => setSelectedProperty(p)}
                            onOpenOwnerProfile={(owner) => {
                              setViewingProfileName(owner);
                              setProfileInitialTab("listings");
                              setActiveNav("profile");
                            }}
                            showToast={showToast}
                          />
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  {hasMore && (
                    <div className="pt-2 flex justify-center">
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        disabled={loadingMore}
                        onClick={() => {
                          const next = page + 1;
                          setPage(next);
                          fetchProperties(next, false);
                        }}
                        className="px-6 py-2.5 bg-white border border-slate-200 hover:border-[#1D61E7] text-xs font-bold text-[#1D61E7] rounded-full shadow-2xs pro-lift cursor-pointer"
                      >
                        {loadingMore ? "Loading..." : "Load More Posts →"}
                      </motion.button>
                    </div>
                  )}
                </>
              )}

              <div className="lg:hidden">
                <CuteSupportMascot
                  currentUser={currentUser}
                  adminUsername={ADMIN_USERNAME}
                  isAdmin={isAdminUser}
                  variant="floating"
                />
              </div>
            </>
          )}
        </main>


        {activeNav === "home" && (
          <aside className="hidden lg:flex lg:col-span-3 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:py-5 lg:pr-1 flex-col space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#1D61E7]" /> Quick Filters
                </h4>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-[#1D61E7] cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "House Rent", val: "Rent", icon: Home },
                  { label: "Mess / Seat", val: "Mess / Sublet", icon: Users },
                  { label: "Buy & Sell", val: "Buy & Sell", icon: Building2 },
                  { label: "Sublet", val: "Mess / Sublet", icon: RefreshCw },
                ].map((item) => {
                  const FilterIcon = item.icon;
                  const isSelected = activeCategory === item.val;
                  return (
                    <motion.button
                      key={item.label}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setActiveCategory(item.val)}
                      className={`py-2 px-3 rounded-full border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#1D61E7] bg-[#1D61E7] text-white shadow-xs"
                          : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#1D61E7]"
                      }`}
                    >
                      <FilterIcon className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-[#1D61E7]"}`} />
                      <span>{item.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-700">Budget Range</span>
                  <span className="text-[#1D61E7]">৳{filters.maxBudget.toLocaleString()}+</span>
                </div>
                <input
                  type="range"
                  min={2000}
                  max={100000}
                  step={1000}
                  value={filters.maxBudget}
                  onChange={(e) => setFilters({ ...filters, maxBudget: Number(e.target.value) })}
                  className="w-full accent-[#1D61E7] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-semibold">
                  <span>৳0</span>
                  <span>৳50,000+</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Location</label>
                <select
                  value={filters.district}
                  onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                  className="w-full p-2.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/70 outline-none focus:border-[#1D61E7]"
                >
                  <option value="All Districts">Select District (All 64)</option>
                  {ALL_64_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsFilterOpen(true)}
                className="w-full py-2.5 bg-gradient-to-r from-[#1D61E7] to-[#2563EB] hover:opacity-95 text-white rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm pro-lift cursor-pointer"
              >
                Apply Filters <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>


            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600" /> Popular Areas
                </h4>
                {isAdminUser ? (
                  <button
                    type="button"
                    onClick={() => setIsAdminStudioOpen(true)}
                    className="text-xs font-bold text-[#1D61E7] cursor-pointer"
                  >
                    Edit Photos →
                  </button>
                ) : (
                  <span onClick={() => setIsFilterOpen(true)} className="text-xs font-bold text-[#1D61E7] cursor-pointer">
                    See All →
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {popularAreas.map((loc, idx) => {
                  const gradients = [
                    "from-[#0F172A] via-[#1E3A8A] to-[#2563EB]",
                    "from-[#064E3B] via-[#047857] to-[#10B981]",
                    "from-[#1E1B4B] via-[#3730A3] to-[#4F46E5]",
                    "from-[#0C4A6E] via-[#0369A1] to-[#0284C7]",
                  ];
                  return (
                    <motion.div
                      key={loc.name + idx}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSearchQuery(loc.name)}
                      className={`relative h-24 rounded-2xl overflow-hidden cursor-pointer group pro-lift bg-gradient-to-br ${
                        gradients[idx % gradients.length]
                      } shadow-2xs`}
                    >
                      {loc.img ? (
                        <img
                          src={loc.img}
                          alt={loc.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <svg viewBox="0 0 80 50" className="absolute right-0 top-0 h-16 w-auto opacity-25 pointer-events-none">
                          <rect x="10" y="10" width="22" height="40" rx="3" fill="#FFFFFF" />
                          <rect x="38" y="4" width="26" height="46" rx="3" fill="#FFFFFF" />
                        </svg>
                      )}
                      <div className="absolute inset-x-1.5 bottom-1.5 bg-white/95 backdrop-blur-xs rounded-xl px-2.5 py-1 flex items-center gap-1 shadow-xs">
                        <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                        <span className="text-[11px] font-extrabold text-slate-900 truncate">{loc.name}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Online Now
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveNav("messages")}
                  className="text-xs font-bold text-[#1D61E7] cursor-pointer"
                >
                  See All →
                </button>
              </div>

              {onlineUsersList.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No other members online right now. Share BashaKhuji to connect!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {onlineUsersList.map((u) => {
                    const onlineUserImg =
                      u.avatar_url ||
                      (typeof window !== "undefined" ? localStorage.getItem(`bk_avatar_${u.user_name}`) : "") ||
                      "";
                    return (
                      <div
                        key={u.user_name}
                        className="flex items-center justify-between gap-2 p-1.5 rounded-2xl hover:bg-slate-50 transition-colors"
                      >
                        <div
                          onClick={() => {
                            setViewingProfileName(u.user_name);
                            setProfileInitialTab("listings");
                            setActiveNav("profile");
                          }}
                          className="flex items-center gap-2.5 cursor-pointer min-w-0"
                        >
                          <div className="relative w-9 h-9 shrink-0">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-[#1D61E7] font-extrabold text-xs flex items-center justify-center overflow-hidden">
                              {onlineUserImg ? (
                                <img src={onlineUserImg} alt={u.user_name} className="w-full h-full object-cover" />
                              ) : (
                                u.user_name.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900 truncate">{u.user_name}</p>
                            <p className="text-[10px] font-semibold text-emerald-600">● Active now</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setChatPartner(u.user_name);
                            setActiveNav("messages");
                          }}
                          className="p-2 rounded-xl bg-blue-50 hover:bg-[#1D61E7] text-[#1D61E7] hover:text-white transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>


      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <motion.button whileTap={{ scale: 0.88 }} onClick={handleResetFilters} className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${activeNav === "home" ? "text-[#1D61E7]" : "text-slate-500"}`}>
          <Home className="w-5 h-5" />
          <span>Home</span>
        </motion.button>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => { setReturnToProperty(null); setActiveNav("messages"); }} className={`relative flex flex-col items-center gap-0.5 text-[10px] font-bold ${activeNav === "messages" ? "text-[#1D61E7]" : "text-slate-500"}`}>
          <MessageSquare className="w-5 h-5" />
          {unreadMsgCount > 0 && (
            <span className="absolute -top-1 right-1 min-w-[15px] h-[15px] px-1 bg-red-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center">
              {unreadMsgCount}
            </span>
          )}
          <span>Messages</span>
        </motion.button>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => openDualCreateModal("full")} className="-mt-7 w-13 h-13 rounded-full bg-[#1D61E7] text-white flex items-center justify-center shadow-lg shadow-blue-600/35 border-4 border-white">
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </motion.button>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => setActiveNav("notifications")} className={`relative flex flex-col items-center gap-0.5 text-[10px] font-bold ${activeNav === "notifications" ? "text-[#1D61E7]" : "text-slate-500"}`}>
          <Bell className="w-5 h-5" />
          {unreadNotifCount > 0 && (
            <span className="absolute -top-1 right-1 min-w-[15px] h-[15px] px-1 bg-red-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center">
              {unreadNotifCount}
            </span>
          )}
          <span>Notifications</span>
        </motion.button>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => { setViewingProfileName(currentUser); setProfileInitialTab("listings"); setActiveNav("profile"); }} className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${activeNav === "profile" ? "text-[#1D61E7]" : "text-slate-500"}`}>
          <User className="w-5 h-5" />
          <span>Profile</span>
        </motion.button>
      </nav>

      <NotificationDrawer
        open={isNotifDrawerOpen}
        notifications={notifications}
        onClose={() => setIsNotifDrawerOpen(false)}
        onMarkAllRead={handleMarkAllNotifsRead}
        onMarkOneRead={handleMarkOneNotifRead}
        onViewAllPage={() => setActiveNav("notifications")}
      />

      <CreatePostModal
        open={isCreateOpen}
        userName={currentUser}
        initialMode={createInitialMode}
        initialDraftText={composerDraft}
        onClose={() => setIsCreateOpen(false)}
        onPublishPost={handlePublishNewPost}
      />

      <AdvancedFilterModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        setFilters={setFilters}
        onApply={() => fetchProperties(0, true)}
        onReset={handleResetFilters}
        onTrackGPS={handleTrackGPS}
        currentLocationName={locationLabel}
      />

      <PropertyDetailsModal
        property={selectedProperty}
        currentUser={currentUser}
        onClose={() => setSelectedProperty(null)}
        onOpenRouteMap={(p) => setRouteProperty(p)}
        onStartChat={(owner, title) => {
          setReturnToProperty(selectedProperty);
          setSelectedProperty(null);
          setChatPartner(owner);
          const found = mappedPostsForViews.find((x) => x.title === title) || null;
          setChatProperty(found);
          setActiveNav("messages");
        }}
      />

      <BlueRouteMapModal
        isOpen={!!routeProperty}
        onClose={() => setRouteProperty(null)}
        property={routeProperty}
      />

      <AdminStudioModal
        open={isAdminStudioOpen}
        heroSlides={heroSlides}
        popularAreas={popularAreas}
        onSaveMedia={async (newSlides, newAreas) => {
          setHeroSlides(newSlides);
          setPopularAreas(newAreas);
          localStorage.setItem("bk_admin_hero_slides", JSON.stringify(newSlides));
          localStorage.setItem("bk_admin_popular_areas", JSON.stringify(newAreas));
          try {
            for (let i = 0; i < newSlides.length; i++) {
              await fetch("/api/db", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "save_site_media",
                  payload: {
                    heroSlides: newSlides.map((item, idx) =>
                      idx === i ? item : { ...item, image: undefined }
                    ),
                    popularAreas: [],
                  },
                }),
              });
            }
            for (let i = 0; i < newAreas.length; i++) {
              await fetch("/api/db", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "save_site_media",
                  payload: {
                    heroSlides: [],
                    popularAreas: newAreas.map((item, idx) =>
                      idx === i ? item : { ...item, img: undefined }
                    ),
                  },
                }),
              });
            }
          } catch {}
          showToast("Admin banners & popular areas updated live for everyone!");
        }}
        onResetDefaults={async () => {
          setHeroSlides(DEFAULT_HERO_SLIDES);
          setPopularAreas(DEFAULT_POPULAR_AREAS);
          localStorage.removeItem("bk_admin_hero_slides");
          localStorage.removeItem("bk_admin_popular_areas");
          try {
            await fetch("/api/db", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "save_site_media",
                payload: {
                  heroSlides: DEFAULT_HERO_SLIDES,
                  popularAreas: DEFAULT_POPULAR_AREAS,
                },
              }),
            });
          } catch {}
          showToast("Reset to default banners!");
        }}
        onClose={() => setIsAdminStudioOpen(false)}
      />
    </div>
  );
}

export { MainDashboard };
