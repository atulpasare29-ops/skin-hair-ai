// app/book-consultation/page.tsx
import type { Metadata } from "next";
import { getSettings, getTreatments } from "@/lib/api";
import { BookingFlow } from "@/components/booking-flow";
import { getCurrentUser } from "@/lib/auth"; // <-- Your auth helper
import type { BookingTreatment, Treatment } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Consultation",
  description: "Book a skin, hair or weight consultation with Dr. Richa Jain.",
};

type SearchParams = {
  treatment_id?: string;
  treatment_name?: string;
  treatment_price?: string;
  category?: string;
  book?: string;
};

type Service = "skin" | "hair" | "weight";

/** Maps a treatment category (slug like "hair-care", name, or query value)
 *  onto the consultation service values used by <BookingFlow />. */
function serviceFromLabel(value?: string | null): Service | null {
  const v = value?.toLowerCase();
  if (!v) return null;
  if (v.includes("hair")) return "hair";
  if (v.includes("weight") || v.includes("loss")) return "weight";
  if (v.includes("skin")) return "skin";
  return null;
}

/**
 * Resolves the treatment carried over from a treatment card link.
 * Prefers the server-fetched catalog entry (authoritative name/price) and
 * falls back to the query params when the treatment is beyond the first page.
 */
function resolveTreatment(
  sp: SearchParams,
  treatments: Treatment[],
): BookingTreatment | null {
  const id = Number(sp.treatment_id);
  if (!Number.isInteger(id) || id <= 0) return null;

  const inCatalog = treatments.find((t) => t.id === id);
  if (inCatalog) {
    return { id, name: inCatalog.title, price: Number(inCatalog.price ?? 0) };
  }

  const price = Number(sp.treatment_price);
  return {
    id,
    name: sp.treatment_name?.trim() || "Treatment",
    price: Number.isFinite(price) && price > 0 ? price : 0,
  };
}

export default async function BookConsultationPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;

  // Fetch user, settings, and treatments in parallel
  const [user, settings, treatmentsData] = await Promise.all([
    getCurrentUser(), // Returns null if not logged in
    getSettings(),
    getTreatments({ per_page: 50 }),
  ]);

  const treatment = resolveTreatment(sp, treatmentsData.treatments);

  const catalogTreatment = treatmentsData.treatments.find(
    (t) => t.id === Number(sp.treatment_id),
  );

  // Pre-select the consultation service that matches the treatment being booked.
  const initialService: Service =
    serviceFromLabel(sp.category) ??
    serviceFromLabel(catalogTreatment?.category?.slug) ??
    serviceFromLabel(catalogTreatment?.category?.name) ??
    serviceFromLabel(treatment?.name) ??
    "skin";

  return (
    <div className="min-h-screen bg-[#faf7f2] py-12">
      <div className="mx-auto max-w-6xl px-4">
        {/* Breadcrumb */}
        <div className="mb-6 text-sm text-muted-foreground">
          Home &gt;{" "}
          <span className="text-primary font-medium">Book Consultation</span>
        </div>

        <div className="grid gap-12 lg:grid-cols-5">
          {/* Left Side: Information & Services */}
          <div className="lg:col-span-3 space-y-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Analysis & Care
              </span>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
                Book Your <span className="text-orange-500">Consultation</span>
              </h1>
              <p className="mt-3 text-lg text-muted-foreground">
                Personalized skin & hair care guidance from our experts.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="space-y-4">
              {[
                {
                  title: "Expert Analysis",
                  desc: "Advanced skin & hair analysis",
                  icon: "🔬",
                },
                {
                  title: "Personalized Care",
                  desc: "Customized products & treatments",
                  icon: "🧴",
                },
                {
                  title: "Trusted Guidance",
                  desc: "By certified skincare experts",
                  icon: "🛡️",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-4 rounded-xl border bg-white p-4 shadow-sm"
                >
                  <div className="flex size-10 items-center justify-center rounded-full bg-orange-50 text-xl">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Service Selection (Screenshot 1 bottom half) */}
            <div className="pt-4">
              <h2 className="text-2xl font-bold text-gray-900">
                Choose Your <span className="text-orange-500">Service</span>
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Select the service you need help with.
              </p>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Note: In a real app, map through treatmentsData here. Static for UI match */}
                {[
                  "Skin Consultation",
                  "Hair Consultation",
                  "Weight Management",
                ].map((service) => (
                  <div
                    key={service}
                    className="rounded-xl border bg-white p-4 shadow-sm hover:border-orange-200 transition-colors"
                  >
                    <h3 className="font-bold text-gray-900">{service}</h3>
                    <p className="text-xs text-muted-foreground mt-1 mb-3">
                      Fee: ₹500
                    </p>
                    <button className="text-xs font-semibold text-orange-500 hover:text-orange-600">
                      Read More &rarr;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side: Booking Flow Card */}
          <div className="lg:col-span-2">
            <div className="sticky top-6 rounded-2xl border bg-white p-6 shadow-lg">
              <h2 className="mb-6 text-xl font-bold text-gray-900">
                Book A Consultation
              </h2>
              <BookingFlow
                settings={settings}
                treatments={treatmentsData.treatments}
                user={user}
                treatment={treatment}
                initialService={initialService}
                autoOpen={sp.book === "1"}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
