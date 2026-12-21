"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Home,
  MapPin,
  DollarSign,
  Camera,
  Video,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Navigation,
  Trash2,
  Plus,
  Sparkles,
  Building2,
  Users,
  Search,
  BarChart2,
  Send,
  Check,
  Phone,
} from "lucide-react";

interface CreatePostModalProps {
  open: boolean;
  userName: string;
  initialMode?: "full" | "quick";
  initialDraftText?: string;
  onClose: () => void;
  onPublishPost: (post: any) => void;
}

const MAX_MEDIA_ITEMS = 10;

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  open,
  userName,
  initialMode = "full",
  initialDraftText = "",
  onClose,
  onPublishPost,
}) => {
  const [mode, setMode] = useState<"full" | "quick">(initialMode);
  const [step, setStep] = useState<number>(1);

  const [category, setCategory] = useState("Rent");
  const [propertyType, setPropertyType] = useState("Flat");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState(initialDraftText);
  const [locationName, setLocationName] = useState("Shampur, Dhaka");
  const [lat, setLat] = useState<number>(23.6943);
  const [lng, setLng] = useState<number>(90.4357);
  const [price, setPrice] = useState("");
  const [advance, setAdvance] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [rooms, setRooms] = useState(2);
  const [baths, setBaths] = useState(2);
  const [sqft, setSqft] = useState("850");
  const [floor, setFloor] = useState("3rd");

  const [messSeats, setMessSeats] = useState("1 Seat");
  const [messTenantType, setMessTenantType] = useState("Male Student / Job");
  const [deedStatus, setDeedStatus] = useState("Saf Kabla & Mutation OK");
  const [handoverStatus, setHandoverStatus] = useState("Ready to Move");
  const [amenities, setAmenities] = useState<string[]>([]);

  const [mediaList, setMediaList] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [showPoll, setShowPoll] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      if (initialDraftText) setDescription(initialDraftText);
      if (typeof window !== "undefined") {
        const savedPhone = localStorage.getItem(`bk_owner_phone_${userName}`);
        if (savedPhone && !ownerPhone) setOwnerPhone(savedPhone);
      }
    }
  }, [open, initialMode, initialDraftText, userName]);
  const isMess = category === "Mess / Sublet";
  const isBuySell = category === "Buy & Sell";

  const propTypes = isMess
    ? ["Mess Seat", "Sublet Room", "Hostel Bed", "Shared Flat"]
    : isBuySell
    ? ["Ready Flat", "Under Construction Flat", "Residential Plot / Land", "Commercial Space", "Duplex House"]
    : ["Flat", "House", "Duplex", "Commercial"];

  const amenitiesList = isMess
    ? ["3-Time Meal", "High-Speed Wi-Fi", "Attached Bath", "Fridge & Filter", "24/7 Security", "Maid Service"]
    : isBuySell
    ? ["Titas Gas Line", "Lift / Elevator", "Car Parking", "Generator Backup", "Substation", "Rooftop Access"]
    : ["Gas Line", "Parking", "Wi-Fi", "Security", "Generator", "Elevator"];

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleMultiMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = MAX_MEDIA_ITEMS - mediaList.length;
    const selectedFiles = files.slice(0, remainingSlots);

    selectedFiles.forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== "string") return;
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxW = 900;
            const scale = Math.min(1, maxW / img.width);
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              const compressed = canvas.toDataURL("image/jpeg", 0.78);
              setMediaList((prev) =>
                prev.length < MAX_MEDIA_ITEMS ? [...prev, compressed] : prev
              );
            }
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      } else if (file.type.startsWith("video/")) {
        if (file.size <= 4_500_000) {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") {
              setMediaList((prev) =>
                prev.length < MAX_MEDIA_ITEMS ? [...prev, reader.result as string] : prev
              );
            }
          };
          reader.readAsDataURL(file);
        }
      }
    });

    e.target.value = "";
  };

  const removeMediaItem = (idx: number) => {
    setMediaList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUseLiveGPS = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLat(Number(pos.coords.latitude.toFixed(5)));
        setLng(Number(pos.coords.longitude.toFixed(5)));
        setLocationName("Exact Live GPS Location, Bangladesh");
      });
    }
  };
  const resetAndClose = () => {
    setStep(1);
    setTitle("");
    setDescription("");
    setPrice("");
    setAdvance("");
    setAmenities([]);
    setMediaList([]);
    setVideoUrl("");
    setShowPoll(false);
    setPollOptions(["", ""]);
    onClose();
  };

  const handleFinalSubmit = () => {
    const cleanPhone = ownerPhone.trim();
    if (cleanPhone && typeof window !== "undefined") {
      localStorage.setItem(`bk_owner_phone_${userName}`, cleanPhone);
    }

    const cleanPoll = showPoll ? pollOptions.map((o) => o.trim()).filter(Boolean) : [];
    const pollSuffix =
      cleanPoll.length >= 2
        ? `\n\nPoll Options:\n${cleanPoll.map((o, i) => `${i + 1}. ${o}`).join("\n")}`
        : "";

    const extraSpecs: string[] = [];
    if (isMess) {
      extraSpecs.push(`Seats: ${messSeats}`, `For: ${messTenantType}`);
    } else if (isBuySell) {
      extraSpecs.push(`Paperwork: ${deedStatus}`, `Condition: ${handoverStatus}`);
    }
    if (advance.trim()) extraSpecs.push(`Advance: ৳${advance}`);
    if (cleanPhone) extraSpecs.push(`Phone: ${cleanPhone}`);
    if (amenities.length > 0) extraSpecs.push(`Facilities: ${amenities.join(", ")}`);

    const specLine = extraSpecs.length > 0 ? `\n[${extraSpecs.join(" • ")}]` : "";

    const finalTitle =
      title.trim() ||
      (mode === "quick"
        ? description.trim().slice(0, 65) || `${userName}'s Community Update`
        : `${rooms} Room ${propertyType} for ${category} in ${locationName}`);

    onPublishPost({
      title: finalTitle,
      description: `${description.trim()}${specLine}${pollSuffix}`,
      category,
      property_type: propertyType,
      floor,
      price: mode === "quick" ? 0 : Number(String(price || 0).replace(/,/g, "")) || 0,
      owner_phone: cleanPhone,
      locationName,
      lat,
      lng,
      rooms,
      baths,
      sqft: Number(String(sqft).replace(/\D/g, "")) || 850,
      images: mediaList,
      image: mediaList[0] || "",
      video_url: videoUrl.trim(),
    });

    resetAndClose();
  };

  if (!open) return null;
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2.5 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#1D61E7] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-xs sm:text-base text-slate-900 truncate">
                  Create Post — 100% Free Organic Reach
                </h3>
                <p className="text-[11px] text-slate-500 truncate">Posting as {userName}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              className="p-2 rounded-full hover:bg-slate-200/70 text-slate-500 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-4 sm:px-5 pt-3 grid grid-cols-2 gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMode("full")}
              className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                mode === "full"
                  ? "bg-[#1D61E7] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Full Property Listing (4 Steps)
            </button>
            <button
              type="button"
              onClick={() => setMode("quick")}
              className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                mode === "quick"
                  ? "bg-[#1D61E7] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Quick Post / Photo / Poll
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
            {mode === "quick" ? (
              <>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ask a question, share a flat requirement, or post up to 10 photos/videos..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-sm outline-none focus:border-[#1D61E7] focus:bg-white resize-none"
                />

                <div>
                  <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                    <Phone className="w-3.5 h-3.5 text-[#1D61E7]" /> Contact Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="e.g. 017XXXXXXXX"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold outline-none focus:border-[#1D61E7] focus:bg-white"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D61E7] text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Camera className="w-4 h-4" />
                    <span>Add Photos / Videos ({mediaList.length}/{MAX_MEDIA_ITEMS})</span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      disabled={mediaList.length >= MAX_MEDIA_ITEMS}
                      onChange={handleMultiMediaUpload}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowPoll(!showPoll)}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <BarChart2 className="w-4 h-4" /> {showPoll ? "Remove Poll" : "Add Poll"}
                  </button>
                </div>

                {showPoll && (
                  <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
                    <p className="text-xs font-extrabold text-amber-800">Community Poll Options</p>
                    {pollOptions.map((opt, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const copy = [...pollOptions];
                          copy[idx] = e.target.value;
                          setPollOptions(copy);
                        }}
                        placeholder={`Option ${idx + 1}`}
                        className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-xs outline-none"
                      />
                    ))}
                    {pollOptions.length < 4 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions([...pollOptions, ""])}
                        className="text-xs font-bold text-amber-700 cursor-pointer"
                      >
                        + Add another option
                      </button>
                    )}
                  </div>
                )}

                {mediaList.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {mediaList.map((item, idx) => (
                      <div key={idx} className="relative h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                        {item.startsWith("data:video/") ? (
                          <video src={item} className="w-full h-full object-cover" />
                        ) : (
                          <img src={item} alt={`Media ${idx + 1}`} className="w-full h-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={() => removeMediaItem(idx)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    className="px-6 py-2.5 rounded-xl bg-[#1D61E7] hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" /> Publish Now
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                  {[
                    { num: 1, label: "1. Details", icon: Home },
                    { num: 2, label: "2. Location", icon: MapPin },
                    { num: 3, label: "3. Price & Call", icon: DollarSign },
                    { num: 4, label: "4. Media", icon: Camera },
                  ].map((s) => {
                    const Icon = s.icon;
                    const active = step >= s.num;
                    return (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => setStep(s.num)}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                          active
                            ? "bg-blue-50 border-[#1D61E7] text-[#1D61E7]"
                            : "bg-white border-slate-200 text-slate-400"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{s.label}</span>
                      </button>
                    );
                  })}
                </div>

                {step === 1 && (
                  <div className="space-y-3.5">
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1.5">Category</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { id: "Rent", icon: Home },
                          { id: "Mess / Sublet", icon: Users },
                          { id: "Buy & Sell", icon: Building2 },
                          { id: "House Find", icon: Search },
                        ].map((c) => {
                          const CIcon = c.icon;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setCategory(c.id);
                                setPropertyType(
                                  c.id === "Mess / Sublet"
                                    ? "Mess Seat"
                                    : c.id === "Buy & Sell"
                                    ? "Ready Flat"
                                    : "Flat"
                                );
                              }}
                              className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                                category === c.id
                                  ? "bg-[#1D61E7] border-[#1D61E7] text-white"
                                  : "bg-white border-slate-200 text-slate-700"
                              }`}
                            >
                              <CIcon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{c.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                      <div>
                        <label className="font-bold text-slate-600 block mb-1">Property Type</label>
                        <select
                          value={propertyType}
                          onChange={(e) => setPropertyType(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl p-2 bg-white font-semibold"
                        >
                          {propTypes.map((pt) => (
                            <option key={pt} value={pt}>
                              {pt}
                            </option>
                          ))}
                        </select>
                      </div>

                      {isMess ? (
                        <>
                          <div>
                            <label className="font-bold text-slate-600 block mb-1">Seats Available</label>
                            <select
                              value={messSeats}
                              onChange={(e) => {
                                setMessSeats(e.target.value);
                                setRooms(Number(e.target.value.replace(/\D/g, "")) || 1);
                              }}
                              className="w-full border border-slate-200 rounded-xl p-2 bg-white font-semibold"
                            >
                              {["1 Seat", "2 Seats", "3 Seats", "4 Seats", "Full Room (Sublet)"].map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="font-bold text-slate-600 block mb-1">Preferred Member</label>
                            <select
                              value={messTenantType}
                              onChange={(e) => setMessTenantType(e.target.value)}
                              className="w-full border border-slate-200 rounded-xl p-2 bg-white font-semibold"
                            >
                              {["Male Student / Job", "Female Student / Job", "Small Family (Sublet)", "Anyone"].map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label className="font-bold text-slate-600 block mb-1">Rooms</label>
                            <input
                              type="number"
                              min={1}
                              max={12}
                              value={rooms}
                              onChange={(e) => setRooms(Number(e.target.value))}
                              className="w-full border border-slate-200 rounded-xl p-2 font-semibold"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-600 block mb-1">Baths</label>
                            <input
                              type="number"
                              min={1}
                              max={8}
                              value={baths}
                              onChange={(e) => setBaths(Number(e.target.value))}
                              className="w-full border border-slate-200 rounded-xl p-2 font-semibold"
                            />
                          </div>
                        </>
                      )}
                      <div>
                        <label className="font-bold text-slate-600 block mb-1">Floor Level</label>
                        <select
                          value={floor}
                          onChange={(e) => setFloor(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl p-2 bg-white font-semibold"
                        >
                          {["Ground", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th+"].map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2 sm:col-span-2">
                        <label className="font-bold text-slate-600 block mb-1">
                          {isBuySell ? "Size (Sq.Ft / Katha / Decimal)" : "Size (Sq.Ft.)"}
                        </label>
                        <input
                          type="text"
                          value={sqft}
                          onChange={(e) => setSqft(e.target.value)}
                          placeholder={isBuySell ? "e.g. 1350 Sq.Ft or 5 Katha" : "e.g. 850"}
                          className="w-full border border-slate-200 rounded-xl p-2 font-semibold"
                        />
                      </div>
                    </div>
                    {isBuySell && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Paperwork / Deed Status</label>
                          <select
                            value={deedStatus}
                            onChange={(e) => setDeedStatus(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-2 bg-white font-semibold"
                          >
                            {["Saf Kabla & Mutation OK", "RAJUK / CDA Approved", "Bank Loan Eligible", "Power of Attorney"].map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Handover Condition</label>
                          <select
                            value={handoverStatus}
                            onChange={(e) => setHandoverStatus(e.target.value)}
                            className="w-full border border-slate-200 rounded-xl p-2 bg-white font-semibold"
                          >
                            {["Ready to Move", "Used / Renovated Flat", "Under Construction (2026-27)", "Vacant Land / Plot"].map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1.5">
                        {isMess ? "Mess Facilities & Meal" : isBuySell ? "Building & Utility Features" : "Amenities & Facilities"}
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {amenitiesList.map((am) => {
                          const active = amenities.includes(am);
                          return (
                            <button
                              key={am}
                              type="button"
                              onClick={() => toggleAmenity(am)}
                              className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer ${
                                active
                                  ? "bg-blue-50 border-[#1D61E7] text-[#1D61E7]"
                                  : "bg-white border-slate-200 text-slate-600"
                              }`}
                            >
                              <span className="truncate">{am}</span>
                              {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">Post Title</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={
                          isMess
                            ? "e.g. 2 Mess Seats Available near Dania College"
                            : isBuySell
                            ? "e.g. 1350 Sq.Ft Ready Flat / 5 Katha Plot for Sale"
                            : "e.g. 2 Room Sunny Family Flat for Rent in Mirpur"
                        }
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-[#1D61E7]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Write full details (meal rules, gas, water, road width, or price per katha/sq.ft)..."
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-[#1D61E7] resize-none"
                      />
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">Area / Address</label>
                      <button
                        type="button"
                        onClick={handleUseLiveGPS}
                        className="text-xs font-extrabold text-[#1D61E7] flex items-center gap-1 cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5" /> Use Exact Live GPS
                      </button>
                    </div>
                    <input
                      type="text"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      placeholder="e.g. Dhanmondi 27, Dhaka"
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold"
                    />
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="font-bold text-slate-500 block mb-1">Latitude</label>
                        <input
                          type="number"
                          step="any"
                          value={lat}
                          onChange={(e) => setLat(Number(e.target.value))}
                          className="w-full border border-slate-200 rounded-xl p-2"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-500 block mb-1">Longitude</label>
                        <input
                          type="number"
                          step="any"
                          value={lng}
                          onChange={(e) => setLng(Number(e.target.value))}
                          className="w-full border border-slate-200 rounded-xl p-2"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        {isBuySell
                          ? "Total Sale Price (BDT ৳)"
                          : isMess
                          ? "Monthly Seat / Room Rent (BDT ৳)"
                          : "Monthly Rent (BDT ৳)"}
                      </label>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder={isBuySell ? "e.g. 6500000" : "e.g. 15000"}
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-base font-extrabold text-[#1D61E7]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1">
                        <Phone className="w-3.5 h-3.5 text-[#1D61E7]" /> Owner Phone Number (For Direct Calls)
                      </label>
                      <input
                        type="tel"
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        placeholder="e.g. 017XXXXXXXX"
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-[#1D61E7]"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Tenants/Buyers can call this number directly from your property page.
                      </p>
                    </div>

                    {!isBuySell && (
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">
                          Advance / Security Deposit (Optional)
                        </label>
                        <input
                          type="text"
                          value={advance}
                          onChange={(e) => setAdvance(e.target.value)}
                          placeholder="e.g. 1 Month Advance"
                          className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                        />
                      </div>
                    )}
                  </div>
                )}
                {step === 4 && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-extrabold text-slate-800">
                        Upload Photos or Videos ({mediaList.length} / {MAX_MEDIA_ITEMS})
                      </p>
                      {mediaList.length < MAX_MEDIA_ITEMS && (
                        <label className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D61E7] text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                          <Plus className="w-3.5 h-3.5" /> Add More
                          <input
                            type="file"
                            accept="image/*,video/*"
                            multiple
                            onChange={handleMultiMediaUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>

                    {mediaList.length === 0 ? (
                      <label className="border-2 border-dashed border-blue-200 hover:border-[#1D61E7] bg-blue-50/40 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
                        <div className="w-11 h-11 rounded-2xl bg-blue-100 text-[#1D61E7] flex items-center justify-center mb-2">
                          <Camera className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-extrabold text-slate-800">
                          Click to Select up to 10 Photos or Videos
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Supports JPG, PNG, WEBP &amp; Short Video Clips (Max 10 items)
                        </p>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          multiple
                          onChange={handleMultiMediaUpload}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {mediaList.map((item, idx) => (
                          <div
                            key={idx}
                            className="relative h-20 sm:h-24 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100"
                          >
                            {item.startsWith("data:video/") ? (
                              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white text-[10px] font-bold">
                                <Video className="w-5 h-5 mb-1 text-blue-400" />
                                Video #{idx + 1}
                              </div>
                            ) : (
                              <img
                                src={item}
                                alt={`Property ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            )}
                            <span className="absolute bottom-1 left-1 bg-slate-900/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeMediaItem(idx)}
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow-xs cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                        <Video className="w-3.5 h-3.5 text-[#1D61E7]" /> Optional Video Tour Link
                      </label>
                      <input
                        type="url"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-[#1D61E7]"
                      />
                    </div>
                  </div>
                )}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step + 1)}
                      className="px-5 py-2.5 rounded-xl bg-[#1D61E7] hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      Next Step <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={handleFinalSubmit}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Publish Live Post
                    </motion.button>
                  )}
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
