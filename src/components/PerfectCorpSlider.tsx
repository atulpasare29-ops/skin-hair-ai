"use client"; // <--- ADD THIS LINE HERE
// src/components/PerfectCorpSlider.tsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { slides } from "@/components/slider-data";
import { SlideOverlay } from "./SlideOverlay";
import { ChevronRight, ChevronLeft, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export const PerfectCorpSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-advance logic
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000); // 6 seconds per slide
    return () => clearInterval(timer);
  }, []);

  const currentSlide = slides[currentIndex];

  const handleNext = () =>
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  const handlePrev = () =>
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div
      className={cn(
        "relative w-full h-[85vh] overflow-hidden bg-gradient-to-br transition-colors duration-700",
        currentSlide.themeColor,
      )}
    >
      {/* --- Top Navigation (Static) --- */}

      {/* --- Main Content Area --- */}
      <div className="relative w-full h-full flex container mx-auto px-6 pt-24">
        {/* LEFT LAYER: Text & Content */}
        <div className="w-full md:w-1/2 flex flex-col justify-center z-40 h-full pb-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              {/* Badges (Only on specific slides) */}
              {currentSlide.badges && (
                <div className="flex gap-2 mb-4">
                  {currentSlide.badges.map((b, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="bg-white/50 backdrop-blur-sm border-gray-200"
                    >
                      {b}
                    </Badge>
                  ))}
                </div>
              )}

              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
                {currentSlide.title}
              </h1>

              <p className="text-lg text-gray-600 max-w-lg">
                {currentSlide.description}
              </p>

              <div className="flex gap-4 pt-4">
                <Button
                  size="lg"
                  className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-8"
                >
                  {currentSlide.primaryBtn}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-pink-600 border-pink-600 hover:bg-pink-50 font-semibold px-8 bg-transparent"
                >
                  {currentSlide.secondaryBtn}
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* RIGHT LAYER: Image & Face Overlays */}
        <div className="absolute right-0 bottom-0 w-full md:w-2/3 h-[90%] md:h-full z-10 flex items-end justify-end pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.95, x: 50 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.7 }}
              className="relative h-full w-full flex items-end justify-center md:justify-end"
            >
              {/* 1. The Main Face Image */}
              <img
                src={currentSlide.image}
                alt="AI Model"
                className="h-[80%] md:h-[95%] object-contain object-bottom mask-image-gradient"
              />

              {/* 2. The Overlay Logic (Scores, Glasses, Mesh) */}
              <SlideOverlay type={currentSlide.overlayType} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* --- Controls (Bottom Left / Center) --- */}
      <div className="absolute bottom-10 left-0 w-full px-12 flex items-center justify-between z-50">
        {/* Progress Bars */}
        <div className="flex gap-2">
          {slides.map((_, idx) => (
            <div
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className="group cursor-pointer py-2"
            >
              <div
                className={cn(
                  "h-1 rounded-full transition-all duration-300",
                  idx === currentIndex
                    ? "w-16 bg-pink-600"
                    : "w-8 bg-gray-300 group-hover:bg-gray-400",
                )}
              />
            </div>
          ))}
        </div>

        {/* Play/Pause Button (Visual only for demo) */}
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full bg-white/30 backdrop-blur hover:bg-white/50"
          >
            <Play className="w-4 h-4 text-gray-700 fill-current" />
          </Button>
        </div>
      </div>
    </div>
  );
};
