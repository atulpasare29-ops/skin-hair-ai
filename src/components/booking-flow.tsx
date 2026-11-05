// components/booking-flow.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  CalendarIcon,
  Clock,
  ChevronRight,
  Check,
  Calendar as CalendarIconLucide,
  User as UserIcon,
  AlertCircle,
} from "lucide-react";
import type { BookingTreatment, SiteSettings, Treatment } from "@/lib/types";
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
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3;
type Service = "skin" | "hair" | "weight";

/** Mirrors the backend default (CONSULTATION_FEE_INR). */
const CONSULTATION_FEE_INR = 500;

type AuthUser = {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  age?: number | string | null;
} | null;

type FieldErrors = Partial<
  Record<"date" | "time" | "name" | "phone" | "age" | "email", string>
>;
type TouchedFields = Partial<Record<keyof FieldErrors, boolean>>;

/* ---------------- Validation helpers ---------------- */

const stripPhone = (v: string) => v.replace(/\D/g, "");

/** Accepts 9876543210, 09876543210, 919876543210 → returns last 10 digits */
const normalizePhone = (v: string) => {
  const d = stripPhone(v);
  if (d.length === 10) return d;
  if (d.length === 11 && d.startsWith("0")) return d.slice(1);
  if (d.length === 12 && d.startsWith("91")) return d.slice(2);
  return d.length > 10 ? d.slice(-10) : d;
};

const validateName = (v: string) => v.trim().length >= 2;

const validatePhone = (v: string) => {
  const d = normalizePhone(v);
  return d.length === 10 && /^[6-9]/.test(d);
};

const validateAge = (v: string) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 120;
};

const validateEmail = (v: string) =>
  !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/* ---------------- Component ---------------- */

