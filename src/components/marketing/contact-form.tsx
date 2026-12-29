"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_EMAIL } from "@/content/site";

const topics = [
  "Using UniFy as a student",
  "Listing a university",
  "A mistake in a listing",
  "Something isn't working",
  "Press or partnership",
];

/** There is no mail server yet, so the message is handed to the visitor's own email app. */
export function ContactForm() {
  const [opened, setOpened] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = `${form.get("topic")}`;
    const body = `${form.get("message")}\n\n${form.get("name")}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 rounded-3xl border bg-card p-6 sm:p-10"
    >
      <div className="grid gap-2">
        <Label htmlFor="name">Your name</Label>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          required
          className="h-11"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="topic">What is it about?</Label>
        <select
          id="topic"
          name="topic"
          className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25"
        >
          {topics.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          name="message"
          required
          maxLength={1500}
          className="min-h-40"
        />
      </div>
      <Button type="submit" size="lg" className="w-full sm:w-fit">
        Continue in your email app
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {opened
          ? `Your message is ready to send in your email app. If nothing opened, write to ${CONTACT_EMAIL}.`
          : "This opens a draft with your message filled in. Nothing is sent until you press send there."}
      </p>
    </form>
  );
}
