"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2Icon } from "lucide-react";
import { submitContact } from "@/app/actions/contact";
import type { FormState } from "@/app/actions/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const INITIAL: FormState = { ok: false, message: "" };

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, INITIAL);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) {
      toast.success(state.message);
      formRef.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <Card className="rounded-2xl border">
      <CardContent className="p-6">
        <h3 className="text-xl font-extrabold text-foreground">
          Send Us A Message
        </h3>

        <form ref={formRef} action={action} className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            name="name"
            placeholder="Full Name"
            required
            className="rounded-xl sm:col-span-1"
          />
          <Input
            name="email"
            type="email"
            placeholder="Your Email"
            required
            className="rounded-xl sm:col-span-1"
          />
          <Input
            name="phone"
            type="tel"
            placeholder="Phone Number"
            className="rounded-xl sm:col-span-2"
          />
          <Textarea
            name="message"
            placeholder="Your Message"
            rows={6}
            required
            className="rounded-xl sm:col-span-2"
          />

          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={pending}
              className="rounded-full bg-olive hover:bg-olive/90"
            >
              {pending && <Loader2Icon className="size-4 animate-spin" />}
              {pending ? "Sending…" : "Send Message"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
