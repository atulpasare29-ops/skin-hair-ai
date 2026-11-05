"use client";

import Link from "next/link";
import { RefreshCwIcon } from "lucide-react";
import type {
  AnalysisProduct,
  AnalysisResult,
  AnalysisRoutine,
  AnalysisTreatment,
} from "@/lib/api/types";
import type { Product, Treatment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReportConcernPills, type ConcernPill } from "./report-concern-pills";
import { ReportFaceCarousel } from "./report-face-carousel";
import { ReportMaskCarousel } from "./report-mask-carousel";
import { ReportRoutine, type RoutineStep } from "./report-routine";
import { ReportSkinMatrix } from "./report-skin-matrix";
import { RecommendedProducts } from "./recommended-products";
import { RecommendedTreatments } from "./recommended-treatments";

type Mode = "skin" | "hair";

export function ScanResultPanel({
  mode,
  result,
  images,
  onRetake,
}: {
  mode: Mode;
  result: AnalysisResult;
  /** Captured/uploaded photo preview URLs for the face carousel. */
  images?: { front?: string | null; side?: string | null };
  onRetake: () => void;
}) {
  // `scores` = severity (0 best … 100 worst); the report UI shows health
  // scores (higher = healthier), so invert unless native ui_scores exist.
  const scoreEntries = Object.entries(result.scores ?? {})
    .map(([label, severity]) => {
      const sev = clampNum(severity);
      return {
        label,
        severity: sev,
        value: clampNum(result.ui_scores?.[label] ?? 100 - sev),
      };
    })
    .sort((a, b) => b.severity - a.severity);

  const matrixItems = scoreEntries
    .slice(0, 8)
    .map(({ label, value }) => ({ label, value }));

  const overall = clampNum(
    result.overall_score ??
      (matrixItems.length > 0
        ? Math.round(
            matrixItems.reduce((sum, it) => sum + it.value, 0) /
              matrixItems.length,
          )
        : 0),
  );

  const pills = buildPills(result, overall, scoreEntries);
  const products = mapProducts(result.recommended_products);
  const treatments = mapTreatments(result.recommended_treatments);
  const { morning, night } = splitRoutines(result.routines);

  const skinType = result.skin_type ?? result.top_concerns?.[0]?.name ?? "—";
  const hairCondition =
    result.hair_condition ?? result.top_concerns?.[0]?.name ?? "—";

  return (
    <Card className="rounded-2xl border p-0">
      <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-foreground sm:text-2xl">
              Your Report
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Your product &amp; treatment recommendations are ready. Please
              scroll below.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {result.demo === true && (
              <span className="rounded-full bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-700">
                Demo result
              </span>
            )}
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-700">
              Analysis complete
            </span>
          </div>
        </div>

        {/* Face carousel + summary fields */}
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <div className="pt-2">
            <ReportFaceCarousel
              score={overall}
              confidenceText={result.confidence}
              images={[images?.front, images?.side]}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 self-start">
            {mode === "skin" ? (
              <>
                <Field
                  label="Skin Age"
                  value={result.skin_age != null ? String(result.skin_age) : "—"}
                  sub="Estimated from your photo"
                />
                <Field
                  label="Skin Type"
                  value={skinType}
                  sub="Personalized to your scan"
                />
              </>
            ) : (
              <>
                <Field
                  label="Hair Condition"
                  value={hairCondition}
                  sub="Detected from your scan"
                />
                <Field
                  label="Top Concern"
                  value={result.top_concerns?.[0]?.name ?? "—"}
                  sub="Highest severity found"
                />
              </>
            )}
            <Field
              label="Overall Score"
              value={`${overall}/100`}
              sub="Higher is healthier"
            />
            <Field
              label="Note"
              value="AI Report"
              sub="Not a medical diagnosis"
            />
          </div>
        </div>

        {/* Skin score matrix */}
        {matrixItems.length > 0 && (
          <ReportSkinMatrix items={matrixItems} overall={overall} />
        )}

        {/* AI face-map mask overlays (PerfectCorp heatmaps) */}
        <ReportMaskCarousel
          masks={result.mask_urls}
          scores={result.scores}
          uiScores={result.ui_scores}
        />

        {/* Concern pills */}
        {pills.length > 0 && <ReportConcernPills items={pills} />}

        {/* Products */}
        {products.length > 0 && <RecommendedProducts products={products} />}

        {/* Treatments */}
        {treatments.length > 0 && (
          <RecommendedTreatments treatments={treatments} />
        )}

        {/* Routine */}
        {(morning.length > 0 || night.length > 0) && (
          <ReportRoutine morning={morning} night={night} />
        )}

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

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            className="rounded-full bg-primary hover:bg-primary/90"
          >
            <Link href="/ai-analyser">Back to AI Analyser</Link>
          </Button>
          <Button variant="outline" className="rounded-full" onClick={onRetake}>
            <RefreshCwIcon />
            Scan again
          </Button>
        </div>

        {/* Raw payload (collapsed, for support/debugging) */}
        <details className="rounded-xl border bg-background p-4">
          <summary className="cursor-pointer text-xs font-bold text-muted-foreground">
            View raw report
          </summary>
          <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words text-[10px] text-muted-foreground">
            {JSON.stringify(result, null, 2)}
          </pre>
        </details>
      </CardContent>
    </Card>
  );
}

