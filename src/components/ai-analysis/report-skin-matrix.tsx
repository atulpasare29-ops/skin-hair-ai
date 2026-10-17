"use client";

type ScoreItem = { label: string; value: number };

const DEFAULT_ITEMS: ScoreItem[] = [
  { label: "Oiliness", value: 69 },
  { label: "Acne", value: 67 },
  { label: "Wrinkles", value: 75 },
  { label: "Dark Circles", value: 70 },
  { label: "Pigmentation", value: 58 },
  { label: "Dryness", value: 57 },
];

export function ReportSkinMatrix({
  items = DEFAULT_ITEMS,
  overall = 69,
}: {
  items?: ScoreItem[];
  overall?: number;
}) {
  return (
    <div className="mt-6 rounded-2xl border bg-background p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-extrabold text-foreground">
            Skin Score Matrix
          </p>
          <p className="text-[11px] text-muted-foreground">
            Higher Score = Healthier · Lower Score = Needs Attention
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-extrabold text-foreground">{overall}</p>
          <p className="text-[10px] text-muted-foreground">Overall</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr] lg:items-center">
        {/* Radar */}
        <Radar items={items} />

        {/* Bars */}
        <ul className="space-y-3">
          {items.map((it) => (
            <li key={it.label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">
                  {it.label}
                </span>
                <span className="font-bold text-foreground">{it.value}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700"
                  style={{ width: `${it.value}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Pure SVG radar ---------------- */

function Radar({ items }: { items: ScoreItem[] }) {
  const SIZE = 260;
  const CENTER = SIZE / 2;
  const MAX_R = CENTER - 30;
  const STEPS = 4;

  const n = items.length;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;

  const point = (i: number, r: number) => {
    const a = angle(i);
    return [CENTER + Math.cos(a) * r, CENTER + Math.sin(a) * r] as const;
  };

  const dataPath =
    items
      .map((it, i) => {
        const r = (it.value / 100) * MAX_R;
        const [x, y] = point(i, r);
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z";

  return (
    <div className="mx-auto" style={{ width: SIZE, maxWidth: "100%" }}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full overflow-visible">
        {/* Concentric rings */}
        {Array.from({ length: STEPS }).map((_, s) => {
          const r = (MAX_R * (s + 1)) / STEPS;
          const d =
            items
              .map((_, i) => {
                const [x, y] = point(i, r);
                return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(" ") + " Z";
          return (
            <path
              key={s}
              d={d}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
          );
        })}

        {/* Axes */}
        {items.map((_, i) => {
          const [x, y] = point(i, MAX_R);
          return (
            <line
              key={i}
              x1={CENTER}
              y1={CENTER}
              x2={x}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon */}
        <path
          d={dataPath}
          fill="currentColor"
          fillOpacity="0.15"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />

        {/* Vertex dots */}
        {items.map((it, i) => {
          const r = (it.value / 100) * MAX_R;
          const [x, y] = point(i, r);
          return (
            <circle key={i} cx={x} cy={y} r={3.5} className="fill-primary" />
          );
        })}

        {/* Labels */}
        {items.map((it, i) => {
          const [x, y] = point(i, MAX_R + 18);
          const a = angle(i);
          const anchor =
            Math.abs(Math.cos(a)) < 0.3
              ? "middle"
              : Math.cos(a) > 0
                ? "start"
                : "end";
          return (
            <g key={i}>
              <text
                x={x}
                y={y}
                textAnchor={anchor}
                className="fill-foreground text-[10px] font-bold"
                dominantBaseline="middle"
              >
                {it.label}
              </text>
              <text
                x={x}
                y={y + 11}
                textAnchor={anchor}
                className="fill-muted-foreground text-[9px]"
                dominantBaseline="middle"
              >
                {it.value}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
