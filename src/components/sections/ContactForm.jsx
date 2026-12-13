"use client";
import { useState } from "react";

const SEND_EMAIL_URL = "https://portfolio-server-indol-omega.vercel.app/send-email";
const TIMEOUT_MS = 15000;

const fieldClass =
  "mt-1 w-full rounded-lg border border-zinc-300 bg-transparent px-4 py-2.5 font-normal outline-none transition placeholder:text-zinc-500 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 dark:border-zinc-700 dark:placeholder:text-zinc-400";

export default function ContactForm({ email }) {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    // FormData rather than form.name/form.email: `form.name` is the form's own name attribute,
    // and only resolves to the input because browsers let named controls override it.
    const { name, email, message } = Object.fromEntries(new FormData(form));
    const body = { name, email, message };
    setStatus("sending");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(SEND_EMAIL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!data?.success) throw new Error("Send failed");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Name
          <input required name="name" type="text" autoComplete="name" className={fieldClass} />
        </label>
        <label className="block text-sm font-medium">
          Email
          <input required name="email" type="email" autoComplete="email" className={fieldClass} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Message
        <textarea
          required
          name="message"
          rows={6}
          placeholder="What are you building, and when do you need it?"
          className={fieldClass}
        />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-accent-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-accent-700 active:bg-accent-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p role="status" className="text-sm">
          {status === "sent" && <span className="text-emerald-600 dark:text-emerald-400">Thanks! Your message was sent.</span>}
          {status === "error" && (
            <span className="text-red-600 dark:text-red-400">
              Couldn&apos;t send your message. Your text is still here, so try again
              {email ? (
                <>
                  {" "}or email me at{" "}
                  <a href={`mailto:${email}`} className="font-medium underline underline-offset-2">
                    {email}
                  </a>
                </>
              ) : null}
              .
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
