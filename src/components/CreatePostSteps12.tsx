"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Home, Users, Building2, Search } from "lucide-react";

export interface PostFormData {
  category: string;
  propertyType: string;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  floor: string;
  totalFloors: number;
  sqft: string;
  messSeats?: string;
  messTenantType?: string;
  landOrUnitType?: string;
  deedStatus?: string;
  handoverStatus?: string;
  title: string;
  description: string;
  amenities: string[];
  locationName: string;
  lat: number;
  lng: number;
  price: string;
  period: string;
  advance: string;
  negotiable: boolean;
  ownerPhone: string;
  image: string;
}

const LISTING_TYPES = [
  { id: "Rent", label: "Rent", icon: Home },
  { id: "Mess / Sublet", label: "Mess / Sublet", icon: Users },
  { id: "House Find", label: "House Find", icon: Search },
  { id: "Buy & Sell", label: "Buy & Sell", icon: Building2 },
];

export const CreatePostStep1Basic: React.FC<{
  form: PostFormData;
  onChange: (patch: Partial<PostFormData>) => void;
}> = ({ form, onChange }) => {
  const isMess = form.category === "Mess / Sublet";
  const isBuySell = form.category === "Buy & Sell";

  const propTypes = isMess
    ? ["Mess Seat", "Sublet Room", "Hostel Bed", "Shared Flat"]
    : isBuySell
    ? ["Ready Flat", "Under Construction Flat", "Residential Plot / Land", "Commercial Space", "Duplex House"]
    : ["Flat", "House", "Duplex", "Commercial"];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#1877F2] text-white text-[11px] font-bold flex items-center justify-center">
            1
          </span>
          <h4 className="font-extrabold text-sm text-[#1C1E21]">Listing Type</h4>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LISTING_TYPES.map((lt) => {
            const active = form.category === lt.id;
            return (
              <button
                key={lt.id}
                type="button"
                onClick={() =>
                  onChange({
                    category: lt.id,
                    period:
                      lt.id === "Buy & Sell"
                        ? "Total Price"
                        : lt.id === "Mess / Sublet"
                        ? "/ Seat / Month"
                        : "/ Month",
                  })
                }
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? "bg-[#1877F2] border-[#1877F2] text-white"
                    : "bg-white border-[#E4E6EB] text-[#1C1E21] hover:bg-gray-50"
                }`}
              >
                {lt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#1877F2] text-white text-[11px] font-bold flex items-center justify-center">
            2
          </span>
          <h4 className="font-extrabold text-sm text-[#1C1E21]">
            {isMess ? "Mess / Sublet Seat Details" : isBuySell ? "Property Sale & Paperwork" : "Property Details"}
          </h4>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="font-semibold text-[#65676B] block mb-1">Property Type</label>
            <select
              value={form.propertyType}
              onChange={(e) => onChange({ propertyType: e.target.value })}
              className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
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
                <label className="font-semibold text-[#65676B] block mb-1">Seats Available</label>
                <select
                  value={form.messSeats || "1 Seat"}
                  onChange={(e) =>
                    onChange({
                      messSeats: e.target.value,
                      rooms: Number(e.target.value.replace(/\D/g, "")) || 1,
                    })
                  }
                  className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
                >
                  {["1 Seat", "2 Seats", "3 Seats", "4 Seats", "Full Room (Sublet)"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#65676B] block mb-1">Preferred Member</label>
                <select
                  value={form.messTenantType || "Male Student / Job"}
                  onChange={(e) => onChange({ messTenantType: e.target.value })}
                  className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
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
                <label className="font-semibold text-[#65676B] block mb-1">Total Rooms</label>
                <select
                  value={form.rooms}
                  onChange={(e) => onChange({ rooms: Number(e.target.value) })}
                  className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} Rooms
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#65676B] block mb-1">Bedrooms</label>
                <select
                  value={form.bedrooms}
                  onChange={(e) => onChange({ bedrooms: Number(e.target.value) })}
                  className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} Beds
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div>
            <label className="font-semibold text-[#65676B] block mb-1">Bathrooms</label>
            <select
              value={form.bathrooms}
              onChange={(e) => onChange({ bathrooms: Number(e.target.value) })}
              className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} Baths
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-[#65676B] block mb-1">Floor</label>
            <select
              value={form.floor}
              onChange={(e) => onChange({ floor: e.target.value })}
              className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
            >
              {["Ground", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th+"].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-[#65676B] block mb-1">
              {isBuySell ? "Size (Sq.Ft / Katha)" : "Size (Sq.Ft.)"}
            </label>
            <input
              type="text"
              value={form.sqft}
              onChange={(e) => onChange({ sqft: e.target.value })}
              placeholder={isBuySell ? "e.g. 1350 Sq.Ft or 5 Katha" : "e.g. 850"}
              className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 font-semibold"
            />
          </div>
        </div>

        {isBuySell && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E4E6EB] text-xs">
            <div>
              <label className="font-semibold text-[#65676B] block mb-1">Paperwork / Deed Status</label>
              <select
                value={form.deedStatus || "Saf Kabla & Mutation OK"}
                onChange={(e) => onChange({ deedStatus: e.target.value })}
                className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
              >
                {["Saf Kabla & Mutation OK", "RAJUK / CDA Approved", "Bank Loan Eligible", "Power of Attorney"].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-[#65676B] block mb-1">Handover Condition</label>
              <select
                value={form.handoverStatus || "Ready to Move"}
                onChange={(e) => onChange({ handoverStatus: e.target.value })}
                className="w-full border border-[#E4E6EB] rounded-xl py-2 px-3 bg-white font-semibold"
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
      </div>
    </div>
  );
};

export const CreatePostStep2Details: React.FC<{
  form: PostFormData;
  onChange: (patch: Partial<PostFormData>) => void;
}> = ({ form, onChange }) => {
  const isMess = form.category === "Mess / Sublet";
  const isBuySell = form.category === "Buy & Sell";

  const amenitiesList = isMess
    ? ["3-Time Meal", "High-Speed Wi-Fi", "Attached Bath", "Fridge & Filter", "24/7 Security", "Maid Service"]
    : isBuySell
    ? ["Titas Gas Line", "Lift / Elevator", "Car Parking", "Generator Backup", "Substation", "Rooftop Access"]
    : ["Parking", "Wi-Fi", "Security", "Balcony", "Generator", "Elevator"];

  const toggleAmenity = (item: string) => {
    const exists = form.amenities.includes(item);
    onChange({
      amenities: exists ? form.amenities.filter((a) => a !== item) : [...form.amenities, item],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 sm:p-5 space-y-4">
      <h4 className="font-extrabold text-sm text-[#1C1E21]">Step 2: Title, Description &amp; Facilities</h4>
      <div>
        <label className="text-xs font-semibold text-[#65676B] block mb-1">Listing Title</label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder={
            isMess
              ? "e.g. 2 Mess Seats Available near Dania College"
              : isBuySell
              ? "e.g. 1350 Sq.Ft Ready Flat for Sale in Shonir Akhra"
              : "e.g. Modern 3 Room Family Flat in Mirpur"
          }
          className="w-full border border-[#E4E6EB] rounded-xl py-2.5 px-3.5 text-sm outline-none focus:border-[#1877F2]"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[#65676B] block mb-1">Description</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Write full details (road, gas, water, meal rules, or flat price per sq.ft)..."
          className="w-full border border-[#E4E6EB] rounded-xl py-2.5 px-3.5 text-sm outline-none focus:border-[#1877F2]"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[#65676B] block mb-1.5">
          {isMess ? "Mess Facilities & Meal" : isBuySell ? "Building & Utility Features" : "Amenities"}
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {amenitiesList.map((am) => {
            const active = form.amenities.includes(am);
            return (
              <motion.button
                key={am}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleAmenity(am)}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer ${
                  active
                    ? "bg-[#E7F3FF] border-[#1877F2] text-[#1877F2]"
                    : "bg-white border-[#E4E6EB] text-[#65676B]"
                }`}
              >
                <span>{am}</span>
                {active && <Check className="w-3.5 h-3.5" />}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
