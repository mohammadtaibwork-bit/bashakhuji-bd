"use client";

import React from "react";
import { Search, ChevronDown } from "lucide-react";
import { TactileButton } from "./MotionPrimitives";

export const PrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: React.ReactNode }
> = ({ children, icon, className = "", ...props }) => (
  <TactileButton
    className={`w-full bg-[#1877F2] hover:bg-[#1565D8] text-white font-semibold py-3 px-5 rounded-xl shadow-sm flex items-center justify-center gap-2 text-sm md:text-base ${className}`}
    {...(props as any)}
  >
    {children}
    {icon && <span>{icon}</span>}
  </TactileButton>
);

export const SecondaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: React.ReactNode }
> = ({ children, icon, className = "", ...props }) => (
  <TactileButton
    className={`w-full bg-[#E7F3FF] hover:bg-[#DCEBFA] text-[#1877F2] font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm ${className}`}
    {...(props as any)}
  >
    {icon && <span>{icon}</span>}
    {children}
  </TactileButton>
);

export const InputField: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    icon?: React.ReactNode;
  }
> = ({ label, icon, className = "", ...props }) => (
  <div className="w-full space-y-1.5">
    {label && <label className="text-xs font-semibold text-[#1C1E21]">{label}</label>}
    <div className="relative flex items-center">
      {icon && <span className="absolute left-3.5 text-[#65676B]">{icon}</span>}
      <input
        className={`w-full bg-white border border-[#E4E6EB] focus:border-[#1877F2] focus:ring-2 focus:ring-[#1877F2]/15 rounded-xl py-2.5 ${
          icon ? "pl-10" : "px-3.5"
        } pr-3.5 text-sm text-[#1C1E21] placeholder-[#65676B] outline-none transition-all ${className}`}
        {...props}
      />
    </div>
  </div>
);

export const SearchField: React.FC<{
  placeholder?: string;
  value?: string;
  onChange?: (val: string) => void;
}> = ({ placeholder = "Search by location, area or property...", value, onChange }) => (
  <div className="relative w-full">
    <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-[#F4F6F9] focus:bg-white border border-transparent focus:border-[#1877F2] rounded-full py-2.5 pl-10 pr-4 text-sm text-[#1C1E21] placeholder-[#65676B] outline-none transition-all"
    />
  </div>
);

export const Dropdown: React.FC<{
  label?: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
}> = ({ label, options, value, onChange }) => (
  <div className="w-full space-y-1">
    {label && <label className="text-xs font-medium text-[#65676B]">{label}</label>}
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-white border border-[#E4E6EB] focus:border-[#1877F2] rounded-xl py-2.5 pl-3.5 pr-9 text-sm font-medium text-[#1C1E21] outline-none cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 text-[#65676B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  </div>
);
