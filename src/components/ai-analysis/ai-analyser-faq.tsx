"use client";

import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";

type Faq = { q: string; a: string };

export function AiAnalyserFaq({ faqs }: { faqs: Faq[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {faqs.map((f, i) => {
        const open = openIdx === i;
        return (
          <button
            key={f.q}
            type="button"
            onClick={() => setOpenIdx(open ? null : i)}
            className="text-left"
          >
            <div className="rounded-2xl border bg-background px-4 py-3 transition hover:shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-foreground">{f.q}</span>
                <ChevronDownIcon
                  className={`size-4 shrink-0 text-muted-foreground transition-transform ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </div>

              <div
                className={`grid overflow-hidden transition-all duration-300 ${
                  open
                    ? "mt-2 grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <p className="min-h-0 text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
