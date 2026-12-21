"use client";

import React from "react";
import { motion, HTMLMotionProps, useReducedMotion } from "framer-motion";

export const TactileButton: React.FC<HTMLMotionProps<"button">> = ({
  children,
  className = "",
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.button
      whileHover={shouldReduceMotion ? {} : { scale: 1.01 }}
      whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={`cursor-pointer select-none transition-colors ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export const InteractiveCard: React.FC<HTMLMotionProps<"div">> = ({
  children,
  className = "",
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      whileHover={shouldReduceMotion ? {} : { y: -3, transition: { duration: 0.2 } }}
      whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
      className={`bg-white rounded-2xl border border-[#E4E6EB] shadow-sm hover:shadow-md transition-shadow ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const PopIcon: React.FC<{ active: boolean; children: React.ReactNode }> = ({
  active,
  children,
}) => (
  <motion.div
    animate={active ? { scale: [1, 1.35, 0.9, 1.1, 1] } : { scale: 1 }}
    transition={{ duration: 0.35, ease: "easeOut" }}
    className="inline-flex items-center justify-center"
  >
    {children}
  </motion.div>
);

export const PageWrapper: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
