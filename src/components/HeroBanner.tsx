"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Home } from "lucide-react";
import { HeroSlideItem } from "./AdminStudioModal";

interface HeroBannerProps {
  onExplore: () => void;
}

const FALLBACK_SLIDES: HeroSlideItem[] = [
  { id: 1, image: "", subtitle: "Find Your Dream Home in Bangladesh" },
  { id: 2, image: "", subtitle: "Verified Flats, Mess & Sublets Near You" },
  { id: 3, image: "", subtitle: "Direct Owner Chat — Zero Broker Fees" },
  { id: 4, image: "", subtitle: "100% Free Organic Reach Across Bangladesh" },
  { id: 5, image: "", subtitle: "Live GPS Tracking & Blue Route Navigation" },
];

export const HeroBanner: React.FC<HeroBannerProps> = ({ onExplore }) => {
  const [slides, setSlides] = useState<HeroSlideItem[]>(FALLBACK_SLIDES);
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadSlides = () => {
      const cached = localStorage.getItem("bk_admin_hero_slides");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) setSlides(parsed);
        } catch {}
      }
    };

    loadSlides();

    fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "get_site_media" }),
    })
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json.data?.heroSlides) && json.data.heroSlides.length > 0) {
          setSlides(json.data.heroSlides);
          localStorage.setItem("bk_admin_hero_slides", JSON.stringify(json.data.heroSlides));
        }
      })
      .catch(() => {});

    window.addEventListener("storage", loadSlides);
    const syncInterval = setInterval(loadSlides, 3000);
    return () => {
      window.removeEventListener("storage", loadSlides);
      clearInterval(syncInterval);
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);
  const activeSlide = slides[currentIdx] || FALLBACK_SLIDES[0];

  return (
    <div className="relative h-52 sm:h-64 rounded-3xl overflow-hidden shadow-lg shadow-blue-900/10 border border-white bg-gradient-to-r from-[#1D61E7] via-[#2563EB] to-[#38BDF8]">
      <AnimatePresence initial={false}>
        {activeSlide.image ? (
          <motion.img
            key={activeSlide.id + "-" + currentIdx}
            src={activeSlide.image}
            alt={activeSlide.subtitle}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <motion.div
            key={"fallback-" + currentIdx}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0 bg-gradient-to-r from-[#1D61E7] via-[#2563EB] to-[#38BDF8] flex items-center justify-end pr-8 sm:pr-14"
          >
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-white/15 backdrop-blur-xs flex items-center justify-center">
              <Home className="w-16 h-16 sm:w-20 sm:h-20 text-white/90" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {activeSlide.image && (
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/80 via-[#1E3A8A]/45 to-transparent" />
      )}

      <div className="relative z-10 h-full p-5 sm:p-8 flex flex-col justify-center max-w-[85%] sm:max-w-lg">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.subtitle}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="space-y-1.5 sm:space-y-2"
          >
            <h2 className="text-xl sm:text-3xl font-extrabold text-white leading-tight drop-shadow-xs">
              {activeSlide.subtitle}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-blue-100">
              Rent • Buy • Sell • Mess • House Find
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="pt-3.5 sm:pt-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onExplore}
            className="inline-flex items-center gap-1.5 bg-white text-[#1D61E7] hover:bg-blue-50 font-extrabold text-xs px-5 py-2.5 rounded-full shadow-md cursor-pointer"
          >
            Explore Now <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>

      <div className="absolute bottom-3 right-3 sm:inset-x-3 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 z-20 flex items-center justify-between gap-1.5 pointer-events-none">
        <button
          type="button"
          onClick={() => setCurrentIdx((prev) => (prev - 1 + slides.length) % slides.length)}
          aria-label="Previous slide"
          className="pointer-events-auto w-8 h-8 rounded-full bg-slate-900/45 hover:bg-slate-900/75 text-white border border-white/40 flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setCurrentIdx((prev) => (prev + 1) % slides.length)}
          aria-label="Next slide"
          className="pointer-events-auto w-8 h-8 rounded-full bg-slate-900/45 hover:bg-slate-900/75 text-white border border-white/40 flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="absolute bottom-3 left-5 sm:left-1/2 sm:-translate-x-1/2 z-20 flex items-center gap-1.5">
        {slides.map((s, idx) => (
          <button
            key={s.id || idx}
            type="button"
            onClick={() => setCurrentIdx(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === currentIdx ? "w-5 bg-white" : "w-2 bg-white/55 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
