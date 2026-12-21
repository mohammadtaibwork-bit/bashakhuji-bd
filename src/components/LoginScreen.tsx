"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ChevronLeft, User, Check, Loader2 } from "lucide-react";
import { BrandLogo } from "./ui/BrandLogo";
import { LoginDesktopLeft } from "./LoginDesktopLeft";
import { supabase } from "./SupabaseServerless";

interface LoginScreenProps {
  onBack: () => void;
  onLoginSuccess: (userName: string, selectedCategories: string[], userEmail?: string) => void;
}

const CATEGORIES = [
  { id: "Rent", label: "Rent (ভাড়া)" },
  { id: "House Find", label: "House Find" },
  { id: "Buy & Sell", label: "Buy & Sell" },
  { id: "Mess / Sublet", label: "Mess / Sublet" },
];

export const LoginScreen: React.FC<LoginScreenProps> = ({ onBack, onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [name, setName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedCats, setSelectedCats] = useState<string[]>(["Rent", "House Find"]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const checkGoogleSession = async () => {
      const savedStep = typeof window !== "undefined" ? localStorage.getItem("bk_session_step") : null;
      const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
      if (savedStep === "login" || params?.get("logout") === "1") {
        await supabase.auth.signOut();
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const gName =
          session.user.user_metadata?.full_name ||
          session.user.user_metadata?.name ||
          session.user.email?.split("@")[0] ||
          "Member";
        const gEmail = session.user.email || "";
        const savedCats = session.user.user_metadata?.categories || ["Rent", "House Find"];
        onLoginSuccess(gName, savedCats, gEmail);
      }
    };
    checkGoogleSession();
  }, [onLoginSuccess]);

  const toggleCategory = (catId: string) => {
    setErrorMsg("");
    setSelectedCats((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (isSignUp && selectedCats.length < 2) {
      setErrorMsg("Please select at least 2 categories to create your profile.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    const displayUser = name.trim() || emailOrPhone.split("@")[0] || "Member";
    const contactVal = emailOrPhone.trim();
    setLoading(true);
    try {
      const isEmail = contactVal.includes("@");
      const bdPhone = contactVal.startsWith("+") ? contactVal : `+88${contactVal.replace(/\D/g, "")}`;

      if (isSignUp) {
        const payload = isEmail
          ? { email: contactVal, password, options: { data: { full_name: displayUser, categories: selectedCats } } }
          : { phone: bdPhone, password, options: { data: { full_name: displayUser, categories: selectedCats } } };
        const { data, error } = await supabase.auth.signUp(payload);
        if (error) throw error;
        if (!data.user) throw new Error("Account creation failed. Please try again.");
        onLoginSuccess(displayUser, selectedCats, contactVal);
      } else {
        const payload = isEmail ? { email: contactVal, password } : { phone: bdPhone, password };
        const { data, error } = await supabase.auth.signInWithPassword(payload);
        if (error) throw error;
        if (!data.user) throw new Error("Invalid login credentials.");
        const savedCats = data.user.user_metadata?.categories || selectedCats;
        const savedName = data.user.user_metadata?.full_name || displayUser;
        onLoginSuccess(savedName, savedCats, contactVal);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Invalid email/phone or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg("");
    setGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setErrorMsg(err?.message || "Google login failed. Please try again.");
      setGoogleLoading(false);
    }
  };
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F7F9FC]">
      <LoginDesktopLeft />
      <div className="flex-1 flex flex-col justify-between lg:justify-center px-5 py-6 lg:px-12 relative">
        <div className="w-full max-w-md mx-auto lg:absolute lg:top-8 lg:left-10">
          <motion.button
            type="button"
            onClick={onBack}
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.94 }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1E21] lg:text-[#475569] hover:text-[#1877F2] py-1.5 px-2 rounded-lg cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden lg:inline">Back to home</span>
          </motion.button>
        </div>

        <div className="lg:hidden flex flex-col items-center pt-2 pb-4">
          <BrandLogo size="lg" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[420px] mx-auto lg:bg-white lg:p-8 lg:rounded-3xl lg:shadow-xl lg:shadow-slate-200/70 lg:border lg:border-slate-100"
        >
          <div className="mb-5">
            <h2 className="text-2xl font-extrabold text-[#1C1E21]">
              {isSignUp ? "Create Profile" : "Welcome Back!"}
            </h2>
            <p className="text-xs text-[#65676B] mt-1">
              {isSignUp
                ? "Select at least 2 categories for your organic feed"
                : "Login with Gmail or Phone Number to continue"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignUp && (
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-[#65676B] absolute left-3.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name (e.g. Mohammad Taib)"
                  className="w-full bg-white border border-[#E4E6EB] focus:border-[#1877F2] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#1C1E21] outline-none"
                />
              </div>
            )}

            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-[#65676B] absolute left-3.5" />
              <input
                type="text"
                required
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="Gmail or Phone Number (017...)"
                className="w-full bg-white border border-[#E4E6EB] focus:border-[#1877F2] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#1C1E21] outline-none"
              />
            </div>

            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-[#65676B] absolute left-3.5" />
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full bg-white border border-[#E4E6EB] focus:border-[#1877F2] rounded-xl py-2.5 pl-10 pr-10 text-sm text-[#1C1E21] outline-none"
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 text-[#65676B] hover:text-[#1877F2] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </motion.button>
            </div>

            {isSignUp && (
              <div className="pt-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C1E21]">
                    Choose Interests (Min 2, or All 4)
                  </span>
                  <span className="text-[11px] font-semibold text-[#1877F2]">
                    {selectedCats.length}/4 Selected
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCats.includes(cat.id);
                    return (
                      <motion.button
                        key={cat.id}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleCategory(cat.id)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-[#E7F3FF] border-[#1877F2] text-[#1877F2]"
                            : "bg-white border-[#E4E6EB] text-[#65676B] hover:bg-gray-50"
                        }`}
                      >
                        <span>{cat.label}</span>
                        {active && <Check className="w-3.5 h-3.5" />}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {errorMsg && <p className="text-xs font-semibold text-red-500">{errorMsg}</p>}

            <motion.button
              type="submit"
              disabled={loading || googleLoading}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.96 }}
              className="w-full bg-[#1877F2] hover:bg-[#1565D8] disabled:opacity-60 text-white font-semibold py-3 rounded-xl shadow-md shadow-blue-500/20 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSignUp ? "Create Free Account" : "Login"}</span>
            </motion.button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <div className="h-px bg-[#E4E6EB] flex-1" />
            <span className="text-xs text-[#65676B]">or</span>
            <div className="h-px bg-[#E4E6EB] flex-1" />
          </div>

          <motion.button
            type="button"
            disabled={loading || googleLoading}
            onClick={handleGoogleLogin}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            className="w-full bg-white border border-[#E4E6EB] hover:bg-slate-50 disabled:opacity-60 text-[#1C1E21] font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2.5 text-sm cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
                <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z" />
                <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
            )}
            <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
          </motion.button>

          <p className="text-center text-xs text-[#65676B] mt-5">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg("");
              }}
              className="font-bold text-[#1877F2] hover:underline cursor-pointer"
            >
              {isSignUp ? "Login" : "Sign Up"}
            </button>
          </p>
        </motion.div>
        <div className="lg:hidden h-4" />
      </div>
    </div>
  );
};
