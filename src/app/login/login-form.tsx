"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Loader2Icon, ShieldCheckIcon } from "lucide-react";
import { sendOtpAction, verifyOtpAction } from "@/app/actions/auth";
import type { AuthFormState } from "@/app/actions/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const INITIAL: AuthFormState = { step: "mobile", mobile: "" };

export function LoginForm({
  initialMobile,
  next,
}: {
  initialMobile?: string;
  next?: string;
}) {
  const [otpRequest, submitOtpRequest, requestPending] = useActionState(
    sendOtpAction,
    { ...INITIAL, mobile: initialMobile ?? "" },
  );
  const [otpVerify, submitOtpVerify, verifyPending] = useActionState(
    verifyOtpAction,
    INITIAL,
  );
  const [changedNumber, setChangedNumber] = useState(false);

  const step: "mobile" | "otp" =
    changedNumber || otpRequest.step !== "otp" ? "mobile" : "otp";
  const pending = requestPending || verifyPending;
  const error = step === "otp" ? otpVerify.error : otpRequest.error;
  const mobile = otpRequest.mobile;

  if (step === "otp") {
    return (
      <form action={submitOtpVerify} className="grid gap-4">
        <input type="hidden" name="mobile" value={mobile} />
        {next && <input type="hidden" name="next" value={next} />}

        <div className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
          <p>
            We sent a code to{" "}
            <span className="font-bold text-foreground">{mobile}</span>.
          </p>
          {otpRequest.debugOtp && (
            <p className="mt-1 text-xs text-primary">
              Dev mode — your OTP is {otpRequest.debugOtp}
            </p>
          )}
        </div>

        <Input
          name="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="Enter OTP"
          maxLength={8}
          required
          className="rounded-xl"
        />

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button
          type="submit"
          disabled={pending}
          className="rounded-full bg-olive hover:bg-olive/90"
        >
          {pending && <Loader2Icon className="size-4 animate-spin" />}
          {pending ? "Verifying…" : "Verify & Continue"}
        </Button>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => setChangedNumber(true)}
            className="underline hover:text-foreground"
          >
            Change number
          </button>
          <span className="inline-flex items-center gap-1">
            <ShieldCheckIcon className="size-3.5" /> OTP secured login
          </span>
        </div>
      </form>
    );
  }

  return (
    <form action={submitOtpRequest} className="grid gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      <Input
        name="mobile"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="10-digit mobile number"
        defaultValue={initialMobile ?? ""}
        maxLength={10}
        required
        className="rounded-xl"
      />

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        type="submit"
        disabled={pending}
        className="rounded-full bg-olive hover:bg-olive/90"
      >
        {pending && <Loader2Icon className="size-4 animate-spin" />}
        {pending ? "Sending OTP…" : "Send OTP"}
      </Button>

      <p className="text-xs text-muted-foreground">
        By continuing you agree to be contacted about your appointment.{" "}
        <Link href="/contact" className="underline hover:text-foreground">
          Contact us
        </Link>
      </p>
    </form>
  );
}
