"use client";

import { useEffect, useRef, useState } from "react";
import {
  greetingMessages,
  handleUserMessage,
  initialState,
  uid,
  type ChatMessage,
  type ChatState,
} from "../lib/chat";
import { CONTACT, SERVICES } from "../lib/services";
import { saveEnquiry } from "../lib/store";
import { memoryGreeting, saveQuotes, loadQuotes } from "../lib/features";
import ServiceCard from "./ServiceCard";

function serviceById(id: string) {
  return SERVICES.find((s) => s.id === id);
}

interface Props {
  compact?: boolean;
}

export default function ChatSim({ compact = false }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => greetingMessages());
  const [state, setState] = useState<ChatState>(() => initialState());
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  const appendStaggered = (replies: ChatMessage[]) => {
    replies.forEach((r, i) => {
      const t = window.setTimeout(() => {
        setMessages((m) => [...m, r]);
        if (i === 0) setTyping(false);
      }, 350 + i * 650);
      timersRef.current.push(t);
    });
    if (replies.length === 0) setTyping(false);
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setInput("");
    const userMsg: ChatMessage = { id: uid(), from: "user", text };
    setMessages((m) => [...m, userMsg]);
    setTyping(true);
    const prevStage = state.stage;
    const result = handleUserMessage(state, text);
    setState(result.state);
    if (result.enquiry) saveEnquiry(result.enquiry);
    // Quote Builder: a written quote built in this turn is saved with
    // the owner's quotes — it starts awaiting his approval.
    if (result.quote) {
      saveQuotes([...loadQuotes(), result.quote]);
    }
    // Customer Memory: the visitor just gave their name and number. If
    // they have an earlier enquiry, Sarah greets them with their own
    // history — last service, area, day, time and reference, all real.
    let replies = result.replies;
    if (
      prevStage === "phone" &&
      result.state.name &&
      result.state.phone
    ) {
      const greeting = memoryGreeting(result.state.name, result.state.phone);
      if (greeting) {
        replies = [
          { id: uid(), from: "sarah", text: greeting },
          ...result.replies,
        ];
      }
    }
    const t = window.setTimeout(() => appendStaggered(replies), 900);
    timersRef.current.push(t);
  };

  const reset = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setTyping(false);
    setState(initialState());
    setMessages(greetingMessages());
    setInput("");
  };

  const lastWithChips = [...messages].reverse().find((m) => m.from === "sarah" && m.chips);
  const showChips =
    !typing && messages.length > 0 && messages[messages.length - 1].from === "sarah" && lastWithChips;

  return (
    <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-3xl border border-line bg-white shadow-xl ring-1 ring-black/5">
      {/* Header — Crown Roofing Co chat widget, not a phone messenger */}
      <div className="flex items-center gap-3 bg-crown-slate px-4 py-3 text-white">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brick text-base font-extrabold text-white">
          S
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">Sarah · {CONTACT.name}</p>
          <p className="flex items-center gap-1.5 text-xs text-white/80">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
            Online — replies in seconds
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-white/40 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
        >
          Start over
        </button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className={`chat-scroll space-y-2.5 overflow-y-auto bg-base px-3 py-4 ${
          compact ? "h-[340px]" : "h-[460px] sm:h-[520px]"
        }`}
      >
        {messages.map((m) =>
          m.from === "user" ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-crown-slate px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm">
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-start">
              <div className="max-w-[85%] space-y-2">
                <div className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-sm">
                  <p className="whitespace-pre-line">{m.text}</p>
                </div>
                {m.serviceIds && m.serviceIds.length > 0 && (
                  <div className="space-y-2">
                    {m.serviceIds.map((id) => {
                      const s = serviceById(id);
                      if (!s) return null;
                      return (
                        <ServiceCard
                          key={id}
                          service={s}
                          onSelect={(svc) => send(`How much is ${svc.title.toLowerCase()}?`)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ),
        )}
        {typing && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm">
              <span className="typing-dot inline-block h-2 w-2 rounded-full bg-muted" />
              <span className="typing-dot inline-block h-2 w-2 rounded-full bg-muted" />
              <span className="typing-dot inline-block h-2 w-2 rounded-full bg-muted" />
            </div>
          </div>
        )}
      </div>

      {/* Quick replies */}
      {showChips && lastWithChips?.chips && (
        <div className="flex flex-wrap gap-2 border-t border-line bg-white px-3 pt-3">
          {lastWithChips.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => send(chip)}
              className="rounded-full border border-brick/50 bg-crown-base px-3 py-1.5 text-xs font-semibold text-brick transition hover:bg-brick hover:text-white"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        className="flex items-center gap-2 bg-white px-3 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          aria-label="Type a message"
          className="min-w-0 flex-1 rounded-full border border-line bg-crown-base px-4 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-brick"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brick text-lg text-white transition hover:bg-crown-slate"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
