// Scripted AI receptionist for the PrimeHomes Realty demo.
// The bot NEVER invents answers: prices, locations, and facts come only
// from lib/listings.ts. Anything outside the script is handed to the team.

import { LISTINGS, type Listing } from "./listings";
import type { Enquiry } from "./store";

export type Stage =
  | "need"
  | "budget"
  | "location"
  | "bedrooms"
  | "matches"
  | "day"
  | "time"
  | "name"
  | "done";

export interface ChatState {
  stage: Stage;
  need: "house" | "land" | "browse" | null;
  budget: number | null;
  budgetLabel: string;
  location: string | null;
  bedrooms: number | null;
  matches: Listing[];
  shownIds: string[];
  chosen: Listing | null;
  day: string | null;
  time: string | null;
  name: string | null;
  retries: number;
}

export interface ChatMessage {
  id: string;
  from: "bot" | "user";
  text: string;
  chips?: string[];
  listingIds?: string[];
  kind?: "summary" | "handover";
}

let counter = 0;
export function uid(): string {
  counter += 1;
  return `m${Date.now().toString(36)}-${counter}`;
}

function bot(text: string, extra?: Partial<ChatMessage>): ChatMessage {
  return { id: uid(), from: "bot", text, ...extra };
}

export function initialState(): ChatState {
  return {
    stage: "need",
    need: null,
    budget: null,
    budgetLabel: "",
    location: null,
    bedrooms: null,
    matches: [],
    shownIds: [],
    chosen: null,
    day: null,
    time: null,
    name: null,
    retries: 0,
  };
}

export function greetingMessages(): ChatMessage[] {
  return [
    bot(
      "Hello, welcome to PrimeHomes Realty. This is our AI receptionist — I answer in seconds, any hour. I can help you find a house or land, answer price questions, and book a viewing. What are you looking for?",
      { chips: ["Buy a house", "Buy land", "Just browsing"] },
    ),
  ];
}

// ---------- free-text parsing ----------

const ESTATES = ["Sunrise Gardens", "Lakeview Estate", "Hillcrest Park", "Riverside Court", "Greenfield Heights"];

export function findEstate(text: string): string | null {
  const lower = text.toLowerCase();
  for (const e of ESTATES) {
    const key = e.toLowerCase().split(" ")[0];
    if (lower.includes(key)) return e;
  }
  return null;
}

export function parseBudget(text: string): number | null {
  const m = text.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(million|m|thousand|k)?/i);
  if (!m) return null;
  let n = parseFloat(m[1]);
  const unit = (m[2] || "").toLowerCase();
  if (unit === "k" || unit === "thousand") n *= 1000;
  if (unit === "m" || unit === "million") n *= 1000000;
  if (n < 1000) return null; // too small to be a property budget in GH₵
  return Math.round(n);
}

export function parseBedrooms(text: string): number | null {
  const m = text.match(/(\d+)\s*bed/i);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  return n >= 1 && n <= 10 ? n : null;
}

export function bedCount(l: Listing): number {
  const m = l.facts.match(/(\d+)\s*bed/);
  return m ? parseInt(m[1], 10) : 0;
}

export function parseTime(text: string): string | null {
  const m = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = m[2] ? m[2] : "00";
  const ap = (m[3] || "").toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  if (h < 6 || h > 20) return null;
  const labelH = h % 12 === 0 ? 12 : h % 12;
  return `${labelH}:${min} ${h >= 12 ? "PM" : "AM"}`;
}

const BUDGET_CHIPS: Record<string, { max: number; label: string }> = {
  "Under GH₵200,000": { max: 200000, label: "Under GH₵200,000" },
  "GH₵200,000 – 500,000": { max: 500000, label: "GH₵200,000 – 500,000" },
  "GH₵500,000 – 1,000,000": { max: 1000000, label: "GH₵500,000 – 1,000,000" },
  "Over GH₵1,000,000": { max: 2000000, label: "Over GH₵1,000,000" },
};

