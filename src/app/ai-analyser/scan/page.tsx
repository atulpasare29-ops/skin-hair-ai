import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ScanModule } from "@/components/ai-analysis/scan-module";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Scan",
  description:
    "Capture or upload photos for your AI skin & hair analysis.",
};

type Props = { searchParams: Promise<{ mode?: string }> };

export default async function ScanPage({ searchParams }: Props) {
  const { mode } = await searchParams;
  const scanMode = mode === "hair" ? ("hair" as const) : ("skin" as const);

  const session = await getSession();
  if (!session) {
    redirect(
      `/login?next=${encodeURIComponent(`/ai-analyser/scan?mode=${scanMode}`)}`,
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ScanModule mode={scanMode} />
    </div>
  );
}
