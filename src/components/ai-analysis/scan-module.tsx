"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CameraIcon,
  CheckIcon,
  Loader2Icon,
  RefreshCwIcon,
  ScanFaceIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import {
  analyzeScanAction,
  getAnalysisTaskAction,
} from "@/app/actions/analysis";
import type { AnalysisResult } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ScanResultPanel } from "./scan-result-panel";

type Mode = "skin" | "hair";
type Slot = "front" | "side";
type Shot = { file: File; url: string };

/* ================= PerfectCorp JS Camera Kit SDK ===================== */

const CAMERA_KIT_SDK_URL =
  "https://plugins-media.makeupar.com/v2.5-camera-kit/sdk.js";

type FaceQualityStatus = {
  hasFace: boolean;
  position?: string;
  frontal?: string;
  lighting?: string;
};

type CapturedImage = {
  phase: number;
  image: string | Blob;
  width: number;
  height: number;
};

type YMKApi = {
  init(args: Record<string, unknown>): void;
  openCameraKit(): void;
  close(): void;
  addEventListener(event: string, cb: (...args: unknown[]) => void): unknown;
  removeEventListener(id: unknown): void;
  isLoaded?(): boolean;
};

declare global {
  interface Window {
    YMK?: YMKApi;
    /** Documented hook name. */
    YMKAsyncInit?: () => void;
    /** Name the v2.5 SDK bundle actually looks for. */
    ymkAsyncInit?: () => void;
  }
}

let cameraKitPromise: Promise<YMKApi> | null = null;
let cameraKitListenersAttached = false;
let onCapturedImages: ((imgs: CapturedImage[]) => void) | null = null;

function attachCameraKitListeners(ymk: YMKApi) {
  if (cameraKitListenersAttached) return;
  cameraKitListenersAttached = true;

  ymk.addEventListener("faceDetectionCaptured", (...args: unknown[]) => {
    const result = args[0] as { images?: CapturedImage[] } | undefined;
    if (result?.images?.length) onCapturedImages?.(result.images);
  });

  ymk.addEventListener("cameraFailed", (...args: unknown[]) => {
    const code =
      typeof args[0] === "string"
        ? args[0]
        : ((args[0] as { code?: string } | undefined)?.code ?? "");
    const messages: Record<string, string> = {
      error_permission_denied:
        "Camera permission was denied. Allow camera access in your browser settings, or upload a photo instead.",
      error_resolution_unsupported:
        "Your camera resolution is too low for guided capture. Please upload a photo instead.",
      error_access_failed:
        "Could not access the camera. Please upload a photo instead.",
    };
    toast.error(
      messages[code] ??
        "Camera failed to start. Please upload a photo instead.",
    );
  });
}

function loadCameraKitSdk(): Promise<YMKApi> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Camera Kit requires a browser"));
  }
  if (window.YMK) {
    attachCameraKitListeners(window.YMK);
    return Promise.resolve(window.YMK);
  }
  if (cameraKitPromise) return cameraKitPromise;

  cameraKitPromise = new Promise<YMKApi>((resolve, reject) => {
    let settled = false;

    const finish = () => {
      if (settled) return;
      const ymk = window.YMK;
      if (!ymk) {
        settled = true;
        cameraKitPromise = null;
        reject(new Error("Camera Kit loaded without a YMK global"));
        return;
      }
      settled = true;
      attachCameraKitListeners(ymk);
      resolve(ymk);
    };

    // The deployed v2.5 bundle checks the lowercase name, while the docs use
    // the capitalized one — assign both so either build works.
    window.ymkAsyncInit = finish;
    window.YMKAsyncInit = finish;

    const script = document.createElement("script");
    script.src = CAMERA_KIT_SDK_URL;
    script.async = true;
    // Resolve from onload too, in case the SDK's async-init hook changes name.
    script.onload = finish;
    script.onerror = () => {
      settled = true;
      cameraKitPromise = null;
      reject(new Error("Failed to load the PerfectCorp Camera Kit SDK"));
    };
    document.head.appendChild(script);
  });

  return cameraKitPromise;
}

/**
 * Maps the scan mode to a PerfectCorp detection flow.
 * Skin → standard single-face capture (`makeup`, best fit for face attributes).
 * Hair → multi-phase capture (front, turn right, turn left) via `hairtype`.
 */
