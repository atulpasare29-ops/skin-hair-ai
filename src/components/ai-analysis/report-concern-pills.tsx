type Tone = "green" | "orange" | "neutral";

export type ConcernPill = { label: string; value: number; tone?: Tone };

const DEFAULT_PILLS: ConcernPill[] = [
  { label: "Skin Score", value: 32, tone: "green" },
  { label: "Skin Age", value: 43, tone: "neutral" },
  { label: "Oiliness", value: 67, tone: "orange" },
  { label: "Acne", value: 75, tone: "green" },
  { label: "Wrinkles", value: 70, tone: "orange" },
  { label: "Dark Circles", value: 84, tone: "green" },
  { label: "Pigmentation", value: 58, tone: "orange" },
  { label: "Dryness", value: 57, tone: "orange" },
];

const toneMap: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  orange: "bg-orange-50 text-orange-700 border-orange-200",
  neutral: "bg-secondary text-foreground border-border",
};

/** Health-score tone (higher = healthier) for pills without an explicit tone. */
function toneForValue(value: number): string {
  if (value >= 75) return toneMap.green;
  if (value >= 55) return toneMap.neutral;
  return toneMap.orange;
}

export function ReportConcernPills({ items }: { items?: ConcernPill[] }) {
  const pills = items && items.length > 0 ? items : DEFAULT_PILLS;
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {pills.map((p) => (
        <div key={p.label} className="flex flex-col items-center gap-1">
          <div
            className={`flex size-14 items-center justify-center rounded-full border text-sm font-extrabold ${
              p.tone ? toneMap[p.tone] : toneForValue(p.value)
            }`}
          >
            {p.value}
          </div>
          <span className="text-[10px] font-semibold text-muted-foreground">
            {p.label}
          </span>
        </div>
      ))}
    </div>
  );
}
