"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  MapPin,
  MessageCircle,
  Download,
  CheckCircle2,
  Share,
  X,
} from "lucide-react";
import { BrandLogo } from "./ui/BrandLogo";
import { CitySkyline } from "./ui/CitySkyline";

interface SplashScreenProps {
  onGetStarted: () => void;
}

const features = [
  { icon: ShieldCheck, color: "text-[#10B981]", label: "100% Verified Listings" },
  { icon: Zap, color: "text-[#F59E0B]", label: "Free Organic Reach" },
  { icon: MapPin, color: "text-[#1877F2]", label: "Accurate Blue Route Map" },
  { icon: MessageCircle, color: "text-[#1877F2]", label: "Direct In-App Chat" },
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    if (standalone) {
      setIsInstalled(true);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleDownloadApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowGuideModal(true);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-white via-[#F0F7FF] to-[#DBEAFE] flex flex-col justify-between overflow-hidden relative">
      <div className="flex-1 w-full max-w-6xl mx-auto px-6 pt-12 md:pt-16 pb-4 flex flex-col md:flex-row items-center justify-between gap-8 z-10">
        {/* Left Side: Animated Logo, Tagline & Interactive Feature Badges */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-lg">
          <motion.div
            initial={{ scale: 0.75, opacity: 0, y: -15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="cursor-pointer"
          >
            <BrandLogo size="lg" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: "easeOut" }}
            className="mt-6 text-[#1877F2] font-semibold italic text-lg md:text-2xl leading-relaxed"
          >
            Your Perfect Home is Just a Search Away!
          </motion.p>

          <div className="hidden md:grid grid-cols-2 gap-3 mt-7 w-full">
            {features.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + idx * 0.1, duration: 0.4 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 bg-white/90 hover:bg-white backdrop-blur-xs px-3.5 py-2.5 rounded-xl border border-blue-100 shadow-xs hover:shadow-md text-xs font-semibold text-[#1C1E21] cursor-pointer select-none transition-shadow"
                >
                  <Icon className={`w-4 h-4 ${item.color}`} />
                  <span>{item.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
        {/* Right Side PC Action Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="hidden md:flex flex-col items-center bg-white/95 backdrop-blur-md p-7 rounded-3xl shadow-xl border border-blue-100 w-full max-w-sm text-center space-y-3.5"
        >
          <span className="bg-[#E7F3FF] text-[#1877F2] text-xs font-bold px-3 py-1 rounded-full">
            Bangladesh&apos;s Trusted Property Marketplace
          </span>
          <h2 className="text-xl font-bold text-[#1C1E21]">
            Rent, Mess, Sublet &amp; Buy-Sell Made Easy
          </h2>
          <p className="text-xs text-[#65676B] leading-relaxed">
            Connect directly with verified house owners and tenants without any middleman or hidden fees.
          </p>

          <motion.button
            type="button"
            onClick={onGetStarted}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="w-full bg-[#1877F2] hover:bg-[#1565D8] text-white font-semibold py-3.5 px-6 rounded-2xl shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 text-base cursor-pointer select-none"
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>

          {!isInstalled ? (
            <motion.button
              type="button"
              onClick={handleDownloadApp}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-extrabold py-3 px-5 rounded-2xl flex items-center justify-center gap-2 text-sm cursor-pointer select-none shadow-2xs"
            >
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Download className="w-4 h-4 text-emerald-600" />
              </motion.span>
              <span>Download App (No Ads • Free)</span>
            </motion.button>
          ) : (
            <div className="w-full py-2.5 px-4 rounded-2xl bg-emerald-50 text-emerald-700 text-xs font-extrabold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>BashaKhuji App Installed</span>
            </div>
          )}
        </motion.div>
      </div>

      {/* 4. Animated Full-Width City Skyline & Mobile Bottom Buttons */}
      <div className="w-full flex flex-col items-center relative z-0">
        <CitySkyline />

        <div className="md:hidden w-full bg-[#DBEAFE] px-6 pb-8 pt-2 space-y-2.5">
          <motion.button
            type="button"
            onClick={onGetStarted}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="w-full bg-[#1877F2] hover:bg-[#1565D8] text-white font-semibold py-3.5 px-6 rounded-2xl shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 text-base cursor-pointer select-none"
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>

          {!isInstalled && (
            <motion.button
              type="button"
              onClick={handleDownloadApp}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="w-full bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold py-3 px-6 rounded-2xl shadow-sm flex items-center justify-center gap-2 text-sm cursor-pointer select-none"
            >
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Download className="w-4 h-4 text-emerald-600" />
              </motion.span>
              <span>Download BashaKhuji App</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Install Guide Modal */}
      <AnimatePresence>
        {showGuideModal && (
          <div
            onClick={() => setShowGuideModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-4 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#1D61E7] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
                    BK
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      Install BashaKhuji App
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      100% Free • Ad-Free • Fast
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-3.5 space-y-2 text-xs text-slate-700">
                  <p className="font-extrabold text-[#1D61E7]">
                    How to install on iPhone / iPad:
                  </p>
                  <p>
                    1. Tap the{" "}
                    <Share className="w-3.5 h-3.5 text-[#1D61E7] inline" />{" "}
                    <strong>Share</strong> button at the bottom of Safari.
                  </p>
                  <p>
                    2. Scroll down and tap{" "}
                    <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                  </p>
                  <p>
                    3. Tap <strong>&ldquo;Add&rdquo;</strong>—BashaKhuji will
                    appear with its logo on your home screen!
                  </p>
                </div>
              ) : (
                <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-3.5 space-y-2 text-xs text-slate-700">
                  <p className="font-extrabold text-[#1D61E7]">
                    How to install on Android / PC:
                  </p>
                  <p>
                    1. Tap the <strong>Three Dots (⋮)</strong> menu in the
                    top-right corner of Chrome.
                  </p>
                  <p>
                    2. Tap <strong>&ldquo;Install app&rdquo;</strong> or{" "}
                    <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                  </p>
                  <p>
                    3. Confirm <strong>Install</strong>—no ads, instant access
                    with the BashaKhuji logo!
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full py-2.5 rounded-xl bg-[#1D61E7] text-white text-xs font-extrabold cursor-pointer"
              >
                Got It!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