/* ------------------------------ helpers ------------------------------ */

function clampNum(n: unknown): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function buildPills(
  result: AnalysisResult,
  overall: number,
  scoreEntries: { label: string; value: number }[],
): ConcernPill[] {
  const pills: ConcernPill[] = [{ label: "Overall", value: overall }];

  if (result.type !== "hair" && result.skin_age != null) {
    pills.push({ label: "Skin Age", value: clampNum(result.skin_age), tone: "neutral" });
  }

  const fromIssues = (result.issues ?? [])
    .filter((it) => it?.name)
    .slice(0, 6)
    .map((it) => ({
      label: it.name,
      value: clampNum(
        it.ui_score ?? (it.severity != null ? 100 - it.severity : 0),
      ),
    }));

  const fromScores = scoreEntries.slice(0, 6).map(({ label, value }) => ({
    label,
    value,
  }));

  pills.push(...(fromIssues.length > 0 ? fromIssues : fromScores));
  return pills;
}

function mapProducts(list?: AnalysisProduct[]): Product[] {
  return (list ?? [])
    .filter((p) => p && typeof p.id === "number")
    .map((p) => {
      const price = p.price ?? p.original_price ?? null;
      const discountPrice = p.discount_price ?? null;
      const hasDiscount =
        discountPrice != null && price != null && discountPrice < price;
      return {
        id: p.id,
        name: p.name ?? "Recommended product",
        slug: p.slug ?? null,
        product_type: null,
        description: p.description ?? null,
        ingredients: null,
        benefits: null,
        how_to_use: null,
        routine_frequency: null,
        price,
        discount_price: discountPrice,
        selling_price: hasDiscount ? discountPrice : price,
        has_discount: hasDiscount,
        discount_percentage: hasDiscount
          ? Math.round(((price - discountPrice) / price) * 100)
          : (p.discount_percentage ?? null),
        reward_points: null,
        images: p.image_url ? [p.image_url] : [],
        image: p.image_url ?? null,
        recommendations_count: 0,
        is_expert_recommended: true,
        category: null,
      };
    });
}

function mapTreatments(list?: AnalysisTreatment[]): Treatment[] {
  return (list ?? [])
    .filter((t) => t && typeof t.id === "number")
    .map((t) => ({
      id: t.id,
      title: t.title ?? "Recommended treatment",
      price: t.price ?? null,
      recommended_for: null,
      description: t.description ?? null,
      cover_image: t.cover_image_url ?? null,
      video_url: t.video_url ?? t.embed_url ?? null,
      author_name: null,
      is_expert_recommended: true,
      category: null,
      conditions: [],
    }));
}

function splitRoutines(routines?: AnalysisRoutine[]): {
  morning: RoutineStep[];
  night: RoutineStep[];
} {
  const morning: RoutineStep[] = [];
  const night: RoutineStep[] = [];

  for (const r of routines ?? []) {
    const name = r.product_name ?? r.name;
    if (!name) continue;
    const desc = r.instructions ?? r.description ?? "";
    const slot = `${r.slot ?? ""} ${r.frequency ?? ""}`.toLowerCase();
    const step = { name, desc };
    if (slot.includes("night") || slot.includes("evening") || slot.includes("pm")) {
      night.push(step);
    } else {
      morning.push(step);
    }
  }

  return { morning, night };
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
