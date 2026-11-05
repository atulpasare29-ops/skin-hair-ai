import { MoonIcon, SunIcon } from "lucide-react";

export type RoutineStep = { name: string; desc: string };

const DEFAULT_MORNING: RoutineStep[] = [
  {
    name: "EXNE Facewash",
    desc: "Morning and night. Massage over damp skin for about a minute, then rinse with lukewarm water.",
  },
  {
    name: "EXCYO Serum",
    desc: "Morning and night, on clean, slightly damp skin, before your moisturizer.",
  },
  {
    name: "EXCYO Moisturizer",
    desc: "Morning and night, straight after your serum while the skin is still slightly damp.",
  },
  {
    name: "SebySkin ALT Cream",
    desc: "Morning and night, straight after your serum while the skin is still slightly damp.",
  },
  {
    name: "SebySkin UV Off SPF 60 PA+++",
    desc: "Every morning as your final step, over your moisturizer. Reapply every 3 to 4 hours whenever you are outdoors.",
  },
];

const DEFAULT_NIGHT: RoutineStep[] = [
  { name: "Gentle cleanser", desc: "Remove buildup from the day." },
  { name: "Retinoid / active", desc: "Apply as prescribed, on dry skin." },
  { name: "Barrier moisturizer", desc: "Lock in hydration overnight." },
];

export function ReportRoutine({
  morning = DEFAULT_MORNING,
  night = DEFAULT_NIGHT,
}: {
  morning?: RoutineStep[];
  night?: RoutineStep[];
}) {
  return (
    <section className="mt-6 rounded-2xl border bg-background p-4 sm:p-6">
      <h3 className="text-base font-extrabold text-foreground">🌱 Routine</h3>
      <p className="text-[11px] text-muted-foreground">
        Follow this simple day &amp; night routine for best results.
      </p>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {/* Morning */}
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-bold text-primary">
            <SunIcon className="size-4" />
            Morning Routine
          </p>
          <ul className="space-y-3">
            {morning.length === 0 ? (
              <li className="text-xs text-muted-foreground">
                No morning steps in your plan yet.
              </li>
            ) : (
              morning.map((m) => (
                <li key={m.name} className="flex gap-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-xs font-bold text-foreground">{m.name}</p>
                    <p className="text-[11px] text-muted-foreground">{m.desc}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Night */}
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-bold text-olive">
            <MoonIcon className="size-4" />
            Night Routine
          </p>
          <ul className="space-y-3">
            {night.length === 0 ? (
              <li className="text-xs text-muted-foreground">
                No evening steps in your plan yet.
              </li>
            ) : (
              night.map((m) => (
                <li key={m.name} className="flex gap-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-olive" />
                  <div>
                    <p className="text-xs font-bold text-foreground">{m.name}</p>
                    <p className="text-[11px] text-muted-foreground">{m.desc}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Once you purchase the products recommended through your AI analysis, you
        will receive a personalized routine tailored specifically to the
        products you have selected. Our platform also includes a built-in
        routine tracker, allowing you to log your daily care and track progress
        over time. To support your journey, we send timely reminders to help you
        stay consistent with your schedule.
      </p>

      <button className="mt-4 text-xs font-bold text-primary hover:underline">
        ↗ Track Your Routine
      </button>
    </section>
  );
}