function kitModeForScan(mode: Mode) {
  return mode === "hair"
    ? { kitMode: "hairtype", single: false }
    : { kitMode: "makeup", single: true };
}

/** Maps a `faceDetectionCaptured` phase index to a slot. */
function slotForPhase(phase: number, single: boolean): Slot {
  if (single) return "front";
  return phase === 0 ? "front" : "side";
}

/* ==================== PerfectCorp Camera Kit overlay ===================== */

function CameraKit({
  open,
  mode,
  onCapture,
  onClose,
}: {
  open: boolean;
  mode: Mode;
  onCapture: (slot: Slot, file: File, url: string) => void;
  onClose: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [quality, setQuality] = useState<FaceQualityStatus | null>(null);
  const qualityListenerRef = useRef<unknown>(null);

  useEffect(() => {
    if (!open) return;

    // error/quality start fresh because the parent remounts this component
    // (via `key`) on every open, so no synchronous reset is needed here.

    onCapturedImages = (images) => {
      const { single } = kitModeForScan(mode);
      const seen = new Set<Slot>();

      for (const item of images) {
        const slot = slotForPhase(item.phase, single);
        if (seen.has(slot)) continue;
        seen.add(slot);

        if (typeof item.image === "string") {
          fetch(item.image)
            .then((res) => res.blob())
            .then((blob) => {
              const file = new File([blob], `${slot}-photo.jpg`, {
                type: blob.type || "image/jpeg",
              });
              onCapture(slot, file, URL.createObjectURL(blob));
            })
            .catch(() => toast.error("Could not process the captured photo."));
        } else {
          const blob = item.image;
          const file = new File([blob], `${slot}-photo.jpg`, {
            type: blob.type || "image/jpeg",
          });
          onCapture(slot, file, URL.createObjectURL(blob));
        }
      }

      toast.success(
        single
          ? "Photo captured"
          : `${seen.size} photo${seen.size > 1 ? "s" : ""} captured`,
      );

      try {
        window.YMK?.close();
      } catch {
        /* ignore */
      }
      onClose();
    };

    let cancelled = false;

    loadCameraKitSdk()
      .then((ymk) => {
        if (cancelled) return;

        // Register the live quality feed while the kit is open.
        qualityListenerRef.current = ymk.addEventListener(
          "faceQualityChanged",
          (...args: unknown[]) => {
            if (cancelled) return;
            const q = args[0] as FaceQualityStatus | undefined;
            setQuality(q ?? null);
          },
        );

        const { kitMode } = kitModeForScan(mode);
        ymk.init({
          faceDetectionMode: kitMode,
          imageFormat: "base64",
          language: "enu",
          qualityLevel: "moderate",
        });
        ymk.openCameraKit();
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load the camera. Please upload a photo instead.",
        );
      });

    return () => {
      cancelled = true;
      onCapturedImages = null;
      const ymk = window.YMK;
      if (ymk && qualityListenerRef.current != null) {
        try {
          ymk.removeEventListener(qualityListenerRef.current);
        } catch {
          /* listener may already be gone */
        }
        qualityListenerRef.current = null;
      }
      try {
        window.YMK?.close();
      } catch {
        /* ignore */
      }
    };
  }, [open, mode, onCapture, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 pt-4">
        <p className="text-sm font-bold text-white">
          {mode === "hair"
            ? "Hair Scan — Guided Capture"
            : "Skin Scan — Guided Capture"}
        </p>
        <Button
          size="sm"
          variant="ghost"
          className="rounded-full text-white hover:bg-white/10 hover:text-white"
          onClick={() => {
            onCapturedImages = null;
            try {
              window.YMK?.close();
            } catch {
              /* ignore */
            }
            onClose();
          }}
        >
          <XIcon />
          Close
        </Button>
      </div>

      {/* Mandatory mount point rendered by the PerfectCorp SDK */}
      <div className="flex flex-1 items-center justify-center overflow-hidden py-2">
        <div
          id="YMK-module"
          className="overflow-hidden rounded-2xl [&_canvas]:max-h-full [&_canvas]:w-auto"
        />
      </div>

      {/* Live quality feedback */}
      {quality && (
        <div className="flex items-center justify-center gap-2 px-4 pb-2">
          <QualityChip quality={quality} />
        </div>
      )}

      {/* SDK load error → upload fallback */}
      {error && (
        <div className="mx-4 mb-4 flex flex-col items-start gap-3 rounded-xl border border-amber-400/50 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
          <p className="flex items-start gap-2">
            <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
          <Button
            size="sm"
            className="rounded-full bg-primary hover:bg-primary/90"
            onClick={onClose}
          >
            <UploadIcon />
            Upload a photo instead
          </Button>
        </div>
      )}

      <p className="pb-4 text-center text-xs text-white/60">
        {mode === "hair"
          ? "Follow the on-screen prompts — front, turn right, then turn left."
          : "Position your face in the frame. The photo is taken automatically when quality checks pass."}
      </p>
    </div>
  );
}

function QualityChip({ quality }: { quality: FaceQualityStatus }) {
  const ok =
    quality.hasFace &&
    quality.position === "good" &&
    quality.frontal === "good" &&
    (quality.lighting === "good" || quality.lighting === "ok");

  const label = !quality.hasFace
    ? "Looking for a face…"
    : quality.position === "toosmall"
      ? "Move closer"
      : quality.position === "outofboundary"
        ? "Face the camera straight on"
        : quality.frontal !== "good"
          ? "Look straight at the camera"
          : quality.lighting === "notgood"
            ? "Improve lighting"
            : ok
              ? "Perfect — hold still"
              : "Adjusting…";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold",
        ok ? "bg-emerald-500/20 text-emerald-300" : "bg-black/60 text-white",
      )}
    >
      {ok ? (
        <CheckIcon className="size-3.5 text-emerald-400" />
      ) : (
        <ScanFaceIcon className="size-3.5" />
      )}
      {label}
    </span>
  );
}

