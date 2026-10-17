"use client";

import Image from "next/image";

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-white">
      {/* Blurred background layer */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-orange-50/40" />
      <div className="absolute inset-0 backdrop-blur-3xl" />

      {/* Optional: blurred hint text like in your screenshot */}
      <div className="absolute top-24 left-12 text-5xl font-semibold text-orange-200/40 blur-[2px] select-none">
        Skin, Hair &<br />
        Laser Treatments
      </div>

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center gap-12">
        {/* Logo */}
        <Image
          src="/logo.png" // put your logo in /public/logo.png
          alt="Dr. Richa's Unique Clinic"
          width={260}
          height={90}
          priority
          className="h-auto w-[220px] md:w-[260px]"
        />

        {/* Spinner */}
        <Spinner />
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div className="relative h-10 w-10">
      {/* Track */}
      <div className="absolute inset-0 rounded-full border-[3px] border-neutral-200" />
      {/* Spinning arc */}
      <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-orange-500 border-r-orange-500" />
    </div>
  );
}
