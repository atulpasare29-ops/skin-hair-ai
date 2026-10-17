import { TreatmentCard, type Treatment } from "./treatment-card";

export function TreatmentsGrid({ items }: { items: Treatment[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-10 text-center">
        <p className="text-sm font-semibold text-foreground">
          No treatments found
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Try a different filter or check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((t) => (
        <TreatmentCard key={t.id} treatment={t} />
      ))}
    </div>
  );
}
