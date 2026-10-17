"use client";

import { useState } from "react";
import { InfoIcon } from "lucide-react";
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
import { SKIN_CONCERNS, type ConcernKey } from "./data";

export function ConcernTypeDialog({
  open,
  onOpenChange,
  onContinue,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onContinue: (selected: ConcernKey[]) => void;
}) {
  const [selected, setSelected] = useState<ConcernKey[]>([]);

  const toggle = (key: ConcernKey) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const atLeastOne = selected.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0">
        <DialogHeader className="border-b px-6 py-5">
          <DialogTitle className="text-xl font-extrabold">
            Concern Type
          </DialogTitle>
          <DialogDescription>
            Select the skin concerns you want analyzed. At least one is
            required.
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[60vh] gap-3 overflow-y-auto px-6 py-5 sm:grid-cols-2">
          {SKIN_CONCERNS.map((c) => {
            const checked = selected.includes(c.key);
            return (
              <label
                key={c.key}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  checked
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-secondary/50"
                }`}
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggle(c.key)}
                  className="mt-0.5"
                />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    {c.label}
                    <InfoIcon className="size-3 text-muted-foreground" />
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {c.desc}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        <DialogFooter className="border-t px-6 py-4 sm:justify-end">
          <div className="flex w-full justify-end gap-3">
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-full bg-olive hover:bg-olive/90"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!atLeastOne}
              onClick={() => onContinue(selected)}
              className="rounded-full bg-primary hover:bg-primary/90"
            >
              Continue to Scan
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
