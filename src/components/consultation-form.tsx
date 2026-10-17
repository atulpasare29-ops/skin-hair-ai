"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarDaysIcon, MessageCircleIcon } from "lucide-react";
import type { SiteSettings, Treatment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES = [
  { value: "skin_care", label: "Skin Care" },
  { value: "hair_care", label: "Hair Care" },
  { value: "weight_management", label: "Weight Management" },
];

export function ConsultationForm({
  settings,
  treatments,
}: {
  settings: SiteSettings;
  treatments: Treatment[];
}) {
  const searchParams = useSearchParams();
  const preselectedTreatment = useMemo(() => {
    const id = searchParams.get("treatment");
    if (!id) return "";
    const found = treatments.find((t) => String(t.id) === id);
    return found ? String(found.id) : "";
  }, [searchParams, treatments]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("skin_care");
  const [treatment, setTreatment] = useState(preselectedTreatment);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const waNumber = settings.contact.whatsapp_number || "919422880029";

  const lines = [
    "Hi! I would like to book a consultation.",
    "",
    `Name: ${name || "—"}`,
    `Phone: ${phone || "—"}`,
    `Category: ${
      CATEGORIES.find((c) => c.value === category)?.label ?? category
    }`,
    treatment
      ? `Treatment: ${
          treatments.find((t) => String(t.id) === treatment)?.title ?? treatment
        }`
      : null,
    date ? `Preferred date: ${date}` : null,
    time ? `Preferred time: ${time}` : null,
    notes ? `Notes: ${notes}` : null,
  ].filter(Boolean);

  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    lines.join("\n"),
  )}`;

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="consult-name">Full Name</Label>
          <Input
            id="consult-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="consult-phone">Phone Number</Label>
          <Input
            id="consult-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="consult-category">Concern Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="consult-category" className="w-full">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="consult-treatment">Treatment (optional)</Label>
          <Select value={treatment} onValueChange={setTreatment}>
            <SelectTrigger id="consult-treatment" className="w-full">
              <SelectValue placeholder="General consultation" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {treatments.map((t) => (
                <SelectItem key={t.id} value={String(t.id)}>
                  {t.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="consult-date">
            <CalendarDaysIcon className="mr-1 inline size-4" />
            Preferred Date
          </Label>
          <Input
            id="consult-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="consult-time">Preferred Time</Label>
          <Input
            id="consult-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="consult-notes">Anything you&apos;d like us to know?</Label>
        <Textarea
          id="consult-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Concerns, current products, past treatments…"
          rows={3}
        />
      </div>

      <Button
        asChild
        size="lg"
        className="w-full rounded-full bg-olive text-white hover:bg-olive/90"
        disabled={!name || !phone}
      >
        <a href={waUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircleIcon />
          Send Booking Request on WhatsApp
        </a>
      </Button>
      <p className="text-xs text-muted-foreground">
        We&apos;ll confirm your appointment and payment details on WhatsApp.
        Consultation fees start at ₹500; treatment prices are shared during
        confirmation.
      </p>
    </form>
  );
}