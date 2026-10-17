import { getTreatments } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";
import { TreatmentsHero } from "@/components/treatments/treatments-hero";
import { FiltersBar } from "@/components/treatments/filters-bar";
import { TreatmentsGrid } from "@/components/treatments/treatments-grid";
import { Pagination } from "@/components/treatments/pagination";
import { TreatmentsCtaStrip } from "@/components/treatments/cta-strip";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Treatments & Health Tips",
  description:
    "Browse treatments, watch reels, and read doctor-backed tips on skin, hair, laser and weight-loss care at Dr. Richa's Unique Clinic.",
};

const PER_PAGE = 12;

type SearchParams = {
  type?: string;
  sort?: string;
  page?: string;
};

export default async function TreatmentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { type, sort = "latest", page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  // Server fetch — no client code, no dummy data
  const data = await getTreatments({
    type: type || undefined,
    sort,
    page: currentPage,
    per_page: PER_PAGE,
  });

  const treatments = data.treatments ?? [];
  const total = data.pagination?.total ?? treatments.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const showingFrom = total === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1;
  const showingTo = Math.min(currentPage * PER_PAGE, total);

  return (
    <>
      <TreatmentsHero />

      <FiltersBar />

      <section
        id="treatments-grid"
        className="mx-auto max-w-6xl px-4 py-10 sm:py-12"
      >
        <SectionHeading title="All Treatments" align="left" size="md" />

        <div className="mt-4">
          <TreatmentsGrid items={treatments} />
        </div>

        {/* Results count */}
        <p className="mt-6 text-xs text-muted-foreground">
          Showing {showingFrom} to {showingTo} of {total} results
        </p>

        {/* Pagination */}
        <Pagination page={currentPage} totalPages={totalPages} />
      </section>

      <TreatmentsCtaStrip />
    </>
  );
}
