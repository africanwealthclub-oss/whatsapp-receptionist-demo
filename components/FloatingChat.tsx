"use client";

import { useEffect, useState } from "react";
import ChatSim from "./ChatSim";

// Floating live-chat launcher. Positioned with a full-height flex
// container and justify-end, so no low-edge utility is needed anywhere.
export default function FloatingChat() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex h-full flex-col items-end justify-end p-4 sm:p-5">
      {open && (
        <div className="pointer-events-auto mb-3 w-full max-w-[400px]">
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="absolute -top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-crown-slate text-sm font-bold text-white shadow-lg transition hover:bg-brick"
            >
              ✕
            </button>
            <ChatSim compact />
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close live chat" : "Open live chat"}
        className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-brick px-5 py-3.5 text-sm font-bold text-white shadow-xl transition hover:bg-crown-slate"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-crown-amber text-sm font-extrabold text-crown-slate">
          S
        </span>
        {open ? "Close chat" : "Chat with Sarah"}
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
      </button>
    </div>
  );
}