export const BUDGET_CHIP_LABELS = Object.keys(BUDGET_CHIPS);
export const DAY_CHIPS = ["Today", "Tomorrow", "Saturday", "Sunday"];
export const TIME_CHIPS = ["10:00 AM", "2:00 PM", "4:00 PM"];

// ---------- matching ----------

export function matchListings(s: ChatState): Listing[] {
  let pool = LISTINGS;
  if (s.need === "house") pool = pool.filter((l) => l.kind === "house");
  if (s.need === "land") pool = pool.filter((l) => l.kind === "land");
  if (s.location && s.location !== "Anywhere") {
    const loc = pool.filter((l) => l.location === s.location);
    if (loc.length > 0) pool = loc;
  }
  const minBeds = s.bedrooms;
  if (minBeds) pool = pool.filter((l) => l.kind === "land" || bedCount(l) >= minBeds);
  if (s.budget) {
    const within = pool.filter((l) => l.price <= s.budget!);
    if (within.length > 0) return within;
    // nothing in budget: closest above, cheapest first
    return [...pool].sort((a, b) => a.price - b.price).slice(0, 2);
  }
  return pool;
}

function matchesIntro(s: ChatState, matches: Listing[]): ChatMessage {
  const n = matches.length;
  const kindWord = s.need === "land" ? "plots of land" : s.need === "house" ? "homes" : "properties";
  const overBudget =
    s.budget != null && matches.every((l) => l.price > s.budget!);
  const head = overBudget
    ? `Nothing in our sample listings sits inside ${s.budgetLabel}, but these are the closest ${kindWord} we have:`
    : `Here ${n === 1 ? "is" : "are"} ${n} ${kindWord} that fit${n === 1 ? "s" : ""} what you told me:`;
  return bot(head, {
    listingIds: matches.map((l) => l.id),
    chips: ["Yes, book a viewing", "Show me something else", "Talk to the team"],
  });
}

function askBudget(s: ChatState): ChatMessage[] {
  const what = s.need === "land" ? "land" : "a house";
  return [
    bot(`Great — ${what}. What is your budget? You can type an amount like GH₵500,000, or pick a range below.`, {
      chips: BUDGET_CHIP_LABELS,
    }),
  ];
}

function askLocation(): ChatMessage[] {
  return [
    bot("Noted. Which area are you looking in?", {
      chips: [...ESTATES, "Anywhere"],
    }),
  ];
}

function askBedrooms(): ChatMessage[] {
  return [
    bot("How many bedrooms do you need?", {
      chips: ["3 bed", "4 bed", "5 bed", "6+ bed"],
    }),
  ];
}

function askDay(): ChatMessage[] {
  return [bot("Which day works for you?", { chips: DAY_CHIPS })];
}

function askTime(): ChatMessage[] {
  return [bot("What time suits you?", { chips: TIME_CHIPS })];
}

function handoverMessage(): ChatMessage {
  return bot(
    "No problem — I will hand you straight to the PrimeHomes team. They reply on WhatsApp at +233 20 000 0000 (sample number), or by email at hello@primehomes.sample. Anything else I can help with?",
    { kind: "handover", chips: ["Buy a house", "Buy land", "Just browsing"] },
  );
}

// Direct answers to price / location questions about a named listing.
// Returns null when the text is not a question we can answer from the data.
function answerQuestion(text: string): ChatMessage | null {
  const estate = findEstate(text);
  const lower = text.toLowerCase();
  const asksPrice = /price|how much|cost|worth|gh₵|cedis|ghs/.test(lower);
  const asksWhere = /where|location|area|estate|situated/.test(lower);
  if (!estate || (!asksPrice && !asksWhere)) return null;
  const l = LISTINGS.find((x) => x.location === estate);
  if (!l) return null;
  if (asksPrice) {
    return bot(
      `The ${l.title} is ${l.priceLabel}. ${l.facts}. ${l.note}`,
    );
  }
  return bot(`The ${l.title} is in ${l.location} — ${l.area}. ${l.facts}.`);
}

// ---------- main state machine ----------

export interface HandleResult {
  state: ChatState;
  replies: ChatMessage[];
  enquiry?: Enquiry;
}

