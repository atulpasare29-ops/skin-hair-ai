import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  UserCheck,
  ScanLine,
  UserCog,
  ShieldCheck,
  Heart,
  LayoutGrid,
  Lock,
  Star,
  Truck,
  Headphones,
} from "lucide-react";

const features = [
  { icon: UserCheck, text: "Clinic-recommended & genuine products" },
  { icon: ScanLine, text: "Find the right match with AI Analyzer" },
  { icon: UserCog, text: "Personalized skincare & haircare solutions" },
  { icon: ShieldCheck, text: "Safe, effective & dermatologically tested" },
  { icon: Heart, text: "Trusted by 10,000+ happy customers" },
  {
    icon: LayoutGrid,
    text: "Browse by category: Skin, Hair, Laser & Weight Management",
  },
];

export default function ShopProductsHero() {
  return (
    <section className="relative w-full min-h-screen flex items-center overflow-hidden bg-[#FFF8F3]">
      {/* 1. FULL LANDSCAPE BACKGROUND */}
      <div className="absolute inset-0 z-0">
        {/* Replace the src below with your actual full landscape image */}
        <img
          src="/images/product_hero_section_img.png"
          alt="Skincare products background"
          className="w-full h-full object-cover object-center"
        />

        {/* Gradient Overlay: Keeps text readable on the left, shows image on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF8F3] via-[#FFF8F3]/90 to-transparent lg:to-transparent/10" />
      </div>

      {/* 2. CONTENT LAYER */}
      <div className="container mx-auto px-4 md:px-8 max-w-7xl relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-16">
        {/* LEFT COLUMN: Text & CTAs */}
        <div className="flex flex-col space-y-6 max-w-2xl">
          {/* Breadcrumb */}
          <div className="text-sm font-medium text-gray-500 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both">
            <Link
              href="/"
              className="hover:text-orange-600 cursor-pointer transition-colors"
            >
              Home
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-orange-600">Products</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
            Shop <span className="text-[#D97706]">Products</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg text-gray-700 max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-both">
            Dermatologist-curated products for skin, hair & weight management.
          </p>

          {/* Features List */}
          <ul className="space-y-3 pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200 fill-mode-both">
            {features.map((feature, index) => (
              <li key={index} className="flex items-center gap-3">
                <div className="flex-shrink-0 bg-[#FFF1E6]/80 backdrop-blur-sm p-1.5 rounded-full">
                  <feature.icon className="w-4 h-4 text-[#D97706]" />
                </div>
                <span className="text-gray-800 font-medium text-sm md:text-base">
                  {feature.text}
                </span>
              </li>
            ))}
          </ul>

          {/* CTA Buttons using Next.js Link */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300 fill-mode-both">
            <Button
              asChild
              className="bg-[#D97706] hover:bg-[#B45309] text-white font-semibold px-8 py-6 rounded-lg text-base shadow-md transition-all hover:shadow-lg"
            >
              <Link href="/products">
                <Lock className="w-4 h-4 mr-2" />
                Browse Products
              </Link>
            </Button>

            <Button
              asChild
              className="bg-[#2F4F4F] hover:bg-[#1F3F3F] text-white font-semibold px-8 py-6 rounded-lg text-base shadow-md transition-all hover:shadow-lg"
            >
              <Link href="/ai-analyzer">
                <Star className="w-4 h-4 mr-2 fill-current" />
                Get AI Recommendation
              </Link>
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-[400ms] fill-mode-both">
            {[
              {
                icon: ShieldCheck,
                title: "100% Authentic",
                desc: "Clinically Graded Products",
              },
              {
                icon: Truck,
                title: "Fast & Safe Delivery",
                desc: "Pan India Delivery",
              },
              {
                icon: Headphones,
                title: "Expert Support",
                desc: "Doctor Backed",
              },
            ].map((badge, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 bg-white/80 backdrop-blur-md border border-orange-100/50 rounded-xl p-3 shadow-sm"
              >
                <div className="bg-[#FFF1E6] p-2 rounded-full flex-shrink-0">
                  <badge.icon className="w-5 h-5 text-[#D97706]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-800">
                    {badge.title}
                  </span>
                  <span className="text-[10px] text-gray-500 leading-tight">
                    {badge.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Empty / Spacing for the background image to show through */}
        <div className="hidden lg:block min-h-[400px]"></div>
      </div>
    </section>
  );
}
