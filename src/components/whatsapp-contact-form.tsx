"use client";

import { useState } from "react";
import { MessageCircleIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm({ settings }: { settings: SiteSettings }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const waNumber = settings.contact.whatsapp_number || "919422880029";
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Hi! My name is ${name || "..."}.\n${message}`.trim(),
  )}`;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="contact-name">Your Name</Label>
        <Input
          id="contact-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Priya Sharma"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="contact-message">Your Message</Label>
        <Textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help you?"
          rows={5}
          required
        />
      </div>
      <Button
        asChild
        size="lg"
        className="w-fit rounded-full bg-olive text-white hover:bg-olive/90"
      >
        <a href={waUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircleIcon />
          Send on WhatsApp
        </a>
      </Button>
      <p className="text-xs text-muted-foreground">
        Opens WhatsApp with your message so we can reply quickly.
      </p>
    </form>
  );
}