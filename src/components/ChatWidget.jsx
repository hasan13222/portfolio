"use client";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { FiRotateCcw, FiSend, FiX } from "react-icons/fi";
import ChatOrb from "@/components/ChatOrb";
import Tooltip from "@/components/Tooltip";
import { API_BASE } from "@/lib/api";
import { accentPill, card, raisedCircle, raisedPill } from "@/lib/ui";

export const CHAT_URL = `${API_BASE}/chat`;
const TIMEOUT_MS = 30000;
// The server accepts at most 20 messages of 1000 characters; send the most recent ones.
const MAX_HISTORY = 20;
export const MAX_CHARS = 1000;

export const STARTERS = ["What projects has Jamil built?", "What's his tech stack?", "Is he open to freelance work?"];

const GREETING = "Hi! Ask me anything about Jamil's projects, skills or experience.";
const BUSY = "Too many questions for now. Please try again later, or use the contact form below.";
const FAILED = "Sorry, I couldn't answer just now. Please try again, or use the contact form below.";

// What the typing indicator says while a reply is on its way. Replies can take up to ~25 s on the
// free model tier, so the line moves on after a few seconds instead of sitting still.
export const THINKING_STEPS = [
  { after: 0, text: "Thinking" },
  { after: 4000, text: "Looking through Jamil's work" },
  { after: 12000, text: "Still on it, almost there" },
];

// Three clay dots that rise out of the bubble in a wave, beside a line that moves on over time.
export function TypingIndicator() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = THINKING_STEPS.slice(1).map((s, i) => setTimeout(() => setStep(i + 1), s.after));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <p role="status" className="flex max-w-[85%] items-center gap-3 rounded-tile px-4 py-3 text-muted shadow-inset">
      <span className="chat-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span key={step} className="chat-thinking-text">
        {THINKING_STEPS[step].text}…
      </span>
    </p>
  );
}

const URL_PATTERN = /(https?:\/\/[^\s<>()]+[^\s<>().,!?;:'"])/g;

// Replies are plain text: URLs become links, everything else stays text (no HTML is injected).
export function Linkified({ text }) {
  return text.split(URL_PATTERN).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-accent-ink underline underline-offset-2">
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // { role: "user" | "assistant", content }
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const toggleRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const wasOpen = useRef(false);
  // The request in flight, so clearing can cancel it and its reply can't land in the new session.
  const requestRef = useRef(null);
  const panelId = useId();

  // Focus moves into the panel when it opens and back to the bubble when it closes.
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) toggleRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // Escape closes the panel wherever focus is (Send disables itself while waiting, which drops focus).
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, loading, error]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user", content: content.slice(0, MAX_CHARS) }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);

    const controller = new AbortController();
    requestRef.current = controller;
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-MAX_HISTORY) }),
        signal: controller.signal,
      });
      if (res.status === 429) throw new Error(BUSY);
      const json = await res.json();
      const reply = json?.data?.reply;
      if (!res.ok || typeof reply !== "string") throw new Error(FAILED);
      if (requestRef.current !== controller) return;
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
    } catch (err) {
      if (requestRef.current !== controller) return;
      setError(err.message === BUSY ? BUSY : FAILED);
    } finally {
      clearTimeout(timer);
      // Skip this if the chat was cleared while waiting: that request no longer matters.
      if (requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
        // Ready for the next question.
        inputRef.current?.focus();
      }
    }
  };

  // Start over: forget the conversation and cancel any question still waiting for a reply.
  const clear = () => {
    const pending = requestRef.current;
    requestRef.current = null;
    pending?.abort();
    setMessages([]);
    setInput("");
    setError("");
    setLoading(false);
    inputRef.current?.focus();
  };
  const canClear = messages.length > 0 || loading || Boolean(error);

  const onSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-4 sm:bottom-6 sm:right-6">
      {open && (
        <section
          id={panelId}
          role="dialog"
          aria-label="Ask about Jamil"
          className={`${card} flex max-h-[min(34rem,calc(100dvh-7rem))] w-[calc(100vw-2.5rem)] max-w-sm animate-fade flex-col overflow-hidden`}
        >
          <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
            <div>
              <h2 className="text-lg">Ask about Jamil</h2>
              <p className="text-xs text-muted">Answers come from this portfolio&apos;s data.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {canClear && (
                <button type="button" onClick={clear} aria-label="Clear chat" title="Clear chat" className={`${raisedCircle} h-10 w-10`}>
                  <FiRotateCcw aria-hidden="true" size={16} />
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className={`${raisedCircle} h-10 w-10`}>
                <FiX aria-hidden="true" size={18} />
              </button>
            </div>
          </header>

          <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-5 py-3 text-sm">
            <p className="max-w-[85%] rounded-tile px-4 py-3 shadow-inset">{GREETING}</p>
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {STARTERS.map((starter) => (
                  <button key={starter} type="button" onClick={() => send(starter)} className={`${raisedPill} min-h-9 px-3 text-xs`}>
                    {starter}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <p key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-tile bg-accent px-4 py-3 text-white">
                  {m.content}
                </p>
              ) : (
                <p key={i} className="max-w-[85%] whitespace-pre-wrap break-words rounded-tile px-4 py-3 shadow-inset">
                  <Linkified text={m.content} />
                </p>
              ),
            )}
            {loading && <TypingIndicator />}
            {error && (
              <p role="alert" className="text-danger">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 px-5 pb-5 pt-3">
            <label htmlFor={`${panelId}-input`} className="sr-only">
              Your question
            </label>
            <input
              id={`${panelId}-input`}
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_CHARS}
              autoComplete="off"
              placeholder="Ask a question…"
              className="min-h-11 min-w-0 flex-1 rounded-well bg-well px-4 text-sm text-ink shadow-field placeholder:text-hint"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className={`${accentPill} h-11 w-11 shrink-0 disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <FiSend aria-hidden="true" size={18} />
            </button>
          </form>
        </section>
      )}

      <div className="group relative flex">
        <ChatOrb
          ref={toggleRef}
          open={open}
          busy={loading}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={open ? "Close chat" : "Ask about Jamil"}
        />
        {!open && <Tooltip label="Ask about Jamil" before />}
      </div>
    </div>
  );
}