export function BookingFlow({
  settings,
  treatments,
  user,
  treatment,
  initialService = "skin",
  autoOpen = false,
}: {
  settings: SiteSettings;
  treatments: Treatment[];
  user: AuthUser;
  treatment?: BookingTreatment | null;
  initialService?: Service;
  autoOpen?: boolean;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(autoOpen);
  const [step, setStep] = useState<Step>(1);

  // Form state
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [service, setService] = useState<Service>(initialService);
  const [mode, setMode] = useState("online");
  const [notes, setNotes] = useState("");

  // Validation state
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});

  /* ---- Prefill from user (runs whenever user prop arrives/changes) ---- */
  useEffect(() => {
    if (!user) return;
    setName((prev) => prev || user.name || "");
    setPhone((prev) => prev || normalizePhone(user.phone || ""));
    setEmail((prev) => prev || user.email || "");
    setAge((prev) => prev || (user.age != null ? String(user.age) : ""));
  }, [user]);

  /* ---- Reset step/errors when dialog closes ---- */
  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setErrors({});
      setTouched({});
    }
  }, [isOpen]);

  /* ---- Per-step validation ---- */
  const validateStep = (s: Step): FieldErrors => {
    const e: FieldErrors = {};
    if (s === 1) {
      if (!date) e.date = "Please pick a preferred date.";
      if (!time) e.time = "Please pick a time slot.";
    }
    if (s === 2) {
      if (!validateName(name))
        e.name = "Enter your full name (min 2 characters).";
      if (!validatePhone(phone))
        e.phone = "Enter a valid 10-digit Indian mobile number.";
      if (!validateAge(age)) e.age = "Enter a valid age between 1 and 120.";
      if (!validateEmail(email))
        e.email = "Enter a valid email address or leave it blank.";
    }
    return e;
  };

  const markTouched = (field: keyof FieldErrors) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  /** Live-validate a field after it's been touched */
  const liveValidate = (field: keyof FieldErrors, value: string) => {
    if (!touched[field]) return;
    const e: FieldErrors = {};
    if (field === "name" && !validateName(value))
      e.name = "Enter your full name.";
    if (field === "phone" && !validatePhone(value))
      e.phone = "Enter a valid 10-digit mobile number.";
    if (field === "age" && !validateAge(value))
      e.age = "Enter a valid age (1-120).";
    if (field === "email" && !validateEmail(value))
      e.email = "Enter a valid email.";
    setErrors((prev) => {
      const next = { ...prev };
      if (e[field]) next[field] = e[field];
      else delete next[field];
      return next;
    });
  };

  const handleNext = () => {
    const e = validateStep(step);
    setErrors(e);
    if (step === 1) setTouched((t) => ({ ...t, date: true, time: true }));
    if (step === 2)
      setTouched((t) => ({
        ...t,
        name: true,
        phone: true,
        age: true,
        email: true,
      }));
    if (Object.keys(e).length > 0) return;
    setStep((s) => (s + 1) as Step);
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => (s - 1) as Step);
  };

  const handleConfirm = () => {
    // Final defensive re-validation of both steps
    const all = { ...validateStep(1), ...validateStep(2) };
    if (Object.keys(all).length > 0) {
      setErrors(all);
      setTouched({
        date: true,
        time: true,
        name: true,
        phone: true,
        age: true,
        email: true,
      });
      // Jump back to the step with the first error
      if (all.date || all.time) setStep(1);
      else setStep(2);
      return;
    }

    setIsOpen(false);

    const formattedDate = date ? format(date, "yyyy-MM-dd") : "";
    const category =
      service === "hair"
        ? "hair_care"
        : service === "weight"
          ? "weight_management"
          : "skin_care";

    const params = new URLSearchParams({
      date: formattedDate,
      time,
      mode,
      category,
      name: name.trim(),
      phone: normalizePhone(phone),
      age,
      email: email.trim(),
      notes,
    });
    if (treatment) {
      params.set("treatment_id", String(treatment.id));
      params.set("treatment_name", treatment.name);
      params.set("treatment_price", String(treatment.price));
    }
    router.push(`/book-consultation/pay/71?${params.toString()}`);
  };

  /* ---- Time slots (memoised) ---- */
  const timeSlots = useMemo(() => {
    const slots: string[] = [];
    for (let hour = 9; hour <= 18; hour++) {
      for (const min of ["00", "30"]) {
        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        slots.push(`${String(displayHour).padStart(2, "0")}:${min} ${period}`);
      }
    }
    return slots;
  }, []);

  /* ---- Reusable error line ---- */
  const FieldError = ({ msg }: { msg?: string }) =>
    msg ? (
      <p className="flex items-center gap-1 text-xs font-medium text-red-600">
        <AlertCircle className="size-3" />
        {msg}
      </p>
    ) : null;

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold h-12 rounded-xl"
      >
        <CalendarIcon className="mr-2 size-5" />
        Book Online Appointment
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-[#faf7f2]">
          <div className="bg-white px-6 py-4 border-b">
            <DialogTitle className="text-xl font-bold text-gray-900">
              Book Online Appointment
            </DialogTitle>
            {treatment && (
              <p className="mt-1 text-xs text-muted-foreground">
                Treatment:{" "}
                <span className="font-semibold text-foreground">
                  {treatment.name}
                </span>
                {treatment.price > 0 && (
                  <> (+₹{treatment.price.toLocaleString("en-IN")})</>
                )}
              </p>
            )}
          </div>

          {/* Stepper */}
          <div className="flex items-center justify-center gap-2 px-6 pt-6 pb-2">
            {[
              { id: 1, label: "Date & Time" },
              { id: 2, label: "Your Details" },
              { id: 3, label: "Confirm" },
            ].map((s, idx) => (
              <div key={s.id} className="flex items-center">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-xs font-bold",
                      step === s.id
                        ? "bg-blue-600 text-white"
                        : step > s.id
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-500",
                    )}
                  >
                    {step > s.id ? <Check className="size-3" /> : s.id}
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      step === s.id ? "text-blue-600" : "text-gray-500",
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < 2 && (
                  <ChevronRight className="mx-2 size-4 text-gray-300" />
                )}
              </div>
            ))}
          </div>

          <div className="p-6 min-h-[300px]">
            {/* ============ STEP 1 ============ */}
            {step === 1 && (
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="booking-date">Preferred Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="booking-date"
                        variant="outline"
                        aria-invalid={!!(touched.date && errors.date)}
                        className={cn(
                          "w-full justify-start text-left font-normal bg-white h-11",
                          !date && "text-muted-foreground",
                          touched.date && errors.date && "border-red-500",
                        )}
                      >
                        <CalendarIconLucide className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(d) => {
                          setDate(d);
                          markTouched("date");
                          if (d) setErrors((e) => ({ ...e, date: undefined }));
                        }}
                        disabled={(d) =>
                          d < new Date(new Date().setHours(0, 0, 0, 0))
                        }
                      />
                    </PopoverContent>
                  </Popover>
                  {touched.date && <FieldError msg={errors.date} />}
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="booking-time">Preferred Time</Label>
                  <Select
                    value={time}
                    onValueChange={(v) => {
                      setTime(v);
                      markTouched("time");
                      setErrors((e) => ({ ...e, time: undefined }));
                    }}
                  >
                    <SelectTrigger
                      id="booking-time"
                      aria-invalid={!!(touched.time && errors.time)}
                      className={cn(
                        "w-full bg-white h-11",
                        touched.time && errors.time && "border-red-500",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 text-gray-400" />
                        <SelectValue placeholder="Select time slot" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {timeSlots.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {touched.time && <FieldError msg={errors.time} />}
                </div>

                <div className="space-y-2 flex flex-col sm:col-span-2">
                  <Label htmlFor="booking-mode">Consultation Mode</Label>
                  <Select value={mode} onValueChange={setMode}>
                    <SelectTrigger
                      id="booking-mode"
                      className="w-full bg-white h-11"
                    >
                      <SelectValue placeholder="Select mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">
                        Online (Video Consultation)
                      </SelectItem>
                      <SelectItem value="offline">In-Clinic Visit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* ============ STEP 2 ============ */}
            {step === 2 && (
              <div className="space-y-4">
                {user && (
                  <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
                    <UserIcon className="size-4" />
                    <span>
                      Details pre-filled from your account. You can edit them if
                      needed.
                    </span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="booking-name">Patient Full Name</Label>
                    <Input
                      id="booking-name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        liveValidate("name", e.target.value);
                      }}
                      onBlur={() => markTouched("name")}
                      aria-invalid={!!(touched.name && errors.name)}
                      placeholder="Atul Pasare"
                      className={cn(
                        "bg-white",
                        touched.name && errors.name && "border-red-500",
                      )}
                    />
                    {touched.name && <FieldError msg={errors.name} />}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="booking-age">Age</Label>
                    <Input
                      id="booking-age"
                      type="text"
                      inputMode="numeric"
                      value={age}
                      onChange={(e) => {
                        const digits = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 3);
                        setAge(digits);
                        liveValidate("age", digits);
                      }}
                      onBlur={() => markTouched("age")}
                      aria-invalid={!!(touched.age && errors.age)}
                      placeholder="22"
                      className={cn(
                        "bg-white",
                        touched.age && errors.age && "border-red-500",
                      )}
                    />
                    {touched.age && <FieldError msg={errors.age} />}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="booking-phone">Mobile Number</Label>
                    <Input
                      id="booking-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => {
                        const digits = normalizePhone(e.target.value);
                        setPhone(digits);
                        liveValidate("phone", digits);
                      }}
                      onBlur={() => markTouched("phone")}
                      aria-invalid={!!(touched.phone && errors.phone)}
                      placeholder="9876543210"
                      className={cn(
                        "bg-white",
                        touched.phone && errors.phone && "border-red-500",
                      )}
                    />
                    {touched.phone && <FieldError msg={errors.phone} />}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="booking-email">Email (optional)</Label>
                    <Input
                      id="booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        liveValidate("email", e.target.value);
                      }}
                      onBlur={() => markTouched("email")}
                      aria-invalid={!!(touched.email && errors.email)}
                      placeholder="atul@example.com"
                      className={cn(
                        "bg-white",
                        touched.email && errors.email && "border-red-500",
                      )}
                    />
                    {touched.email && <FieldError msg={errors.email} />}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="booking-service">Service</Label>
                  <Select
                    value={service}
                    onValueChange={(v) => setService(v as Service)}
                  >
                    <SelectTrigger id="booking-service" className="bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="skin">Skin Consultation</SelectItem>
                      <SelectItem value="hair">Hair Consultation</SelectItem>
                      <SelectItem value="weight">Weight Management</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="booking-notes">
                    Treatment History / Health Issues (optional)
                  </Label>
                  <Textarea
                    id="booking-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-white resize-none"
                    rows={2}
                  />
                </div>
              </div>
            )}

            {/* ============ STEP 3 ============ */}
            {step === 3 && (
              <div className="rounded-xl border bg-white p-5 space-y-4">
                <h3 className="font-bold text-lg text-gray-900 border-b pb-2">
                  Confirm Booking
                </h3>
                <div className="grid grid-cols-2 gap-y-3 text-sm">
                  <div className="text-muted-foreground">Mode:</div>
                  <div className="font-medium text-right">
                    {mode === "online" ? "Online" : "In-Clinic"}
                  </div>

                  <div className="text-muted-foreground">Service:</div>
                  <div className="font-medium text-right capitalize">
                    {service} Consultation
                  </div>

                  <div className="text-muted-foreground">Date:</div>
                  <div className="font-medium text-right">
                    {date ? format(date, "PPP") : "—"}
                  </div>

                  <div className="text-muted-foreground">Time:</div>
                  <div className="font-medium text-right">{time || "—"}</div>

                  <div className="text-muted-foreground">Name:</div>
                  <div className="font-medium text-right">{name || "—"}</div>

                  <div className="text-muted-foreground">Phone:</div>
                  <div className="font-medium text-right">
                    {normalizePhone(phone) || "—"}
                  </div>

                  <div className="border-t pt-3 text-muted-foreground">
                    Consultation Fee:
                  </div>
                  <div className="border-t pt-3 text-right font-medium">
                    ₹{CONSULTATION_FEE_INR.toLocaleString("en-IN")}
                  </div>

                  {treatment && (
                    <>
                      <div className="text-muted-foreground">
                        Treatment:
                        <span className="ml-1 text-foreground">
                          {treatment.name}
                        </span>
                      </div>
                      <div className="text-right font-medium">
                        ₹{treatment.price.toLocaleString("en-IN")}
                      </div>
                    </>
                  )}

                  <div className="border-t pt-3 text-muted-foreground font-semibold">
                    Total to pay:
                  </div>
                  <div className="border-t pt-3 font-bold text-orange-500 text-right text-base">
                    ₹
                    {(
                      CONSULTATION_FEE_INR + (treatment?.price ?? 0)
                    ).toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white px-6 py-4 border-t flex justify-between">
            {step > 1 ? (
              <Button
                variant="outline"
                onClick={handleBack}
                className="bg-gray-800 text-white hover:bg-gray-700"
              >
                Back
              </Button>
            ) : (
              <Button variant="ghost" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
            )}

            {step < 3 ? (
              <Button
                onClick={handleNext}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleConfirm}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                Confirm Booking
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
