"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CameraIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConcernTypeDialog } from "./concern-type-dialog";
import { InstructionsDialog } from "./instructions-dialog";
import { HairQuestionsDialog, type HairAnswers } from "./hair-questions-dialog";
import type { ConcernKey } from "./data";

type Flow = "skin" | "hair";

export function SkinScanFlow({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();

  const [flow, setFlow] = useState<Flow | null>(null);
  const [step, setStep] = useState<"concern" | "instructions" | "hair" | null>(
    null,
  );

  const [selectedConcerns, setSelectedConcerns] = useState<ConcernKey[]>([]);

  /* ------------- openers ------------- */
  const requireLogin = (mode: Flow) => {
    router.push(
      `/login?next=${encodeURIComponent(`/ai-analyser/scan?mode=${mode}`)}`,
    );
  };

  const openSkin = () => {
    if (!isLoggedIn) return requireLogin("skin");
    setFlow("skin");
    setStep("concern");
  };

  const openHair = () => {
    if (!isLoggedIn) return requireLogin("hair");
    setFlow("hair");
    setStep("concern");
  };

  /* ------------- close everything ------------- */
  const close = () => {
    setStep(null);
    setFlow(null);
  };

  /* ------------- after concern selection ------------- */
  const onConcernsDone = (selected: ConcernKey[]) => {
    setSelectedConcerns(selected);
    setStep("instructions");
  };

  /* ------------- after instructions confirmed ------------- */
  const onInstructionsDone = () => {
    sessionStorage.setItem(
      "aiScanConcerns",
      JSON.stringify(selectedConcerns),
    );
    if (flow === "hair") {
      setStep("hair");
    } else {
      // Skin: go straight to scan
      router.push("/ai-analyser/scan?mode=skin");
    }
  };

  /* ------------- after hair questions ------------- */
  const onHairDone = (answers: HairAnswers) => {
    sessionStorage.setItem(
      "aiScanConcerns",
      JSON.stringify(selectedConcerns),
    );
    sessionStorage.setItem("aiScanHairAnswers", JSON.stringify(answers));
    router.push("/ai-analyser/scan?mode=hair");
  };

  return (
    <>
      {/* Trigger cards */}
      <div className="mx-auto grid max-w-3xl gap-5 px-4 py-10 sm:grid-cols-2">
        <TriggerCard
          emoji="🔥"
          title="Scan Your Skin"
          desc={
            isLoggedIn
              ? "Let's understand your skin concerns."
              : "Log in to start your skin analysis."
          }
          cta={isLoggedIn ? "Upload Photo for Skin Scan" : "Login to Scan"}
          onClick={openSkin}
        />
        <TriggerCard
          emoji="✨"
          title="Scan Your Hair"
          desc={
            isLoggedIn
              ? "Let's understand your hair concerns."
              : "Log in to start your hair analysis."
          }
          cta={isLoggedIn ? "Upload Photo for Hair Scan" : "Login to Scan"}
          onClick={openHair}
        />
      </div>

      {/* Step 1 */}
      <ConcernTypeDialog
        open={step === "concern"}
        onOpenChange={(v) => {
          if (!v) close();
        }}
        onContinue={onConcernsDone}
      />

      {/* Step 2 */}
      <InstructionsDialog
        open={step === "instructions"}
        onOpenChange={(v) => {
          if (!v) close();
        }}
        onBack={() => setStep("concern")}
        onContinue={onInstructionsDone}
      />

      {/* Step 3 (hair only) */}
      <HairQuestionsDialog
        open={step === "hair"}
        onOpenChange={(v) => {
          if (!v) close();
        }}
        onSkip={() => onHairDone({})}
        onContinue={onHairDone}
      />
    </>
  );
}

/* ---------------- Trigger card ---------------- */

function TriggerCard({
  emoji,
  title,
  desc,
  cta,
  onClick,
}: {
  emoji: string;
  title: string;
  desc: string;
  cta: string;
  onClick: () => void;
}) {
  return (
    <Card className="rounded-2xl border p-2">
      <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-3xl">
          {emoji}
        </div>
        <h3 className="text-lg font-extrabold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{desc}</p>
        <Button
          onClick={onClick}
          className="mt-2 w-full rounded-full bg-primary hover:bg-primary/90"
        >
          <CameraIcon className="mr-2 size-4" />
          {cta}
        </Button>
      </CardContent>
    </Card>
  );
}
