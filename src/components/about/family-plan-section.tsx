import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";

const stats = [
  { value: "26+", label: "Years Expertise" },
  { value: "30", label: "National Awards" },
  { value: "9", label: "International Awards" },
  { value: "12", label: "Countries Global Training Exposure" },
];

export function FamilyPlanSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="rounded-3xl border bg-card p-6 sm:p-10">
        <SectionHeading
          title="About Our Family Plan"
          subtitle="Personalized, science-backed plans for skin, hair & weight — with expert guidance at every step."
          align="left"
          size="md"
        />

        <p className="mb-8 max-w-3xl text-sm text-muted-foreground">
          With 26+ years of expertise, we bring a deep understanding of
          aesthetic care and personalized solutions. With 100+ specialized
          trainings across 12 countries, our experts bring the latest
          advancements to deliver safe, effective, and lasting results that
          transform the test of time.
        </p>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label} className="rounded-2xl border">
              <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                <p className="text-3xl font-extrabold text-foreground sm:text-4xl">
                  {s.value}
                </p>
                <p className="mt-2 text-xs font-semibold text-muted-foreground sm:text-sm">
                  {s.label}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
