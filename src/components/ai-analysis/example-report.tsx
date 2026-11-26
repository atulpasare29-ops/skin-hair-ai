import Link from "next/link";
import { getProducts, getTreatments } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ReportFaceCarousel } from "./report-face-carousel";
import { ReportSkinMatrix } from "./report-skin-matrix";
import { ReportConcernPills } from "./report-concern-pills";
import { RecommendedProducts } from "./recommended-products";
import { RecommendedTreatments } from "./recommended-treatments";
import { ReportRoutine } from "./report-routine";

export async function ExampleReport() {
  const [productsData, treatmentsData] = await Promise.all([
    getProducts({ per_page: 6, sort: "popularity" }),
    getTreatments({ per_page: 3 }),
  ]);

  return (
    <Card className="rounded-3xl border p-4 sm:p-6">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-foreground sm:text-2xl">
            Your Report
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Your product &amp; treatment recommendations are ready. Please
            scroll below.
          </p>
        </div>
        <Button className="rounded-full bg-olive hover:bg-olive/90" size="sm">
          Scroll For Recommendations
        </Button>
      </div>

      {/* Top: face carousel + fields */}
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="pt-2">
          <ReportFaceCarousel score={32} confidence={98} />
        </div>

        <div className="grid grid-cols-2 gap-4 self-start sm:grid-cols-2 lg:grid-cols-2">
          <Field label="Skin Age" value="43" sub="Estimated from your photo" />
          <Field
            label="Skin Type"
            value="Combination"
            sub="Personalized to your scan"
          />
          <Field
            label="Scan Mode"
            value="Photo"
            sub="Upload or camera capture"
          />
          <Field label="Note" value="AI Report" sub="Not a medical diagnosis" />
        </div>
      </div>

      {/* Skin Score Matrix */}
      <ReportSkinMatrix />

      {/* Concern pills */}
      <ReportConcernPills />

      {/* Products */}
      <RecommendedProducts
        products={productsData.products}
        viewAllHref="/products"
      />

      {/* Treatments */}
      <RecommendedTreatments treatments={treatmentsData.treatments} />

      {/* Routine */}
      <ReportRoutine />

      {/* Book consultation */}
      <div className="mt-6 rounded-2xl border bg-secondary/40 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-extrabold text-foreground">
              Book Consultation
            </p>
            <p className="text-xs text-muted-foreground">
              Want a 1-on-1 consultation?
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              asChild
              className="rounded-full bg-primary hover:bg-primary/90"
            >
              <Link href="/book-consultation">Book Online Appointment</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-olive text-olive hover:bg-olive/10"
            >
              <Link href="/book-consultation?type=offline">
                Book Offline Appointment
              </Link>
            </Button>
          </div>
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          Your AI results will be auto-filled in the booking form.
        </p>
      </div>
    </Card>
  );
}

function Field({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border bg-background p-4">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-lg font-extrabold text-foreground sm:text-xl">
        {value}
      </p>
      <p className="text-[11px] text-muted-foreground">{sub}</p>
    </div>
  );
}
