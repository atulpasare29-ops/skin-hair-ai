"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MAIN_CONCERNS,
  RECENT_TREATMENTS,
  SCALP_TYPES,
  SINCE_WHEN,
} from "./data";

export type HairAnswers = {
  mainConcern?: string;
  scalpType?: string;
  sinceWhen?: string;
  recentTreatment?: string;
};

export function HairQuestionsDialog({
  open,
  onOpenChange,
  onContinue,
  onSkip,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onContinue: (answers: HairAnswers) => void;
  onSkip: () => void;
}) {
  const [answers, setAnswers] = useState<HairAnswers>({});

  const set = (k: keyof HairAnswers, v: string) =>
    setAnswers((a) => ({ ...a, [k]: v }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            Hair Analysis Questions
          </DialogTitle>
          <DialogDescription>
            Answer a few quick questions for better recommendations (optional).
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <Field label="Main concern">
            <Select
              value={answers.mainConcern}
              onValueChange={(v) => set("mainConcern", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select one" />
              </SelectTrigger>
              <SelectContent>
                {MAIN_CONCERNS.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Scalp type">
            <Select
              value={answers.scalpType}
              onValueChange={(v) => set("scalpType", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select one" />
              </SelectTrigger>
              <SelectContent>
                {SCALP_TYPES.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Since when">
            <Select
              value={answers.sinceWhen}
              onValueChange={(v) => set("sinceWhen", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select one" />
              </SelectTrigger>
              <SelectContent>
                {SINCE_WHEN.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Recent chemical treatment">
            <Select
              value={answers.recentTreatment}
              onValueChange={(v) => set("recentTreatment", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select one" />
              </SelectTrigger>
              <SelectContent>
                {RECENT_TREATMENTS.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <DialogFooter className="mt-6 flex-col gap-3 sm:flex-row sm:justify-between">
          <Button
            type="button"
            onClick={onSkip}
            className="rounded-full bg-olive hover:bg-olive/90"
          >
            Skip
          </Button>
          <Button
            type="button"
            onClick={() => onContinue(answers)}
            className="rounded-full bg-primary hover:bg-primary/90"
          >
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}
