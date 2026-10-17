// src/components/SlideOverlay.tsx
import React from "react";
import { motion } from "framer-motion";

interface OverlayProps {
  type: "none" | "mesh" | "scores" | "glasses" | "jewelry";
}

export const SlideOverlay: React.FC<OverlayProps> = ({ type }) => {
  if (type === "none") return null;

  // Simulating the "Score" circles seen in screenshot 5
  if (type === "scores") {
    const scores = [
      { label: "Forehead", value: 8.0, top: "20%", left: "50%" },
      { label: "Crowsfeet", value: 9.0, top: "40%", left: "20%" },
      { label: "Nasolabial", value: 8.3, top: "60%", left: "30%" },
      { label: "Marionette", value: 9.5, top: "70%", left: "70%" },
    ];

    return (
      <div className="absolute inset-0 z-20 pointer-events-none">
        {/* Face Mesh Simulation (CSS/SVG) */}
        <div className="absolute inset-0 opacity-40 mix-blend-multiply flex items-center justify-center">
          {/* Placeholder for SVG Face Mesh */}
          <svg
            viewBox="0 0 200 300"
            className="w-[60%] h-[80%] stroke-green-400 stroke-1 fill-none"
          >
            <path d="M50,100 Q100,50 150,100 Q180,150 150,250 Q100,280 50,250 Q20,150 50,100" />
            <path d="M70,120 Q100,130 130,120" />
            <path d="M80,200 Q100,220 120,200" />
          </svg>
        </div>

        {/* Score Bubbles */}
        {scores.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 + idx * 0.1 }}
            className="absolute flex flex-col items-center"
            style={{ top: item.top, left: item.left }}
          >
            <div className="w-12 h-12 rounded-full border-2 border-green-500 bg-white/80 flex items-center justify-center text-green-700 font-bold text-sm shadow-sm backdrop-blur-sm">
              {item.value}
            </div>
            <span className="text-[10px] font-semibold text-gray-700 mt-1 bg-white/50 px-1 rounded">
              {item.label}
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (type === "glasses") {
    return (
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute top-[38%] left-[50%] -translate-x-1/2 z-30"
      >
        {/* Placeholder for Glasses Image */}
        <img
          src="/api/placeholder/200/60"
          alt="Glasses"
          className="w-48 drop-shadow-xl rotate-[-2deg]"
        />
      </motion.div>
    );
  }

  return null;
};