export function handleUserMessage(prev: ChatState, rawText: string): HandleResult {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const s: ChatState = { ...prev, retries: 0 };

  // Global commands, available at any stage.
  if (/talk to (the )?team|human|agent|someone real/.test(lower)) {
    return { state: { ...s, stage: "done" }, replies: [handoverMessage()] };
  }
  if (/start over|restart|reset/.test(lower)) {
    return { state: initialState(), replies: greetingMessages() };
  }

  // Direct price/location question about a named listing: answer it, then
  // re-ask the current stage question so the flow continues.
  const direct = answerQuestion(text);
  if (direct && s.stage !== "done") {
    const followUp = reAsk(s);
    return { state: s, replies: [direct, ...followUp] };
  }

  switch (s.stage) {
    case "need": {
      if (/land/.test(lower)) {
        s.need = "land";
        s.stage = "budget";
        return { state: s, replies: askBudget(s) };
      }
      if (/house|home|buy/.test(lower)) {
        s.need = "house";
        s.stage = "budget";
        return { state: s, replies: askBudget(s) };
      }
      if (/brows|just look|see what/.test(lower)) {
        s.need = "browse";
        s.matches = LISTINGS;
        s.shownIds = LISTINGS.map((l) => l.id);
        s.stage = "matches";
        return {
          state: s,
          replies: [
            bot("Take a look — here are our sample listings:", {
              listingIds: LISTINGS.map((l) => l.id),
              chips: ["Yes, book a viewing", "Talk to the team"],
            }),
          ],
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          bot("I can help with houses or land. Are you looking to buy a house or buy land?", {
            chips: ["Buy a house", "Buy land", "Just browsing"],
          }),
        ],
      };
    }

    case "budget": {
      const chip = BUDGET_CHIPS[text];
      const parsed = chip ? chip.max : parseBudget(text);
      if (parsed) {
        s.budget = parsed;
        s.budgetLabel = chip ? chip.label : `around GH₵${parsed.toLocaleString("en-GH")}`;
        s.stage = "location";
        return { state: s, replies: askLocation() };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          bot("Could you give me a budget as an amount, like GH₵500,000 — or pick a range below?", {
            chips: BUDGET_CHIP_LABELS,
          }),
        ],
      };
    }

    case "location": {
      const estate = findEstate(text);
      if (estate) {
        s.location = estate;
      } else if (/anywhere|any|no preference|doesn.?t matter/.test(lower)) {
        s.location = "Anywhere";
      } else {
        return {
          state: { ...s, retries: s.retries + 1 },
          replies: [
            bot("Which of our sample estates, or anywhere?", {
              chips: [...ESTATES, "Anywhere"],
            }),
          ],
        };
      }
      if (s.need === "land") {
        const matches = matchListings(s);
        s.matches = matches;
        s.shownIds = matches.map((l) => l.id);
        s.stage = "matches";
        return { state: s, replies: [matchesIntro(s, matches)] };
      }
      s.stage = "bedrooms";
      return { state: s, replies: askBedrooms() };
    }

    case "bedrooms": {
      const beds = parseBedrooms(text);
      if (beds) {
        s.bedrooms = beds;
        const matches = matchListings(s);
        s.matches = matches;
        s.shownIds = matches.map((l) => l.id);
        s.stage = "matches";
        return { state: s, replies: [matchesIntro(s, matches)] };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          bot("How many bedrooms — 3, 4, 5, or 6+?", {
            chips: ["3 bed", "4 bed", "5 bed", "6+ bed"],
          }),
        ],
      };
    }

    case "matches": {
      if (/book (a )?viewing|yes/.test(lower)) {
        s.stage = "day";
        return { state: s, replies: askDay() };
      }
      if (/something else|other|more options|show me/.test(lower)) {
        const rest = LISTINGS.filter((l) => !s.shownIds.includes(l.id));
        if (rest.length === 0) {
          return {
            state: { ...s, stage: "done" },
            replies: [
              bot("Those are all our sample listings. The team can look for more for you — shall I hand you over?", {
                kind: "handover",
                chips: ["Talk to the team", "Start over"],
              }),
            ],
          };
        }
        s.shownIds = [...s.shownIds, ...rest.map((l) => l.id)];
        return {
          state: s,
          replies: [
            bot("Here are the rest of our sample listings:", {
              listingIds: rest.map((l) => l.id),
              chips: ["Yes, book a viewing", "Talk to the team"],
            }),
          ],
        };
      }
      // A named listing = the one they want to view.
      const estate = findEstate(text);
      if (estate) {
        const l = LISTINGS.find((x) => x.location === estate);
        if (l) {
          s.chosen = l;
          s.stage = "day";
          return {
            state: s,
            replies: [
              bot(`Lovely choice — the ${l.title}. Let's book your viewing.`),
              ...askDay(),
            ],
          };
        }
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          bot("Would you like to book a viewing for one of these, see the rest, or talk to the team?", {
            chips: ["Yes, book a viewing", "Show me something else", "Talk to the team"],
          }),
        ],
      };
    }

    case "day": {
      const day = DAY_CHIPS.includes(text)
        ? text
        : /today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend/i.test(text)
          ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
          : null;
      if (day) {
        s.day = day;
        s.stage = "time";
        return { state: s, replies: askTime() };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [bot("Which day — today, tomorrow, Saturday, or Sunday?", { chips: DAY_CHIPS })],
      };
    }

    case "time": {
      const t = TIME_CHIPS.includes(text) ? text : parseTime(text);
      if (t) {
        s.time = t;
        s.stage = "name";
        return {
          state: s,
          replies: [bot("Lovely. And your name, please, so the team knows who to expect?")],
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [bot("What time — 10:00 AM, 2:00 PM, or 4:00 PM?", { chips: TIME_CHIPS })],
      };
    }

    case "name": {
      if (text.length >= 2 && !/^\d+$/.test(text)) {
        s.name = text;
        s.stage = "done";
        const property = s.chosen
          ? s.chosen.title
          : s.matches.length === 1
            ? s.matches[0].title
            : s.need === "land"
              ? "Land (to confirm with the team)"
              : "House (to confirm with the team)";
        const enquiry: Enquiry = {
          id: `enq-${Date.now().toString(36)}`,
          createdAt: new Date().toISOString(),
          name: s.name,
          need: s.need === "land" ? "Buy land" : s.need === "browse" ? "Browsing" : "Buy a house",
          budgetLabel: s.budgetLabel || "Not given",
          location: s.location || "Anywhere",
          property,
          day: s.day || "To confirm",
          time: s.time || "To confirm",
          status: "new",
        };
        const summary =
          `Done — your viewing is booked, ${s.name}. Here is the summary going to the PrimeHomes team:\n` +
          `• Property: ${property}\n` +
          `• Day: ${s.day} at ${s.time}\n` +
          `• Budget: ${s.budgetLabel || "Not given"}\n` +
          `• Area: ${s.location || "Anywhere"}\n\n` +
          `The team will confirm on WhatsApp shortly. This is a demo — no real booking was made.`;
        return {
          state: s,
          enquiry,
          replies: [
            bot(summary, {
              kind: "summary",
              chips: ["Book another viewing", "Talk to the team", "Start over"],
            }),
          ],
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [bot("Could you share your name, please?")],
      };
    }

    case "done": {
      if (/book another/.test(lower)) {
        const fresh = initialState();
        return { state: fresh, replies: greetingMessages() };
      }
      return { state: s, replies: [handoverMessage()] };
    }
  }
}

// Re-ask the current stage question (used after a direct answer).
function reAsk(s: ChatState): ChatMessage[] {
  switch (s.stage) {
    case "need":
      return greetingMessages();
    case "budget":
      return askBudget(s);
    case "location":
      return askLocation();
    case "bedrooms":
      return askBedrooms();
    case "matches":
      return [
        bot("Would you like to book a viewing for one of these, or talk to the team?", {
          chips: ["Yes, book a viewing", "Show me something else", "Talk to the team"],
        }),
      ];
    case "day":
      return askDay();
    case "time":
      return askTime();
    case "name":
      return [bot("And your name, please, so the team knows who to expect?")];
    default:
      return [];
  }
}
