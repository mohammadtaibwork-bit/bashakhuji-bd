"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Camera, Check, Sparkles, MapPin, Image as ImageIcon,
  RotateCcw, ShieldAlert, Trash2, Ban, UserCheck, AlertTriangle
} from "lucide-react";

export interface HeroSlideItem {
  id: number;
  image: string;
  subtitle: string;
}

export interface PopularAreaItem {
  name: string;
  img: string;
}

interface AdminStudioModalProps {
  open: boolean;
  heroSlides: HeroSlideItem[];
  popularAreas: PopularAreaItem[];
  onSaveMedia: (slides: HeroSlideItem[], areas: PopularAreaItem[]) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

export const AdminStudioModal: React.FC<AdminStudioModalProps> = ({
  open,
  heroSlides,
  popularAreas,
  onSaveMedia,
  onResetDefaults,
  onClose,
}) => {
  const [slides, setSlides] = useState<HeroSlideItem[]>(heroSlides);
  const [areas, setAreas] = useState<PopularAreaItem[]>(popularAreas);
  const [activeTab, setActiveTab] = useState<"banners" | "areas" | "reports">("banners");
  const [reports, setReports] = useState<any[]>([]);
  const [bannedUsers, setBannedUsers] = useState<string[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  const loadReportsData = async () => {
    setLoadingReports(true);
    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get_reports" }),
      });
      const json = await res.json();
      setReports(json.reports || []);
      setBannedUsers(json.bannedUsers || []);
    } catch {}
    setLoadingReports(false);
  };

  useEffect(() => {
    setSlides(heroSlides);
    setAreas(popularAreas);
    if (open) loadReportsData();
  }, [heroSlides, popularAreas, open]);

  const handleDeleteReportedPost = async (report: any) => {
    if (report.property_id) {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_post", payload: { id: report.property_id } }),
      });
    }
    await fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dismiss_report", payload: { id: report.id } }),
    });
    setReports((prev) => prev.filter((r) => r.id !== report.id));
  };

  const handleDismissReportOnly = async (reportId: string) => {
    await fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dismiss_report", payload: { id: reportId } }),
    });
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const handleBanUser = async (userName: string, reportId?: string) => {
    await fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "admin_ban_user", payload: { user_name: userName } }),
    });
    if (reportId) {
      await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "dismiss_report", payload: { id: reportId } }),
      });
      setReports((prev) => prev.filter((r) => r.id !== reportId));
    }
    setBannedUsers((prev) => (prev.includes(userName) ? prev : [...prev, userName]));
  };

  const handleUnbanUser = async (userName: string) => {
    await fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "admin_unban_user", payload: { user_name: userName } }),
    });
    setBannedUsers((prev) => prev.filter((u) => u !== userName));
  };
  const compressAndSetImage = (
    file: File,
    maxWidth: number,
    callback: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          callback(canvas.toDataURL("image/jpeg", 0.85));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSlideUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressAndSetImage(file, 1280, (url) => {
      setSlides((prev) =>
        prev.map((item, idx) => (idx === index ? { ...item, image: url } : item))
      );
    });
  };

  const handleAreaUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressAndSetImage(file, 600, (url) => {
      setAreas((prev) =>
        prev.map((item, idx) => (idx === index ? { ...item, img: url } : item))
      );
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            className="relative w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl z-10 overflow-hidden flex flex-col max-h-[88vh]"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50/60">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1D61E7] text-white flex items-center justify-center shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Admin Studio &amp; Safety Control
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Manage Banners, Popular Areas, Reported Posts &amp; Banned IDs
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3.5">
              <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setActiveTab("banners")}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === "banners"
                      ? "bg-[#1D61E7] text-white shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Hero Banners
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("areas")}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === "areas"
                      ? "bg-[#1D61E7] text-white shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" /> Popular Areas
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("reports")}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === "reports"
                      ? "bg-red-600 text-white shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Reports {reports.length > 0 ? `(${reports.length})` : ""}
                </button>
              </div>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              {activeTab === "banners" &&
                slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="p-3 rounded-2xl border border-slate-200/90 bg-slate-50/60 flex flex-col sm:flex-row items-center gap-3"
                  >
                    <div className="relative w-full sm:w-36 h-20 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                      {slide.image && (
                        <img
                          src={slide.image}
                          alt={`Slide ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-1.5 left-1.5 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                        Slide #{idx + 1}
                      </span>
                    </div>

                    <div className="flex-1 w-full space-y-2">
                      <input
                        type="text"
                        value={slide.subtitle}
                        onChange={(e) =>
                          setSlides((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, subtitle: e.target.value } : s
                            )
                          )
                        }
                        placeholder="Banner subtitle text..."
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-[#1D61E7]"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D61E7] text-xs font-extrabold cursor-pointer">
                        <Camera className="w-3.5 h-3.5" /> Upload New Banner Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleSlideUpload(idx, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ))}

              {activeTab === "areas" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {areas.map((area, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl border border-slate-200/90 bg-slate-50/60 space-y-2.5"
                    >
                      <div className="relative h-28 rounded-xl overflow-hidden bg-slate-200">
                        {area.img && (
                          <img
                            src={area.img}
                            alt={area.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <input
                        type="text"
                        value={area.name}
                        onChange={(e) =>
                          setAreas((prev) =>
                            prev.map((a, i) =>
                              i === idx ? { ...a, name: e.target.value } : a
                            )
                          )
                        }
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-extrabold outline-none focus:border-[#1D61E7]"
                      />
                      <label className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D61E7] text-xs font-extrabold cursor-pointer">
                        <Camera className="w-3.5 h-3.5" /> Change Area Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleAreaUpload(idx, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "reports" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                      <div>
                        <p className="text-lg font-black text-red-700 leading-none">{reports.length}</p>
                        <p className="text-[11px] font-bold text-red-600 mt-1">Pending Reports</p>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center gap-3">
                      <Ban className="w-5 h-5 text-amber-400 shrink-0" />
                      <div>
                        <p className="text-lg font-black text-white leading-none">{bannedUsers.length}</p>
                        <p className="text-[11px] font-bold text-slate-300 mt-1">Banned User IDs</p>
                      </div>
                    </div>
                  </div>

                  {loadingReports ? (
                    <p className="text-xs text-slate-500 text-center py-8">Loading reports...</p>
                  ) : reports.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center space-y-1">
                      <p className="text-xs font-extrabold text-emerald-800">All Clear! No Pending Reports</p>
                      <p className="text-[11px] text-emerald-600">When any user reports a post, it will appear here immediately.</p>
                    </div>
                  ) : (
                    reports.map((rep) => (
                      <div key={rep.id} className="p-4 rounded-2xl border border-red-200 bg-red-50/40 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold">
                            {rep.reason}
                          </span>
                          <span className="text-[10px] text-slate-500 font-semibold">{rep.createdAt}</span>
                        </div>
                        <p className="text-xs font-extrabold text-slate-900">{rep.property_title}</p>
                        <p className="text-[11px] text-slate-600">
                          Post Owner: <b className="text-slate-900">{rep.owner_name}</b> • Reported by: <b className="text-slate-900">{rep.reported_by}</b>
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteReportedPost(rep)}
                            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove Post
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBanUser(rep.owner_name, rep.id)}
                            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" /> Ban ID ({rep.owner_name})
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDismissReportOnly(rep.id)}
                            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            Ignore
                          </button>
                        </div>
                      </div>
                    ))
                  )}

                  {bannedUsers.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-slate-900 text-white space-y-2">
                      <p className="text-xs font-extrabold text-amber-300">Blocked / Banned IDs ({bannedUsers.length})</p>
                      <div className="flex flex-wrap gap-2">
                        {bannedUsers.map((u) => (
                          <span key={u} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-xs font-bold">
                            {u}
                            <button
                              type="button"
                              onClick={() => handleUnbanUser(u)}
                              className="text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                            >
                              <UserCheck className="w-3 h-3" /> Unban
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {activeTab !== "reports" && (
              <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between bg-slate-50/70">
                <button
                  type="button"
                  onClick={onResetDefaults}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                  </button>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => {
                      onSaveMedia(slides, areas);
                      onClose();
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#1D61E7] hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Save &amp; Publish Live
                  </motion.button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  };
