"use client";

import { useState } from "react";
import { useSubmitContactFormMutation } from "@/src/redux/features/contact/contactApi";

export default function ContactForm() {
  const [send, { isLoading, isSuccess, reset }] = useSubmitContactFormMutation();
  const [error, setError] = useState("");

  if (isSuccess) {
    return (
      <div role="status" className="panel rise flex flex-col items-start gap-4 self-start bg-white p-6 sm:p-10">
        <h2 className="headline">Message sent</h2>
        <p className="lead text-mute">We reply by email during opening hours.</p>
        <button type="button" onClick={reset} className="site-button site-button-sm bg-pale">
          Write another message
        </button>
      </div>
    );
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      await send(Object.fromEntries(new FormData(event.currentTarget))).unwrap();
    } catch (failure) {
      const { data } = failure as { data?: { message?: string } };
      setError(data?.message ?? "The message was not sent. Check your connection and try again.");
    }
  };

  return (
    <form onSubmit={submit} className="panel flex flex-col gap-5 bg-white p-6 sm:p-10">
      <h2 className="subhead">Send us a message</h2>
      <label className="field-label">
        Your name
        <input name="name" required autoComplete="name" className="field" />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field-label">
          Email
          <input name="email" type="email" required autoComplete="email" className="field" />
        </label>
        <label className="field-label">
          Phone
          <input name="phone" type="tel" required autoComplete="tel" className="field" />
        </label>
      </div>
      <label className="field-label">
        What is it about?
        <input name="subject" required className="field" />
      </label>
      <label className="field-label">
        Message
        <textarea name="message" required rows={5} className="field resize-y" />
      </label>
      {error && <p role="alert" className="rounded-lg bg-rose px-4 py-3 text-wine">{error}</p>}
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Sending" : "Send message"}
      </button>
    </form>
  );
}
