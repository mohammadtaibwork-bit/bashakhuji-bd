"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  LocateFixed,
  ImagePlus,
  CheckCircle2,
  Trash2,
  Video,
  Navigation,
} from "lucide-react";
import { BD_LOCATIONS } from "./AppData";
import { PostFormData } from "./CreatePostSteps12";

export const CreatePostStep3Location: React.FC<{
  form: PostFormData;
  onChange: (patch: Partial<PostFormData>) => void;
}> = ({ form, onChange }) => {
  const [gpsStatus, setGpsStatus] = useState("");

  const handleTrackGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("GPS not available on this browser.");
      return;
    }
    setGpsStatus("Tracking exact GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          locationName: "Exact Live GPS Location, Bangladesh",
        });
        setGpsStatus("Exact Live GPS pin locked!");
      },
      () => setGpsStatus("Please allow location permission.")
    );
  };

  const mapDomain = ["maps", "google", "com"].join(".");
  const mapSrc = `https://${mapDomain}/maps?q=${form.lat},${form.lng}&z=15&output=embed`;

  return (
    <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 sm:p-5 space-y-4">
      <h4 className="font-extrabold text-sm text-[#1C1E21]">
        Step 3: Bangladesh Location &amp; Exact GPS Pin
      </h4>

      <div className="flex flex-col sm:flex-row gap-2">
        <select
          onChange={(e) => {
            const loc = BD_LOCATIONS[Number(e.target.value)];
            if (loc) {
              onChange({
                locationName: `${loc.name}, ${loc.district}`,
                lat: loc.lat,
                lng: loc.lng,
              });
            }
          }}
          className="flex-1 bg-[#F4F6F9] border border-[#E4E6EB] rounded-xl py-2.5 px-3 text-xs font-semibold outline-none"
        >
          {BD_LOCATIONS.map((loc, idx) => (
            <option key={loc.name} value={idx}>
              {loc.name} ({loc.district})
            </option>
          ))}
        </select>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={handleTrackGps}
          className="bg-[#1877F2] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LocateFixed className="w-4 h-4" />
          <span>Use Live GPS</span>
        </motion.button>
      </div>

      <div>
        <label className="text-xs font-semibold text-[#65676B] block mb-1">
          Full Street / House / Area Address
        </label>
        <div className="relative flex items-center">
          <MapPin className="w-4 h-4 text-[#1877F2] absolute left-3" />
          <input
            type="text"
            value={form.locationName}
            onChange={(e) => onChange({ locationName: e.target.value })}
            className="w-full border border-[#E4E6EB] rounded-xl py-2.5 pl-9 pr-3 text-xs sm:text-sm outline-none focus:border-[#1877F2]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
          <span className="flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5 text-[#1877F2]" /> Live Pinned Location Map:
          </span>
          <span className="text-[#1877F2]">
            {Number(form.lat).toFixed(5)}, {Number(form.lng).toFixed(5)}
          </span>
        </div>
        <div className="h-48 w-full rounded-2xl overflow-hidden border border-[#E4E6EB] bg-slate-100">
          <iframe
            title="Pin Location Preview"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            src={mapSrc}
          />
        </div>
      </div>

      {gpsStatus && <p className="text-xs font-bold text-[#10B981]">{gpsStatus}</p>}
    </div>
  );
};
export const CreatePostStep4Price: React.FC<{
  form: PostFormData;
  onChange: (patch: Partial<PostFormData>) => void;
}> = ({ form, onChange }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 sm:p-5 space-y-4">
      <h4 className="font-extrabold text-sm text-[#1C1E21]">Step 4: Price &amp; Contact</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="font-semibold text-[#65676B] block mb-1">Amount (BDT ৳)</label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => onChange({ price: e.target.value })}
            className="w-full border border-[#E4E6EB] rounded-xl py-2.5 px-3 font-bold text-sm"
          />
        </div>
        <div>
          <label className="font-semibold text-[#65676B] block mb-1">Owner Phone Number</label>
          <input
            type="text"
            value={form.ownerPhone}
            onChange={(e) => onChange({ ownerPhone: e.target.value })}
            className="w-full border border-[#E4E6EB] rounded-xl py-2.5 px-3 font-semibold text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export const CreatePostStep5Media: React.FC<{
  form: PostFormData & { images?: string[]; videoUrl?: string };
  onChange: (patch: any) => void;
}> = ({ form, onChange }) => {
  const currentImages: string[] =
    Array.isArray(form.images) && form.images.length > 0
      ? form.images
      : form.image && form.image.startsWith("data:image")
      ? [form.image]
      : [];

  const handleMultiplePhotosUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const scale = Math.min(1, 680 / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressed = canvas.toDataURL("image/jpeg", 0.68);
            currentImages.push(compressed);
            onChange({
              images: [...currentImages],
              image: currentImages[0],
            });
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePhoto = (index: number) => {
    const next = currentImages.filter((_, i) => i !== index);
    const defaultImg = ["https://images.unsplash", "com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"].join(".");
    onChange({
      images: next,
      image: next[0] || defaultImg,
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-extrabold text-sm text-[#1C1E21]">
          Step 5: Multiple Photos &amp; Video Tour
        </h4>
        <span className="text-xs font-bold text-[#1877F2]">
          {currentImages.length} Photos Added
        </span>
      </div>

      <label className="border-2 border-dashed border-[#1877F2]/40 bg-[#F4F8FF] hover:bg-blue-50/70 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer text-center transition-colors">
        <ImagePlus className="w-8 h-8 text-[#1877F2]" />
        <span className="text-xs sm:text-sm font-extrabold text-[#1877F2]">
          Select Multiple Photos (Bedroom, Drawing, Kitchen, Washroom)
        </span>
        <span className="text-[11px] text-slate-500">
          You can select as many photos as you want at once
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleMultiplePhotosUpload}
          className="hidden"
        />
      </label>

      {currentImages.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {currentImages.map((src, idx) => (
            <div
              key={idx}
              className="relative h-28 rounded-xl overflow-hidden border border-slate-200 group"
            >
              <img src={src} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 bg-[#1877F2] text-white text-[9px] font-bold px-2 py-0.5 rounded-md">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => handleRemovePhoto(idx)}
                className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-600 text-white shadow-sm cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 space-y-1.5">
        <label className="text-xs font-bold text-[#1C1E21] flex items-center gap-1.5">
          <Video className="w-4 h-4 text-[#1877F2]" />
          Video Tour Link (YouTube / Google Drive / Facebook Video — Optional)
        </label>
        <input
          type="url"
          value={form.videoUrl || ""}
          onChange={(e) => onChange({ videoUrl: e.target.value })}
          placeholder="https://youtube.com... or video link"
          className="w-full border border-[#E4E6EB] rounded-xl py-2.5 px-3 text-xs outline-none focus:border-[#1877F2]"
        />
      </div>
    </div>
  );
};
export const CreatePostStep6Review: React.FC<{
  form: PostFormData & { images?: string[]; videoUrl?: string };
}> = ({ form }) => {
  const photoCount =
    Array.isArray(form.images) && form.images.length > 0 ? form.images.length : 1;

  return (
    <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 sm:p-5 space-y-3">
      <div className="flex items-center gap-2 text-[#10B981]">
        <CheckCircle2 className="w-5 h-5" />
        <h4 className="font-extrabold text-sm text-[#1C1E21]">Step 6: Ready to Publish Free</h4>
      </div>
      <div className="bg-[#F4F7FB] rounded-2xl p-4 space-y-1.5 text-xs">
        <p>
          <strong>Category:</strong> {form.category} ({form.propertyType})
        </p>
        {form.category === "Mess / Sublet" && (
          <p>
            <strong>Seats &amp; Member:</strong> {form.messSeats} &bull; {form.messTenantType}
          </p>
        )}
        {form.category === "Buy & Sell" && (
          <p>
            <strong>Paperwork &amp; Status:</strong> {form.deedStatus} &bull;{" "}
            {form.handoverStatus}
          </p>
        )}
        <p>
          <strong>Location:</strong> {form.locationName}
        </p>
        <p>
          <strong>Price:</strong> ৳{form.price} {form.period}
        </p>
        <p>
          <strong>Media Attached:</strong> {photoCount} Photo(s)
          {form.videoUrl ? " + Video Tour Link" : ""}
        </p>
      </div>
    </div>
  );
};
