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
import { LISTINGS } from "../lib/listings";
import { saveEnquiry } from "../lib/store";
import ListingCard from "./ListingCard";

function listingById(id: string) {
  return LISTINGS.find((l) => l.id === id);
}

export default function ChatSim() {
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
    const result = handleUserMessage(state, text);
    setState(result.state);
    if (result.enquiry) saveEnquiry(result.enquiry);
    const t = window.setTimeout(() => appendStaggered(result.replies), 900);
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

  const lastBotWithChips = [...messages].reverse().find((m) => m.from === "bot" && m.chips);
  const showChips = !typing && messages.length > 0 && messages[messages.length - 1].from === "bot" && lastBotWithChips;

  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-3xl border border-line bg-white shadow-xl">
      {/* Header */}
      <div className="flex items-center gap-3 bg-burgundy px-4 py-3 text-white">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-extrabold text-burgundy">
          P
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">PrimeHomes Realty</p>
          <p className="flex items-center gap-1.5 text-xs text-white/80">
            <span className="inline-block h-2 w-2 rounded-full bg-wa-green" />
            AI receptionist · replies instantly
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
      <div ref={scrollRef} className="chat-scroll h-[460px] space-y-2.5 overflow-y-auto bg-wa-bg px-3 py-4 sm:h-[520px]">
        <p className="mx-auto w-fit rounded-full bg-white/80 px-3 py-1 text-center text-[11px] text-muted shadow-sm">
          Demo chat — fictional sample business
        </p>
        {messages.map((m) =>
          m.from === "user" ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-[#d9f8c4] px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-sm">
                <p className="whitespace-pre-line">{m.text}</p>
                <p className="mt-1 text-right text-[10px] text-[#53bdeb]">✓✓</p>
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-start">
              <div className="max-w-[85%] space-y-2">
                <div className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-sm">
                  <p className="whitespace-pre-line">{m.text}</p>
                </div>
                {m.listingIds && m.listingIds.length > 0 && (
                  <div className="space-y-2">
                    {m.listingIds.map((id) => {
                      const l = listingById(id);
                      if (!l) return null;
                      return (
                        <ListingCard
                          key={id}
                          listing={l}
                          onSelect={(listing) => send(listing.location)}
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
      {showChips && lastBotWithChips?.chips && (
        <div className="flex flex-wrap gap-2 border-t border-line bg-white px-3 pt-3">
          {lastBotWithChips.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => send(chip)}
              className="rounded-full border border-burgundy/40 bg-base px-3 py-1.5 text-xs font-semibold text-burgundy transition hover:bg-burgundy hover:text-white"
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
          className="min-w-0 flex-1 rounded-full border border-line bg-base px-4 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-burgundy"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-burgundy text-lg text-white transition hover:bg-burgundy-deep"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
