const pills = [
  { label: "Skin Score", value: 32, tone: "green" },
  { label: "Skin Age", value: 43, tone: "neutral" },
  { label: "Oiliness", value: 67, tone: "orange" },
  { label: "Acne", value: 75, tone: "green" },
  { label: "Wrinkles", value: 70, tone: "orange" },
  { label: "Dark Circles", value: 84, tone: "green" },
  { label: "Pigmentation", value: 58, tone: "orange" },
  { label: "Dryness", value: 57, tone: "orange" },
];

const toneMap = {
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  orange: "bg-orange-50 text-orange-700 border-orange-200",
  neutral: "bg-secondary text-foreground border-border",
};

export function ReportConcernPills() {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {pills.map((p) => (
        <div key={p.label} className="flex flex-col items-center gap-1">
          <div
            className={`flex size-14 items-center justify-center rounded-full border text-sm font-extrabold ${
              toneMap[p.tone as keyof typeof toneMap]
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
