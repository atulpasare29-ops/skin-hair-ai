// components/booking-flow.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  CalendarIcon,
  Clock,
  ChevronRight,
  Check,
  Calendar as CalendarIconLucide,
  User as UserIcon,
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
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3;

type Service = "skin" | "hair" | "weight";

/** Mirrors the backend default (CONSULTATION_FEE_INR); the pay step shows
 *  the authoritative split returned by the API. */
const CONSULTATION_FEE_INR = 500;

// Matches the backend user from `@/lib/auth` (GET /user)
type AuthUser = {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  age?: number | string | null;
} | null;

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

  // Form State - Pre-filled with user data if available
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState("");
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [age, setAge] = useState(user?.age?.toString() || "");
  const [service, setService] = useState<Service>(initialService);
  const [mode, setMode] = useState("online");
  const [notes, setNotes] = useState("");

  // Handlers
  const handleNext = () => {
    if (step === 1 && (!date || !time)) return;
    // Validation: only require name/phone/age if not already provided by user
    if (step === 2 && (!name || !phone || !age)) return;
    setStep((prev) => (prev + 1) as Step);
  };

  const handleBack = () => setStep((prev) => (prev - 1) as Step);

  const handleConfirm = () => {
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
      name,
      phone,
      age,
      email,
      notes,
    });
    if (treatment) {
      params.set("treatment_id", String(treatment.id));
      params.set("treatment_name", treatment.name);
      params.set("treatment_price", String(treatment.price));
    }
    router.push(`/book-consultation/pay/71?${params.toString()}`);
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 18; hour++) {
      for (const min of ["00", "30"]) {
        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        slots.push(
          `${displayHour.toString().padStart(2, "0")}:${min} ${period}`,
        );
      }
    }
    return slots;
  };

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
            {/* STEP 1: Date & Time */}
            {step === 1 && (
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2 flex flex-col">
                  <Label>Preferred Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal bg-white h-11",
                          !date && "text-muted-foreground",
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
                        onSelect={setDate}
                        disabled={(d) =>
                          d < new Date(new Date().setHours(0, 0, 0, 0))
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label>Preferred Time</Label>
                  <Select value={time} onValueChange={setTime}>
                    <SelectTrigger className="w-full bg-white h-11">
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 text-gray-400" />
                        <SelectValue placeholder="Select time slot" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {generateTimeSlots().map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 flex flex-col sm:col-span-2">
                  <Label>Consultation Mode</Label>
                  <Select value={mode} onValueChange={setMode}>
                    <SelectTrigger className="w-full bg-white h-11">
                      <SelectValue placeholder="Select mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">
                        Online (Video Consultation)
                      </SelectItem>
                      <SelectItem value="offline">
                        In-Clinic Visit
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* STEP 2: Details (Pre-filled) */}
            {step === 2 && (
              <div className="space-y-4">
                {/* Show a subtle indicator if data was pre-filled */}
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
                    <Label>Patient Full Name</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Atul pasare"
                      className="bg-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Age</Label>
                    <Input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="22"
                      className="bg-white"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Mobile Number</Label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="77777777"
                      className="bg-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email (optional)</Label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="atul@example.com"
                      className="bg-white"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Service</Label>
                  <Select
                    value={service}
                    onValueChange={(v) => setService(v as Service)}
                  >
                    <SelectTrigger className="bg-white">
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
                  <Label>Treatment History / Health Issues (optional)</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-white resize-none"
                    rows={2}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Confirm */}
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
                  <div className="font-medium text-right">{phone || "—"}</div>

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
