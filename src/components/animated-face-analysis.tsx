"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { PauseIcon, PlayIcon } from "lucide-react";

/* ---------------- Types ---------------- */

type Metric = {
  label: string;
  value: number; // 0–100, rendered as value/10 with 1 decimal
  x: string; // % of container
  y: string; // % of container
  side: "left" | "right";
  color: string; // tailwind border class e.g. "border-sky-500"
};

type Slide = {
  src: string;
  alt: string;
  metrics: Metric[];
};

/* ---------------- Slide data ---------------- */

const slides: Slide[] = [
  {
    src: "/hero/face.png",
    alt: "AI skin analysis",
    metrics: [
      {
        label: "Lines &\nWrinkles",
        value: 88,
        x: "18%",
        y: "20%",
        side: "right",
        color: "border-sky-500",
      },
      {
        label: "Oiliness",
        value: 60,
        x: "18%",
        y: "50%",
        side: "right",
        color: "border-fuchsia-500",
      },
      {
        label: "Dryness",
        value: 70,
        x: "22%",
        y: "78%",
        side: "right",
        color: "border-fuchsia-500",
      },
      {
        label: "Radiance",
        value: 75,
        x: "82%",
        y: "28%",
        side: "left",
        color: "border-amber-500",
      },
      {
        label: "Firmness",
        value: 82,
        x: "82%",
        y: "58%",
        side: "left",
        color: "border-fuchsia-500",
      },
      {
        label: "Dark\nCircles",
        value: 76,
        x: "82%",
        y: "84%",
        side: "left",
        color: "border-zinc-500",
      },
    ],
  },
  {
    src: "/hero/face2.png",
    alt: "AI hair & scalp analysis",
    metrics: [
      {
        label: "Hydration",
        value: 78,
        x: "18%",
        y: "22%",
        side: "right",
        color: "border-sky-500",
      },
      {
        label: "Texture",
        value: 83,
        x: "18%",
        y: "52%",
        side: "right",
        color: "border-fuchsia-500",
      },
      {
        label: "Sensitivity",
        value: 55,
        x: "22%",
        y: "80%",
        side: "right",
        color: "border-rose-500",
      },
      {
        label: "Pigmentation",
        value: 86,
        x: "82%",
        y: "26%",
        side: "left",
        color: "border-amber-500",
      },
      {
        label: "Elasticity",
        value: 82,
        x: "82%",
        y: "56%",
        side: "left",
        color: "border-fuchsia-500",
      },
      {
        label: "Pores",
        value: 79,
        x: "82%",
        y: "84%",
        side: "left",
        color: "border-zinc-500",
      },
    ],
  },
  {
    src: "/hero/face3.png",
    alt: "AI hair loss analysis",
    metrics: [
      {
        label: "Hair Density",
        value: 71,
        x: "18%",
        y: "20%",
        side: "right",
        color: "border-sky-500",
      },
      {
        label: "Scalp Health",
        value: 84,
        x: "18%",
        y: "50%",
        side: "right",
        color: "border-emerald-500",
      },
      {
        label: "Dandruff",
        value: 45,
        x: "22%",
        y: "78%",
        side: "right",
        color: "border-amber-500",
      },
      {
        label: "Thinning",
        value: 68,
        x: "82%",
        y: "28%",
        side: "left",
        color: "border-fuchsia-500",
      },
      {
        label: "Oiliness",
        value: 62,
        x: "82%",
        y: "58%",
        side: "left",
        color: "border-sky-500",
      },
      {
        label: "Breakage",
        value: 55,
        x: "82%",
        y: "84%",
        side: "left",
        color: "border-zinc-500",
      },
    ],
  },
];

const DURATION = 7000; // ms per slide

/* ---------------- Component ---------------- */

