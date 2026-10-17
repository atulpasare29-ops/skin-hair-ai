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
import { Checkbox } from "@/components/ui/checkbox";
import { INSTRUCTIONS } from "./data";

export function InstructionsDialog({
  open,
  onOpenChange,
  onContinue,
  onBack,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onContinue: () => void;
  onBack?: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);

  // reset the checkbox whenever the dialog reopens
  // (Dialog resets children when unmounted, so we key off `open`)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            Before The Analysis Begins
          </DialogTitle>
          <DialogDescription>
            Complete these steps for best accuracy.
          </DialogDescription>
        </DialogHeader>

        <ul className="mt-2 space-y-2.5">
          {INSTRUCTIONS.map((line) => (
            <li
              key={line}
              className="flex items-start gap-2 text-sm text-foreground"
            >
              <span className="mt-1 inline-block size-1.5 shrink-0 rounded-full bg-foreground" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <DialogFooter className="mt-4 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox
              checked={confirmed}
              onCheckedChange={(v) => setConfirmed(Boolean(v))}
            />
            I followed the instructions
          </label>

          <div className="flex gap-3">
            {onBack && (
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="rounded-full"
              >
                Back
              </Button>
            )}
            <Button
              type="button"
              disabled={!confirmed}
              onClick={onContinue}
              className="rounded-full bg-primary hover:bg-primary/90"
            >
              Continue
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
