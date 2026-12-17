"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BsChatDotsFill, BsSend, BsX } from "react-icons/bs";
import { useSiteData } from "@/lib/site-data";
import {
  QUICK_REPLIES,
  buildFaqs,
  findAnswer,
  type ChatLink,
} from "@/lib/chatbot";

type Message = {
  role: "user" | "bot";
  text: string;
  links?: ChatLink[];
};

const GREETING =
  "Sai Ram! I am the Samithi assistant. Ask me about class timings, events, seva activities, or how to join. I am automated and may be incomplete, so please confirm important details with the Samithi.";

export default function Chatbot() {
  const data = useSiteData();
  const faqs = useMemo(() => buildFaqs(data), [data]);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: GREETING },
  ]);
  const [chips, setChips] = useState<string[]>(QUICK_REPLIES.slice(0, 4));
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
  }, [open ]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const answer = findAnswer(text, faqs);
    setMessages((prev) => [
      ...prev,
      { role: "user", text },
      { role: "bot", text: answer.text, links: answer.links },
    ]);
    setChips(answer.followUps);
    setInput("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        className="fixed right-4 bottom-36 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-primary text-xl text-white shadow-xl shadow-primary/40 ring-4 ring-[#C9A227]/25 transition hover:scale-105 hover:bg-primary-dark sm:right-6 sm:bottom-24"
      >
        {open ? <BsX /> : <BsChatDotsFill />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Samithi assistant chat"
          className="fixed right-4 bottom-[13.5rem] left-4 z-50 flex h-[min(60vh,540px)] flex-col overflow-hidden rounded-[1.25rem] border border-[#6B1F2A]/15 bg-[#FFF9F0] shadow-2xl shadow-amber-950/25 dark:border-[#3a2c20] dark:bg-[#211a14] sm:right-6 sm:bottom-[10.5rem] sm:left-auto sm:w-[380px] lg:bottom-6"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-[#551821] via-[#6B1F2A] to-[#8a3a24] px-4 py-3.5 text-white">
            <div>
              <p className="font-display text-base font-bold">Samithi Assistant</p>
              <p className="text-xs opacity-90">Automated • Love All, Serve All</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="cursor-pointer rounded-full p-1 transition-colors hover:bg-white/15"
            >
              <BsX className="text-lg" />
            </button>
          </div>

          <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "rounded-br-md bg-primary text-white shadow-md shadow-primary/25"
                      : "rounded-bl-md bg-[#FFF1DC] text-[#2B2118] shadow-sm dark:bg-[#2a211a] dark:text-[#f0e8dc]"
                  }`}
                >
                  <p>{m.text}</p>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.links.map((l) => (
                        <a
                          key={l.href + l.label}
                          href={l.href}
                          className="cursor-pointer rounded-full bg-white/25 px-2 py-1 text-xs font-medium underline underline-offset-2 hover:bg-white/40 dark:bg-black/25 dark:hover:bg-black/40"
                        >
                          {l.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {chips.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-t border-[#6B1F2A]/10 px-3 py-2 dark:border-[#3a2c20]">
              {chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => send(c)}
                  className="shrink-0 cursor-pointer rounded-full border border-primary/40 px-3.5 py-1.5 text-xs font-semibold text-primary-dark transition hover:bg-primary hover:text-white dark:border-[#e0c46a]/40 dark:text-[#e0c46a] dark:hover:bg-primary dark:hover:text-white"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-[#6B1F2A]/10 px-3 py-2 dark:border-[#3a2c20]"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about timings, events…"
              aria-label="Type your question"
              className="min-w-0 flex-1 rounded-full border border-[#6B1F2A]/15 bg-white px-3.5 py-2 text-sm text-[#2B2118] outline-none placeholder:text-[#9a917f] focus:border-primary focus:ring-2 focus:ring-primary/25 dark:border-[#3a2c20] dark:bg-[#17120e] dark:text-[#f0e8dc]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-md shadow-primary/30 transition hover:bg-primary-dark"
            >
              <BsSend className="text-sm" />
            </button>
          </form>
          <p className="px-3 pb-1.5 text-center text-[10px] leading-snug text-slate-500 dark:text-slate-400">
            Automated replies, generated from this site&apos;s content. Nothing you type is sent to us — this chat stays in your browser.
          </p>
        </div>
      )}
    </>
  );
}