export function AnimatedFaceAnalysis({
  slides: slidesProp = slides,
  loop = true,
  replayPerSlide = true,
}: {
  slides?: Slide[];
  loop?: boolean;
  /** replay bubbles + scan each time the slide changes */
  replayPerSlide?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [runId, setRunId] = useState(0); // bumps to remount overlay + bubbles

  const total = slidesProp.length;

  // Autoplay + progress
  useEffect(() => {
    if (paused || total <= 1) return;
    const start = Date.now();
    const tick = setInterval(() => {
      const p = Math.min(100, ((Date.now() - start) / DURATION) * 100);
      setProgress(p);
      if (p >= 100) {
        setIndex((i) => (loop ? (i + 1) % total : Math.min(i + 1, total - 1)));
        setProgress(0);
        if (replayPerSlide) setRunId((r) => r + 1);
      }
    }, 50);
    return () => clearInterval(tick);
  }, [paused, index, total, loop, replayPerSlide]);

  const slide = slidesProp[index];

  // key that remounts overlay + bubbles on each slide change or manual replay
  const animKey = useMemo(() => `run-${index}-${runId}`, [index, runId]);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-cream to-orange2/20">
      {/* Face image — swaps with the slide */}
      <Image
        key={slide.src}
        src={slide.src}
        alt={slide.alt}
        fill
        priority={index === 0}
        sizes="(min-width: 1024px) 480px, 100vw"
        className="object-cover transition-opacity duration-500 animate-[fadeIn_500ms_ease-out]"
      />

      {/* Overlay + bubbles remount together */}
      <div key={animKey} className="absolute inset-0">
        <FaceOverlay />
        {slide.metrics.map((m, i) => (
          <MetricBubble key={m.label} metric={m} delayMs={400 + i * 180} />
        ))}
      </div>

      {/* Dots + pause — only if more than one slide */}
      {total > 1 && (
        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 backdrop-blur">
          {slidesProp.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => {
                setIndex(i);
                setProgress(0);
                if (replayPerSlide) setRunId((r) => r + 1);
              }}
              className="group relative size-2"
            >
              <span
                className={`absolute inset-0 rounded-full transition-colors ${
                  i === index ? "bg-primary" : "bg-neutral-400/60"
                }`}
              />
              {i === index && (
                <span
                  className="absolute inset-0 rounded-full bg-primary"
                  style={{
                    clipPath: `inset(0 ${100 - progress}% 0 0)`,
                  }}
                />
              )}
            </button>
          ))}

          <button
            aria-label={paused ? "Play" : "Pause"}
            onClick={() => setPaused((p) => !p)}
            className="ml-1 flex size-6 items-center justify-center rounded-full text-foreground transition hover:bg-neutral-100"
          >
            {paused ? (
              <PlayIcon className="size-3" />
            ) : (
              <PauseIcon className="size-3" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- SVG overlay ---------------- */

function FaceOverlay() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(236,72,153,0)" />
          <stop offset="50%" stopColor="rgba(236,72,153,0.55)" />
          <stop offset="100%" stopColor="rgba(236,72,153,0)" />
        </linearGradient>
      </defs>

      {/* Horizontal dotted lines across cheeks / chin */}
      <g className="animate-[fadeIn_900ms_ease-out]">
        {Array.from({ length: 11 }).map((_, i) => (
          <path
            key={i}
            d={`M 80 ${310 + i * 12} Q 200 ${324 + i * 12} 320 ${310 + i * 12}`}
            fill="none"
            stroke="rgba(236,72,153,0.55)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        ))}
      </g>

      {/* Eye / eyelid rings */}
      <ellipse
        cx="150"
        cy="190"
        rx="48"
        ry="18"
        fill="none"
        stroke="rgba(236,72,153,0.7)"
        strokeWidth="1.5"
      />
      <ellipse
        cx="250"
        cy="190"
        rx="48"
        ry="18"
        fill="none"
        stroke="rgba(236,72,153,0.7)"
        strokeWidth="1.5"
      />

      {/* Jaw / cheek contour */}
      <path
        d="M 110 330 Q 200 430 290 330"
        fill="none"
        stroke="rgba(236,72,153,0.45)"
        strokeWidth="1"
        strokeDasharray="4 5"
      />

      {/* Animated sweep scanline */}
      <rect
        x="0"
        y="0"
        width="400"
        height="60"
        fill="url(#scanGrad)"
        className="animate-[scanSweep_4.5s_linear_infinite]"
      />
    </svg>
  );
}

/* ---------------- Metric bubble ---------------- */

function MetricBubble({
  metric,
  delayMs,
}: {
  metric: Metric;
  delayMs: number;
}) {
  return (
    <div
      className="absolute flex items-center gap-2 opacity-0 sm:gap-3"
      style={{
        left: metric.x,
        top: metric.y,
        transform: "translate(-50%, -50%)",
        animation: `metricIn 700ms ease-out ${delayMs}ms forwards`,
      }}
    >
      {metric.side === "left" ? (
        <>
          <Bubble metric={metric} />
          <Leader />
          <Label metric={metric} />
        </>
      ) : (
        <>
          <Label metric={metric} />
          <Leader />
          <Bubble metric={metric} />
        </>
      )}
    </div>
  );
}

function Bubble({ metric }: { metric: Metric }) {
  return (
    <div
      className={`flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] bg-white text-xs font-bold text-foreground shadow-md sm:size-12 sm:text-sm ${metric.color}`}
    >
      {(metric.value / 10).toFixed(1)}
    </div>
  );
}

function Label({ metric }: { metric: Metric }) {
  return (
    <span className="whitespace-pre text-center text-[10px] font-semibold leading-tight text-foreground sm:text-xs">
      {metric.label}
    </span>
  );
}

function Leader() {
  return <span className="h-px w-6 bg-neutral-400/70 sm:w-10" />;
}
