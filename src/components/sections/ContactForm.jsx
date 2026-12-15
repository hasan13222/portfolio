"use client";
import { useEffect, useId, useRef, useState } from "react";
import { FiCheck } from "react-icons/fi";
import { API_BASE } from "@/lib/api";
import { accentPill, raisedPill } from "@/lib/ui";

const SEND_EMAIL_URL = `${API_BASE}/contact`;
const TIMEOUT_MS = 15000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldClass =
  "mt-2 block w-full rounded-well bg-well px-4 py-3 font-normal text-ink shadow-field placeholder:text-hint";

// Checks the fields and returns a message per invalid field (empty object when all is well).
export function validate({ name, email, message }) {
  const errors = {};
  if (!name?.trim()) errors.name = "Please enter your name.";
  if (!email?.trim()) errors.email = "Please enter your email address, so I can reply.";
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = "That email address looks incomplete, for example name@example.com.";
  if (!message?.trim()) errors.message = "Please write a short message.";
  return errors;
}

function Field({ id, name, label, error, multiline = false, ...props }) {
  const Control = multiline ? "textarea" : "input";
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <Control
        id={id}
        name={name}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={fieldClass}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm({ email }) {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errors, setErrors] = useState({});
  const thanksRef = useRef(null);

  // The form unmounts on success; put focus on the confirmation so keyboard users keep their place.
  useEffect(() => {
    if (status === "sent") thanksRef.current?.focus();
  }, [status]);
  const id = useId();

  // Re-checks one field: as the visitor types into a field that shows an error (so it clears the
  // moment it is fixed), and when they leave a field they filled in (so a malformed email is
  // caught before Send). Empty fields are only flagged on submit.
  const recheck = (e) => {
    const field = e.target.name;
    const value = e.target.value.trim();
    if (e.type === "change" ? !errors[field] : !value) return;
    const message = validate(Object.fromEntries(new FormData(e.target.form)))[field];
    setErrors((current) => ({ ...current, [field]: message }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    // FormData rather than form.name/form.email: `form.name` is the form's own name attribute,
    // and only resolves to the input because browsers let named controls override it.
    const { name, email: from, message, website = "" } = Object.fromEntries(new FormData(form));
    const body = { name, email: from, message, website };

    const found = validate(body);
    setErrors(found);
    const firstInvalid = ["name", "email", "message"].find((field) => found[field]);
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid)?.focus();
      return;
    }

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

  if (status === "sent") {
    return (
      // The confirmation presses into the clay where the form was.
      <div
        role="status"
        className="flex animate-mould flex-col items-start gap-4 rounded-tile p-6 shadow-inset motion-reduce:animate-fade sm:p-8"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white">
          <FiCheck aria-hidden="true" size={20} />
        </span>
        <p ref={thanksRef} tabIndex={-1} className="font-display text-2xl font-bold">
          Thanks! Your message was sent.
        </p>
        <p className="text-muted">I&apos;ll read it and reply to the email address you gave.</p>
        <button type="button" onClick={() => setStatus("idle")} className={`${raisedPill} min-h-11 px-5 text-sm`}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <p className="text-sm text-muted">All fields are required.</p>
      {/* Honeypot: off screen and out of the tab order and the accessibility tree, so only bots fill it.
          The server drops any message that has it filled. Off screen rather than display:none,
          which some bots skip. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id={`${id}-name`}
          name="name"
          label="Name"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          error={errors.name}
          onChange={recheck}
          onBlur={recheck}
        />
        <Field
          id={`${id}-email`}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          error={errors.email}
          onChange={recheck}
          onBlur={recheck}
        />
      </div>
      <Field
        id={`${id}-message`}
        name="message"
        label="Message"
        multiline
        rows={6}
        placeholder="What are you building, and when do you need it?"
        error={errors.message}
        onChange={recheck}
        onBlur={recheck}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          // While sending, the button stays pressed in: the click registered and is in progress.
          className={`${accentPill} min-h-12 px-7 text-sm disabled:cursor-not-allowed disabled:bg-accent-hover disabled:opacity-80 disabled:shadow-pressed-accent`}
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        {/* An alert, not a status: a failed send needs to interrupt, since focus stays on Send. */}
        <p role="alert" className="text-sm">
          {status === "error" && (
            <span className="text-danger">
              Couldn&apos;t send your message. Your text is still here, so try again
              {email ? (
                <>
                  {" "}or email me at{" "}
                  <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-2">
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