/* ============================== ScanModule ============================== */

export function ScanModule({ mode }: { mode: Mode }) {
  const [shots, setShots] = useState<Record<Slot, Shot | null>>({
    front: null,
    side: null,
  });
  const [kitOpen, setKitOpen] = useState(false);
  // Bumped on every open so CameraKit remounts with fresh error/quality state.
  const [kitKey, setKitKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  /** PerfectCorp mode: analyze returns a task stub we must poll for the report. */
  const [pendingTask, setPendingTask] = useState<{
    taskId: string;
    scanId: number | null;
  } | null>(null);

  const frontInputRef = useRef<HTMLInputElement>(null);
  const sideInputRef = useRef<HTMLInputElement>(null);
  const inputFor = (slot: Slot) =>
    slot === "front" ? frontInputRef : sideInputRef;

  /* --------------------------- capture helpers --------------------------- */

  const openKit = useCallback(() => {
    setKitKey((k) => k + 1);
    setKitOpen(true);
  }, []);

  const setShot = useCallback((slot: Slot, file: File, url: string) => {
    setShots((prev) => {
      if (prev[slot]) URL.revokeObjectURL(prev[slot]!.url);
      return { ...prev, [slot]: { file, url } };
    });
  }, []);

  const onKitCapture = useCallback(
    (slot: Slot, file: File, url: string) => {
      setShot(slot, file, url);
      setKitOpen(false);
    },
    [setShot],
  );

  const onKitClose = useCallback(() => setKitOpen(false), []);

  /* ------------------------------ upload --------------------------------- */

  const onPickFile = useCallback(
    (slot: Slot, file: File | null | undefined) => {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        toast.error("Please choose an image file (JPG or PNG).");
        return;
      }
      setShot(slot, file, URL.createObjectURL(file));
    },
    [setShot],
  );

  const clearShot = useCallback((slot: Slot) => {
    setShots((prev) => {
      if (prev[slot]) URL.revokeObjectURL(prev[slot]!.url);
      return { ...prev, [slot]: null };
    });
  }, []);

  /* ------------------------------ submit --------------------------------- */

  const ready = Boolean(shots.front);

  const submit = useCallback(async () => {
    const front = shots.front?.file;
    const side = shots.side?.file;
    if (!front) return;

    setSubmitting(true);
    setActionError(null);
    try {
      const questions: Record<string, string> = {};
      if (mode === "hair") {
        try {
          const raw = sessionStorage.getItem(HAIR_ANSWERS_KEY);
          const answers = raw
            ? (JSON.parse(raw) as Record<string, string>)
            : {};
          for (const [k, v] of Object.entries(answers)) {
            const key = ANSWER_TO_QUESTION[k];
            if (key && v) questions[key] = v;
          }
        } catch {
          /* ignore unreadable answers */
        }
      } else {
        try {
          const raw = sessionStorage.getItem(CONCERNS_KEY);
          const concerns = raw ? (JSON.parse(raw) as string[]) : [];
          if (concerns.length > 0) questions.concerns = concerns.join(",");
        } catch {
          /* ignore unreadable concerns */
        }
      }

      const fd = new FormData();
      fd.set("mode", mode);
      fd.set("front", front);
      if (side) fd.set("side", side);
      fd.set("questions", JSON.stringify(questions));

      const res = await analyzeScanAction(fd);
      const status = (res.task_status ?? "").toLowerCase();
      const hasInlineReport =
        res.overall_score != null ||
        Object.keys(res.scores ?? {}).length > 0 ||
        (res.recommended_products?.length ?? 0) > 0;
      if (res.task_id && status !== "success" && !hasInlineReport) {
        // PerfectCorp is still processing — switch to the polling view.
        setPendingTask({
          taskId: res.task_id,
          scanId: typeof res.scan_id === "number" ? res.scan_id : null,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setResult(res);
        toast.success("Analysis complete");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Analysis failed. Try again.";
      setActionError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }, [mode, shots]);

  /* ------------------------- task polling ------------------------- */

  useEffect(() => {
    if (!pendingTask) return;
    const { taskId, scanId } = pendingTask;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let failures = 0;
    const startedAt = Date.now();
    const delays = [1200, 2200, 4200];

    const schedule = () => {
      timer = setTimeout(poll, delays[Math.min(attempt, delays.length - 1)]);
      attempt += 1;
    };

    const fail = (message: string) => {
      setActionError(message);
      toast.error(message);
      setPendingTask(null);
    };

    async function poll() {
      try {
        const res = await getAnalysisTaskAction(taskId, scanId);
        if (cancelled) return;
        failures = 0;

        const status = (res.task_status ?? res.status ?? "").toLowerCase();
        const hasReport =
          status === "success" ||
          res.overall_score != null ||
          Object.keys(res.scores ?? {}).length > 0 ||
          (res.recommended_products?.length ?? 0) > 0;

        if (hasReport) {
          setResult(res);
          setPendingTask(null);
          toast.success("Analysis complete");
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        if (
          status === "error" ||
          status === "failed" ||
          status === "cancelled"
        ) {
          fail(res.message || "Analysis failed. Please try again.");
          return;
        }

        if (Date.now() - startedAt > 10 * 60 * 1000) {
          fail("Analysis is taking longer than expected. Please try again.");
          return;
        }
      } catch (err) {
        if (cancelled) return;
        failures += 1;
        if (failures >= 3) {
          fail(
            err instanceof Error
              ? err.message
              : "Could not fetch the analysis. Please try again.",
          );
          return;
        }
      }
      if (!cancelled) schedule();
    }

    schedule();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [pendingTask]);

  const retakeAll = () => {
    setShots((prev) => {
      if (prev.front) URL.revokeObjectURL(prev.front.url);
      if (prev.side) URL.revokeObjectURL(prev.side.url);
      return { front: null, side: null };
    });
    setResult(null);
    setPendingTask(null);
    setActionError(null);
  };

  /* ------------------------------- render -------------------------------- */

  if (result) {
    return (
      <div className="flex flex-col gap-5">
        <ScanResultPanel
          mode={mode}
          result={result}
          images={{ front: shots.front?.url, side: shots.side?.url }}
          onRetake={retakeAll}
        />
      </div>
    );
  }

  if (pendingTask) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center sm:p-12">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
          <Loader2Icon className="size-7 animate-spin text-primary" />
        </span>
        <div>
          <h2 className="text-xl font-extrabold text-foreground">
            {mode === "hair" ? "Hair" : "Skin"} analysis in progress
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Our AI is examining your photos. This usually takes under a minute —
            please keep this tab open while we prepare your report.
          </p>
        </div>
        <Button variant="outline" className="rounded-full" onClick={retakeAll}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/ai-analyser"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeftIcon className="size-3.5" />
            Back to AI Analyser
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {mode === "hair" ? "Hair Scan" : "Skin Scan"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "hair"
              ? "Follow the guided capture for front and side photos — or upload existing ones."
              : "Use the guided camera for a quality-checked selfie — or upload an existing photo."}
          </p>
        </div>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          Step {ready ? 2 : 1} of 2
        </span>
      </div>

      {/* Front / side slots */}
      <div className="grid gap-4 sm:grid-cols-2">
        {SLOTS.map((slot) => {
          const shot = shots[slot.key];
          return (
            <Card key={slot.key} className="rounded-2xl border p-0">
              <CardContent className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-foreground">
                    {slot.label}
                    {slot.optional && (
                      <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 align-middle text-[10px] font-semibold text-muted-foreground">
                        Optional
                      </span>
                    )}
                  </p>
                  {shot && (
                    <button
                      onClick={() => clearShot(slot.key)}
                      className="text-xs font-semibold text-muted-foreground hover:text-destructive"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-muted">
                  {shot ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shot.url}
                      alt={slot.label}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground">
                      <ScanFaceIcon className="size-8" />
                      <p className="text-xs">{slot.hint}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 rounded-full"
                    onClick={openKit}
                  >
                    <CameraIcon />
                    {shot ? "Recapture" : "Open camera"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 rounded-full"
                    onClick={() => inputFor(slot.key).current?.click()}
                  >
                    <UploadIcon />
                    Upload
                  </Button>
                </div>

                <input
                  ref={inputFor(slot.key)}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    onPickFile(slot.key, e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Hair mode: single guided capture fills both slots in one flow */}
      {mode === "hair" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
          <div>
            <p className="text-sm font-bold text-foreground">
              Guided multi-angle capture
            </p>
            <p className="text-xs text-muted-foreground">
              Open the camera once — it walks you through front, turn right, and
              turn left, then fills both photo slots automatically.
            </p>
          </div>
          <Button
            onClick={openKit}
            disabled={kitOpen}
            className="rounded-full bg-primary hover:bg-primary/90"
          >
            <CameraIcon />
            Start guided capture
          </Button>
        </div>
      )}

      {/* Analyze */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-sm font-bold text-foreground">
            {ready
              ? "Your front photo is ready"
              : "Add a front photo to continue"}
          </p>
          <p className="text-xs text-muted-foreground">
            {mode === "hair"
              ? "A side photo is optional — your hair answers (if any) are included with the scan."
              : "A side photo is optional — your selected concerns are included with the scan."}
          </p>
        </div>
        <div className="flex gap-2">
          {(shots.front || shots.side) && (
            <Button
              variant="outline"
              className="rounded-full"
              onClick={retakeAll}
              disabled={submitting}
            >
              <RefreshCwIcon />
              Start over
            </Button>
          )}
          <Button
            onClick={submit}
            //disabled={!ready || submitting}
            className="rounded-full bg-olive px-6 hover:bg-olive/90"
          >
            <ScanFaceIcon />
            {submitting ? "Analyzing…" : "Analyze"}
          </Button>
        </div>
      </div>

      {actionError && (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {actionError}
        </p>
      )}

      {/* PerfectCorp Camera Kit overlay */}
      <CameraKit
        key={kitKey}
        open={kitOpen}
        mode={mode}
        onCapture={onKitCapture}
        onClose={onKitClose}
      />
    </div>
  );
}

/* ------------------------------ constants -------------------------------- */

const SLOTS: { key: Slot; label: string; hint: string; optional?: boolean }[] =
  [
    {
      key: "front",
      label: "Front photo",
      hint: "Face the camera straight on, neutral expression.",
    },
    {
      key: "side",
      label: "Side photo",
      hint: "Turn your head slightly to one side, still looking ahead.",
      optional: true,
    },
  ];

const CONCERNS_KEY = "aiScanConcerns";
const HAIR_ANSWERS_KEY = "aiScanHairAnswers";

/** Hair dialog answers -> the keys the Laravel analyzer accepts. */
const ANSWER_TO_QUESTION: Record<string, string> = {
  mainConcern: "main_concern",
  scalpType: "scalp_type",
  sinceWhen: "duration",
  recentTreatment: "chemical_treatment",
};
