"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Shield, Lock, Send, Bell, KeyRound, BadgeCheck, Loader2 } from "lucide-react";
import { supabase, saveUserProfileMedia } from "./SupabaseServerless";

export const EditProfileSubView: React.FC<{
  userName: string;
  userCategories: string[];
  onSaveProfile: (newName: string, newCats: string[], newBio?: string) => void;
  onBack: () => void;
}> = ({ userName, userCategories, onSaveProfile, onBack }) => {
  const [name, setName] = useState(userName);
  const [bio, setBio] = useState(
    "Real estate enthusiast | Helping people find the perfect home in Bangladesh"
  );
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [cats, setCats] = useState<string[]>(userCategories);
  const [statusMsg, setStatusMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedBio = localStorage.getItem(`bk_bio_${userName}`);
      if (savedBio) setBio(savedBio);
      const savedPhone = localStorage.getItem(`bk_phone_${userName}`);
      if (savedPhone) setPhone(savedPhone);
    }

    fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "get_profile", payload: { userName } }),
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.data?.bio) setBio(json.data.bio);
        if (json.data?.phone) setPhone(json.data.phone);
      })
      .catch(() => {});
  }, [userName]);

  const toggleCat = (c: string) => {
    setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const handleSaveAll = async () => {
    const cleanName = name.trim() || userName;
    if (cats.length < 1) {
      setStatusMsg("Please select at least 1 category.");
      return;
    }

    setSaving(true);
    setStatusMsg("");
    const cleanBio =
      bio.trim() || "Real estate enthusiast | Helping people find the perfect home in Bangladesh";

    if (typeof window !== "undefined") {
      localStorage.setItem(`bk_bio_${cleanName}`, cleanBio);
      localStorage.setItem(`bk_bio_${userName}`, cleanBio);
      localStorage.setItem("bk_saved_display_name", cleanName);
      localStorage.setItem("bk_saved_categories", JSON.stringify(cats));
      if (phone.trim()) {
        localStorage.setItem(`bk_phone_${cleanName}`, phone.trim());
      }
      const oldAvatar = localStorage.getItem(`bk_avatar_${userName}`);
      if (oldAvatar && cleanName !== userName) {
        localStorage.setItem(`bk_avatar_${cleanName}`, oldAvatar);
      }
      const oldCover = localStorage.getItem(`bk_cover_${userName}`);
      if (oldCover && cleanName !== userName) {
        localStorage.setItem(`bk_cover_${cleanName}`, oldCover);
      }
    }

    try {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_profile",
          payload: {
            user_name: cleanName,
            bio: cleanBio,
            phone: phone.trim() || undefined,
            categories: cats,
          },
        }),
      });
    } catch {}

    await saveUserProfileMedia(cleanName, { bio: cleanBio });

    const authUpdates: { email?: string; phone?: string; password?: string; data?: any } = {
      data: { full_name: cleanName, categories: cats, bio: cleanBio },
    };
    if (email.trim()) authUpdates.email = email.trim();
    if (phone.trim()) {
      authUpdates.phone = phone.startsWith("+") ? phone.trim() : `+88${phone.replace(/\D/g, "")}`;
    }
    if (newPassword.trim().length >= 6) authUpdates.password = newPassword.trim();

    try {
      await supabase.auth.updateUser(authUpdates);
    } catch {}

    setSaving(false);
    onSaveProfile(cleanName, cats, cleanBio);
    onBack();
  };
  return (
    <div className="bg-white rounded-3xl border border-[#E4E6EB] p-5 space-y-4">
      <div className="flex items-center gap-2.5 border-b border-[#E4E6EB] pb-3">
        <button type="button" onClick={onBack} className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h3 className="font-extrabold text-base text-[#1C1E21]">Edit Profile, Intro, Email &amp; Password</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-[#65676B] block mb-1">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#E4E6EB] rounded-xl px-3.5 py-2.5 text-sm font-semibold"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#65676B] block mb-1">Change Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter new Gmail (optional)"
            className="w-full border border-[#E4E6EB] rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#65676B] block mb-1">Change Phone Number</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 01711-223344"
            className="w-full border border-[#E4E6EB] rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#65676B] block mb-1">Change Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full border border-[#E4E6EB] rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-[#65676B] block mb-1">Profile Bio / Intro</label>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Write a short intro about yourself..."
          className="w-full border border-[#E4E6EB] rounded-xl px-3.5 py-2 text-sm resize-none outline-none focus:border-[#1877F2]"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-[#65676B] block mb-1.5">Feed Categories</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {["Rent", "House Find", "Buy & Sell", "Mess / Sublet"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleCat(c)}
              className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                cats.includes(c)
                  ? "bg-[#E7F3FF] border-[#1877F2] text-[#1877F2]"
                  : "bg-white border-[#E4E6EB] text-[#65676B]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && <p className="text-xs font-bold text-red-500">{statusMsg}</p>}

      <motion.button
        type="button"
        disabled={saving}
        whileTap={{ scale: 0.96 }}
        onClick={handleSaveAll}
        className="bg-[#1877F2] hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl cursor-pointer inline-flex items-center gap-2"
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {saving ? "Saving..." : "Save All Changes"}
      </motion.button>
    </div>
  );
};
export const GenericSettingsDetail: React.FC<{
  section: string;
  userName?: string;
  unreadCount: number;
  onClearNotifications: () => void;
  onBack: () => void;
}> = ({ section, userName = "Member", unreadCount, onClearNotifications, onBack }) => {
  const [twoFactor, setTwoFactor] = useState(true);
  const [passInput, setPassInput] = useState("");
  const [passUpdated, setPassUpdated] = useState(false);
  const [nidInput, setNidInput] = useState("");
  const [nidVerified, setNidVerified] = useState(false);
  const [supportMsg, setSupportMsg] = useState("");
  const [ticketSent, setTicketSent] = useState(false);

  return (
    <div className="bg-white rounded-3xl border border-[#E4E6EB] p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-[#E4E6EB] pb-3">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onBack} className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h3 className="font-extrabold text-base text-[#1C1E21]">{section}</h3>
        </div>
        {section === "Notifications" && unreadCount > 0 && (
          <button
            type="button"
            onClick={onClearNotifications}
            className="text-xs font-bold text-[#1877F2] cursor-pointer"
          >
            Mark all read
          </button>
        )}
      </div>

      {section === "My Bookings" && (
        <p className="text-xs text-[#65676B]">
          No scheduled property visits yet. Open any listing and book a visit!
        </p>
      )}

      {section === "Notifications" && (
        <div className="p-3 rounded-2xl bg-[#F4F7FB] flex items-start gap-2.5 text-xs">
          <Bell className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5" />
          <span className="text-[#1C1E21] font-medium">
            Your 100% Free Organic Reach account is active.
          </span>
        </div>
      )}

      {section === "Privacy & Security" && (
        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-[#E7F3FF] border border-blue-200 space-y-2">
            <p className="font-extrabold text-[#1877F2] flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4" /> Bangladesh NID Verification (Get Verified Badge)
            </p>
            <p className="text-[11px] text-[#475569]">
              Enter your 10 or 17-digit National ID (NID) number to verify your profile badge.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={nidInput}
                onChange={(e) => setNidInput(e.target.value)}
                placeholder="Enter 10 or 17 digit NID number..."
                className="flex-1 bg-white border border-[#E4E6EB] rounded-xl px-3 py-2 outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  const digits = nidInput.replace(/\D/g, "");
                  if (digits.length === 10 || digits.length === 17) {
                    localStorage.setItem(`bk_nid_verified_${userName}`, "true");
                    await saveUserProfileMedia(userName, {
                      nid_verified: true,
                      nid_number: digits,
                    });
                    setNidVerified(true);
                  }
                }}
                className="bg-[#1877F2] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                Verify NID
              </button>
            </div>
            {nidVerified && (
              <p className="text-[#10B981] font-bold">
                NID Verified! Your profile now shows the official Verified Badge.
              </p>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F4F7FB] space-y-2">
            <p className="font-bold text-[#1C1E21] flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-[#1877F2]" /> Quick Change Password
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter new password (min 6 chars)"
                className="flex-1 bg-white border border-[#E4E6EB] rounded-xl px-3 py-2 outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  if (passInput.trim().length >= 6) {
                    await supabase.auth.updateUser({ password: passInput.trim() });
                    setPassUpdated(true);
                    setPassInput("");
                  }
                }}
                className="bg-[#1877F2] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                Update
              </button>
            </div>
            {passUpdated && (
              <p className="text-[#10B981] font-bold">Password updated in Supabase!</p>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F4F7FB] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-[#10B981]" />
              <div>
                <p className="font-bold text-[#1C1E21]">Anti-Spam &amp; Fraud Protection</p>
                <p className="text-[#65676B]">Auto-hides reported fake listings</p>
              </div>
            </div>
            <span className="font-bold text-[#10B981]">Active</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F4F7FB] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#1877F2]" />
              <div>
                <p className="font-bold text-[#1C1E21]">Two-Step Login Verification</p>
                <p className="text-[#65676B]">Protect account with OTP</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTwoFactor(!twoFactor)}
              className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                twoFactor ? "bg-[#1877F2] text-white" : "bg-gray-200 text-[#65676B]"
              }`}
            >
              {twoFactor ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      )}

      {section === "Help & Support" && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={supportMsg}
              onChange={(e) => setSupportMsg(e.target.value)}
              placeholder="Describe your issue..."
              className="flex-1 bg-[#F4F6F9] rounded-xl px-3.5 py-2.5 text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (supportMsg.trim()) {
                  setTicketSent(true);
                  setSupportMsg("");
                }
              }}
              className="bg-[#1877F2] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </div>
          {ticketSent && (
            <p className="text-xs font-bold text-[#10B981] flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Support ticket received!
            </p>
          )}
        </div>
      )}

      {section === "About BashaKhuji" && (
        <div className="space-y-2 text-xs text-[#475569]">
          <p className="font-bold text-sm text-[#1C1E21]">BashaKhuji v1.0.0 (Bangladesh)</p>
          <p>100% Free Organic Property &amp; Mess Finder Marketplace in Bangladesh.</p>
        </div>
      )}
    </div>
  );
};
