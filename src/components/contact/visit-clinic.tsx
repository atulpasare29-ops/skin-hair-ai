import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BranchCard, type Branch } from "@/components/about/branch-card";

export function VisitClinic({ branches }: { branches: Branch[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
          Visit Our <span className="text-primary">Clinic</span>
        </h2>
        <Button asChild className="rounded-full bg-olive hover:bg-olive/90">
          <Link href="/book-consultation">Book Consultation</Link>
        </Button>
      </div>

      <div className="grid gap-6">
        {branches.map((b) => (
          <BranchCard key={b.title} branch={b} />
        ))}
      </div>
    </section>
  );
}
