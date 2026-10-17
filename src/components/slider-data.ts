// src/data/slider-data.ts
import { ReactNode } from "react";

export type SlideType = {
  id: number;
  title: string;
  description: string;
  primaryBtn: string;
  secondaryBtn: string;
  image: string; // URL to the main model image
  overlayType: "none" | "mesh" | "scores" | "glasses" | "jewelry";
  themeColor: string; // Background gradient class
  badges?: string[]; // For ISO logos etc.
};

export const slides: SlideType[] = [
  {
    id: 1,
    title: "AI-Powered Smart Shade Finder",
    description:
      "Highly-advanced shade matcher with skin tone analysis and personalized recommendations for all skin tones.",
    primaryBtn: "TRY WEB DEMO",
    secondaryBtn: "LEARN MORE",
    image: "/api/placeholder/600/800", // Replace with your model image
    overlayType: "none",
    themeColor: "from-blue-50 to-indigo-50",
  },
  {
    id: 2,
    title: "Real-Time 3D Glasses Virtual Try-On",
    description:
      "Powerful 3D face modeling engine delivers accurate eyewear try-on that can be easily integrated by brands and retailers.",
    primaryBtn: "TRY WEB DEMO",
    secondaryBtn: "LEARN MORE",
    image: "/api/placeholder/600/800",
    overlayType: "glasses",
    themeColor: "from-rose-100 to-pink-50",
  },
  {
    id: 3,
    title: "AR Virtual Try-On for Jewelry and Watches",
    description:
      "Highly-advanced virtual try-on with true-to-life hyper-realistic renderings for an exquisitely luxurious feel.",
    primaryBtn: "CONTACT US",
    secondaryBtn: "TRY WEB DEMO",
    image: "/api/placeholder/600/800",
    overlayType: "jewelry",
    themeColor: "from-gray-100 to-white",
  },
  {
    id: 4,
    title: "AI Hairstyle Try-On & Hair Analysis",
    description:
      "Leverage realistic AI Hair styling and analysis technology to enhance the user experience and increase conversion rates.",
    primaryBtn: "TRY IT NOW",
    secondaryBtn: "TRY OUR API FOR FREE",
    image: "/api/placeholder/600/800",
    overlayType: "none",
    themeColor: "from-stone-100 to-white",
  },
  {
    id: 5,
    title: "AI Powerhouse for Beauty, Skincare, and Fashion Tech",
    description:
      "Boost your sales with AI and AR SaaS solutions. Providing custom services for brands or self-service skin analysis.",
    primaryBtn: "DISCOVER AI SKIN ANALYSIS",
    secondaryBtn: "TRY WEB DEMO",
    image: "/api/placeholder/600/800",
    overlayType: "scores", // The face mesh and scores
    themeColor: "from-white to-gray-50",
    badges: ["HIPAA", "ISO 27001", "ANAB"],
  },
];
