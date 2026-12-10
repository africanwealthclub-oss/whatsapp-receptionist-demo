// Live-chat receptionist for the Crown Roofing Co live example.
// Sarah speaks like a person at the roofing company: short natural
// messages, never claims to be anything other than Sarah. She never
// invents answers: prices come only from lib/services.ts — and when a
// price is not in the list (chimney work) she says so and brings James
// in, never guesses. Nothing is booked until the customer confirms in
// writing: the enquiry is only created after the calendar write, and
// the confirmation quotes the booking reference the calendar returns.

import { AREAS, CONTACT, ROOF_TYPES, SERVICES, findService, type RoofingService } from "./services";
import { buildQuote, type Quote } from "./features";
import { nextBookingReference, type Enquiry } from "./store";

export type Stage =
  | "issue"
  | "urgency"
  | "roof"
  | "area"
  | "quote"
  | "day"
  | "time"
  | "name"
  | "phone"
  | "confirm"
  | "done";

export interface ChatState {
  stage: Stage;
  issue: "leak" | "quote" | "inspection" | null;
  urgency: string | null;
  roofType: string | null;
  area: string | null;
  service: RoofingService | null;
  jobNote: string | null;
  day: string | null;
  time: string | null;
  name: string | null;
  phone: string | null;
  retries: number;
  // Quote Builder (iteration 8): the customer asked for a written
  // quote, and whether it was accepted and whether this chat is
  // quote-only (no inspection booking).
  quoteOffered: boolean;
  quoteAccepted: boolean;
  quoteOnly: boolean;
}

export interface ChatMessage {
  id: string;
  from: "sarah" | "user";
  text: string;
  chips?: string[];
  serviceIds?: string[];
  kind?: "summary" | "handover";
}

let counter = 0;
export function uid(): string {
  counter += 1;
  return `m${Date.now().toString(36)}-${counter}`;
}

function sarah(text: string, extra?: Partial<ChatMessage>): ChatMessage {
  return { id: uid(), from: "sarah", text, ...extra };
}

export function initialState(): ChatState {
  return {
    stage: "issue",
    issue: null,
    urgency: null,
    roofType: null,
    area: null,
    service: null,
    jobNote: null,
    day: null,
    time: null,
    name: null,
    phone: null,
    retries: 0,
    quoteOffered: false,
    quoteAccepted: false,
    quoteOnly: false,
  };
}

export function greetingMessages(): ChatMessage[] {
  return [
    sarah(
      `Hi, this is Sarah at ${CONTACT.name}. How can I help?`,
      { chips: ["I've got a leak", "I need a quote", "Book an inspection", "How much is a chimney repair?"] },
    ),
  ];
}

// ---------- date chips (real upcoming days) ----------

export function nextDayChips(): string[] {
  const labels: string[] = [];
  const now = new Date();
  for (let i = 0; i < 4; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (i === 0) labels.push("Today");
    else if (i === 1) labels.push("Tomorrow");
    else {
      labels.push(
        d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
      );
    }
  }
  return labels;
}

export const TIME_CHIPS = ["9:00 AM", "11:00 AM", "2:00 PM", "4:00 PM"];

const URGENCY_CHIPS = ["Water coming in now", "Damp patch / stain", "Not sure — need someone to look"];

// ---------- free-text parsing ----------

export function parseTime(text: string): string | null {
  const m = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = m[2] ? m[2] : "00";
  const ap = (m[3] || "").toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  if (h < 7 || h > 18) return null;
  const labelH = h % 12 === 0 ? 12 : h % 12;
  return `${labelH}:${min} ${h >= 12 ? "PM" : "AM"}`;
}

export function parsePhone(text: string): string | null {
  const digits = text.replace(/\D/g, "");
  if (/^(\+44|44)?0?7\d{9}$/.test(digits)) return text.trim();
  if (/^0\d{9,10}$/.test(digits)) return text.trim();
  return null;
}

function matchRoofType(text: string): string | null {
  const lower = text.toLowerCase();
  if (/slate/.test(lower)) return "Slate";
  if (/flat/.test(lower)) return "Flat roof";
  if (/felt/.test(lower)) return "Felt";
  if (/tile|pitched|sloped/.test(lower)) return "Pitched — tiles";
  return null;
}

function matchArea(text: string): string | null {
  const lower = text.toLowerCase();
  for (const a of AREAS) {
    if (lower.includes(a.toLowerCase())) return a;
  }
  return null;
}

function matchDay(text: string): string | null {
  const chips = nextDayChips();
  if (chips.includes(text)) return text;
  const lower = text.toLowerCase();
  if (/today/.test(lower)) return "Today";
  if (/tomorrow/.test(lower)) return "Tomorrow";
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  for (const d of days) {
    if (lower.includes(d)) return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }
  return null;
}

// ---------- prompts ----------

function askUrgency(): ChatMessage[] {
  return [
    sarah(
      "Oh no — let's get that sorted. Is the water coming in right now, or is it a damp patch you've noticed?",
      { chips: URGENCY_CHIPS },
    ),
  ];
}

function askRoof(): ChatMessage[] {
  return [
    sarah("Thanks. What kind of roof is it?", { chips: ROOF_TYPES }),
  ];
}

function askArea(): ChatMessage[] {
  return [
    sarah("And whereabouts are you?", { chips: AREAS }),
  ];
}

function askDay(): ChatMessage[] {
  return [sarah("Lovely. Which day suits you for the inspection?", { chips: nextDayChips() })];
}

// Quote Builder (iteration 8): the written quote, built from the price
// list only — service, from-price, and what it covers. The exact figure
// is confirmed after inspection, so the quote states the from-price
// honestly and never a firm total. A service with no price in the list
// never reaches this stage.
function presentQuote(s: ChatState): ChatMessage[] {
  const svc = s.service;
  if (!svc) return askDay();
  return [
    sarah(
      `Here's your written quote:\n` +
        `• ${svc.title} — ${svc.priceLabel}\n` +
        `• ${svc.text}\n\n` +
        `That's the from-price — James confirms the exact figure after the inspection. Shall I send this quote to you?`,
      { chips: ["Yes, send me the quote", "Book an inspection"] },
    ),
  ];
}

function askTime(): ChatMessage[] {
  return [sarah("What time suits you?", { chips: TIME_CHIPS })];
}

function handoverMessage(): ChatMessage {
  return sarah(
    `No problem — let me bring James in. He'll pick this up here and confirm the inspection time. Anything else I can help with?`,
    { kind: "handover", chips: ["I've got a leak", "I need a quote", "Book an inspection"] },
  );
}

// Direct price answer from the services data only.
function answerPrice(text: string): ChatMessage | null {
  const lower = text.toLowerCase();
  if (!/price|how much|cost|worth|£|quote|charge/.test(lower)) return null;
  const svc = findService(text);
  if (!svc) return null;
  return sarah(
    `${svc.title} is ${svc.priceLabel}. ${svc.text} The exact figure depends on the roof, so the inspection is the best next step — shall I book one in?`,
    { serviceIds: [svc.id], chips: ["Yes, book an inspection", "Talk to the team"] },
  );
}

// A price question for work that has NO price in the services data
// (chimney and flashing work). The hard rule: never invent a price.
// Sarah says she does not know and brings James in.
function answerUnknownPrice(text: string): ChatMessage | null {
  const lower = text.toLowerCase();
  if (!/how much|price|cost|£|charge|worth/.test(lower)) return null;
  if (findService(text)) return null;
  return sarah(
    "I don't have a price for that one, and I won't guess. Let me check with James — he'll confirm the exact figure. Would you like me to bring him in, or book an inspection so he can price it properly?",
    { chips: ["Bring James in", "Book an inspection"] },
  );
}

function serviceLabel(s: ChatState): string {
  if (s.service) return s.service.title;
  if (s.jobNote) return s.jobNote;
  return s.issue === "leak" ? "Leak repair" : "Roofing enquiry";
}

// The confirmation gate: Sarah proposes the booking, the customer
// confirms in writing, and only then is the booking created — with the
// booking reference the calendar returns. Nothing is booked before this.
function askConfirm(s: ChatState): ChatMessage[] {
  const label = serviceLabel(s);
  return [
    sarah(
      `Thanks — here's what I'll book:\n` +
        `• ${label} — ${s.roofType ?? "roof type to confirm"}, ${s.area ?? "area to confirm"}\n` +
        `• Inspection: ${s.day} at ${s.time}\n` +
        `• ${s.name} · ${s.phone}\n\n` +
        `Shall I lock it in? Reply "Yes, book it" to confirm.`,
      { chips: ["Yes, book it", "Change the time", "Change the day"] },
    ),
  ];
}

// ---------- main state machine ----------

export interface HandleResult {
  state: ChatState;
  replies: ChatMessage[];
  enquiry?: Enquiry;
  // A written quote built in this turn, if one was — the caller saves
  // it. It is built from the price list only and starts awaiting the
  // owner's approval; nothing is sent to the customer before that.
  quote?: Quote;
}

export function handleUserMessage(prev: ChatState, rawText: string): HandleResult {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const s: ChatState = { ...prev, retries: 0 };

  // Global commands, available at any stage.
  if (/talk to (the )?team|human|someone real|james|manager|owner/.test(lower)) {
    return { state: { ...s, stage: "done" }, replies: [handoverMessage()] };
  }
  if (/start over|restart|reset/.test(lower)) {
    return { state: initialState(), replies: greetingMessages() };
  }

  // Direct price question: answer from services data, then re-ask the
  // current stage question so the flow continues.
  const direct = answerPrice(text);
  if (direct && s.stage !== "done") {
    // A price question that names a service and asks for a quote is a
    // quote enquiry, not just a question. Remember the service and the
    // intent now: this branch answers first and the stage never
    // advances, so the issue-stage quote branch below can never see
    // them later. Without this, "I need a quote for a flat roof" could
    // never reach the written-quote flow (iteration 8) — the service
    // would stay unset and the area stage would route to booking.
    if (s.stage === "issue" && /quote/.test(lower)) {
      const svc = findService(text);
      if (svc) {
        s.issue = "quote";
        s.service = svc;
      }
    }
    const followUp = reAsk(s);
    return { state: s, replies: [direct, ...followUp] };
  }

  // Price question with no price in the data: do not guess — say so and
  // bring James in. The flow continues from the current stage.
  const unknown = answerUnknownPrice(text);
  if (unknown && s.stage !== "done") {
    const followUp = reAsk(s);
    return { state: s, replies: [unknown, ...followUp] };
  }

  switch (s.stage) {
    case "issue": {
      if (/leak|water|drip|damp|stain|ceiling/.test(lower)) {
        s.issue = "leak";
        s.service = SERVICES.find((x) => x.id === "leak-repair") ?? null;
        s.stage = "urgency";
        return { state: s, replies: askUrgency() };
      }
      if (/inspect|book|visit|come (out|round|and look)|someone to look/.test(lower)) {
        s.issue = "inspection";
        s.service = SERVICES.find((x) => x.id === "inspection") ?? null;
        s.stage = "roof";
        return {
          state: s,
          replies: [
            sarah("Lovely — let's book an inspection."),
            ...askRoof(),
          ],
        };
      }
      if (/quote|price|how much|cost|re-?roof|gutter|flat roof|chimney|flashing/.test(lower)) {
        s.issue = "quote";
        const svc = findService(text);
        if (svc) s.service = svc;
        if (/chimney|flashing/.test(lower)) s.jobNote = "Chimney repair";
        s.stage = "roof";
        return {
          state: s,
          replies: [
            sarah("Happy to help with a quote."),
            ...askRoof(),
          ],
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          sarah("I can help with a leak, a quote, or booking an inspection. Which is it?", {
            chips: ["I've got a leak", "I need a quote", "Book an inspection"],
          }),
        ],
      };
    }

    case "urgency": {
      if (/coming in now|now|urgent|pouring|flooding/.test(lower)) {
        s.urgency = "Water coming in now";
        s.stage = "roof";
        return {
          state: s,
          replies: [
            sarah("Right, that's urgent. We'll get someone out today if we can."),
            ...askRoof(),
          ],
        };
      }
      if (/damp|stain|patch|mark/.test(lower)) {
        s.urgency = "Damp patch";
        s.stage = "roof";
        return {
          state: s,
          replies: [
            sarah("Got it — we'll want to take a look before it gets worse."),
            ...askRoof(),
          ],
        };
      }
      if (/not sure|don.?t know|look/.test(lower)) {
        s.urgency = "Needs a look";
        s.stage = "roof";
        return {
          state: s,
          replies: [
            sarah("No worries — that's what the inspection is for."),
            ...askRoof(),
          ],
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          sarah("Is the water coming in right now, or is it a damp patch?", { chips: URGENCY_CHIPS }),
        ],
      };
    }

    case "roof": {
      const roof = matchRoofType(text);
      if (roof) {
        s.roofType = roof;
        s.stage = "area";
        return { state: s, replies: askArea() };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          sarah("Is it pitched tiles, slate, a flat roof, or felt?", { chips: ROOF_TYPES }),
        ],
      };
    }

    case "area": {
      const area = matchArea(text);
      if (area) {
        s.area = area;
        // Quote enquiries with a priced service get the written quote
        // first — before the inspection is booked. A service with no
        // price (chimney work) goes straight to booking, as before.
        if (s.issue === "quote" && s.service && !s.quoteOffered) {
          s.quoteOffered = true;
          s.stage = "quote";
          return { state: s, replies: presentQuote(s) };
        }
        s.stage = "day";
        return { state: s, replies: askDay() };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [
          sarah("Which town are you in — Leeds, Bradford, Huddersfield, Halifax, York, or Harrogate?", {
            chips: AREAS,
          }),
        ],
      };
    }

    case "quote": {
      // The customer takes the written quote, books an inspection
      // instead, or skips it — the quote is only ever written from the
      // price list, and it never goes to the customer before James
      // approves it.
      if (/send|yes|quote|please/.test(lower)) {
        s.quoteAccepted = true;
        s.quoteOnly = true;
        s.stage = "name";
        return {
          state: s,
          replies: [sarah("Lovely — I'll write it up for you. What's your name, please?")],
        };
      }
      if (/book|inspect/.test(lower)) {
        s.quoteAccepted = true;
        s.stage = "day";
        return { state: s, replies: askDay() };
      }
      if (/no|not now|skip|later/.test(lower)) {
        s.stage = "day";
        return { state: s, replies: askDay() };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: presentQuote(s),
      };
    }

    case "day": {
      const day = matchDay(text);
      if (day) {
        s.day = day;
        s.stage = "time";
        return { state: s, replies: askTime() };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [sarah("Which day — today, tomorrow, or one of the days below?", { chips: nextDayChips() })],
      };
    }

    case "time": {
      const t = TIME_CHIPS.includes(text) ? text : parseTime(text);
      if (t) {
        s.time = t;
        s.stage = "name";
        return {
          state: s,
          replies: [sarah("Lovely. And your name, please, so James knows who to expect?")],
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [sarah("What time — 9:00 AM, 11:00 AM, 2:00 PM, or 4:00 PM?", { chips: TIME_CHIPS })],
      };
    }

    case "name": {
      if (text.length >= 2 && !/^\d+$/.test(text)) {
        s.name = text;
        s.stage = "phone";
        return {
          state: s,
          replies: [sarah(`Thanks, ${text}. And a mobile number so we can confirm the time?`)],
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [sarah("Could you share your name, please?")],
      };
    }

    case "phone": {
      const phone = parsePhone(text);
      if (phone) {
        s.phone = phone;
        // Quote-only chat: the customer asked for the written quote and
        // nothing else. The quote is built now, from the price list,
        // and starts awaiting the owner's approval — it is not sent
        // to the customer before James approves it.
        if (s.quoteOnly && s.service) {
          const quote = buildQuote({
            name: s.name ?? "Not given",
            phone,
            serviceId: s.service.id,
          });
          s.stage = "done";
          return {
            state: s,
            quote: quote ?? undefined,
            replies: [
              sarah(
                `Done — your written quote is with James for approval: ${s.service.title}, ${s.service.priceLabel}. ` +
                  `I'll send it to you as soon as he approves it. Anything else I can help with?`,
                { chips: ["Book an inspection", "Talk to the team", "Start over"] },
              ),
            ],
          };
        }
        s.stage = "confirm";
        return { state: s, replies: askConfirm(s) };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: [sarah("Could you share a mobile number, please — starting 07, so we can confirm the time?")],
      };
    }

    case "confirm": {
      if (/change the time|different time|another time/.test(lower)) {
        s.stage = "time";
        return { state: s, replies: askTime() };
      }
      if (/change the day|different day|another day/.test(lower)) {
        s.stage = "day";
        return { state: s, replies: askDay() };
      }
      if (/yes|book it|confirm|lock it in/.test(lower)) {
        // The customer confirmed in writing, so the calendar write runs
        // now — and only now is the booking created, with the reference
        // the calendar returns. No double-booking, no booking that was
        // never written down.
        const reference = nextBookingReference();
        const label = serviceLabel(s);
        const enquiry: Enquiry = {
          id: `enq-${Date.now().toString(36)}`,
          createdAt: new Date().toISOString(),
          reference,
          name: s.name ?? "Not given",
          phone: s.phone ?? "Not given",
          issue: s.issue === "leak" ? "Leak repair" : s.issue === "inspection" ? "Book an inspection" : "Quote",
          urgency: s.urgency ?? "Not given",
          roofType: s.roofType ?? "Not given",
          area: s.area ?? "Not given",
          service: label,
          day: s.day ?? "To confirm",
          time: s.time ?? "To confirm",
          status: "new",
        };
        s.stage = "done";
        const summary =
          `You're booked in, ${s.name} — your reference is ${reference}.\n` +
          `• ${label} — ${s.roofType ?? "roof type to confirm"}, ${s.area ?? "area to confirm"}\n` +
          `• Inspection: ${s.day} at ${s.time}\n` +
          `• Phone: ${s.phone}\n\n` +
          `Let me bring James in — he'll confirm the inspection time.`;
        // The customer took the written quote too: build it from the
        // price list, linked to this booking, awaiting the owner's
        // approval before it goes.
        const quote =
          s.quoteAccepted && s.service
            ? buildQuote({
                name: s.name ?? "Not given",
                phone: s.phone ?? "Not given",
                serviceId: s.service.id,
                enquiryId: enquiry.id,
                reference,
              })
            : null;
        const replies: ChatMessage[] = [
          sarah(summary, {
            kind: "summary",
            chips: ["Book another inspection", "Talk to the team", "Start over"],
          }),
        ];
        if (quote) {
          replies.push(
            sarah(
              `Your written quote is with James for approval — ${quote.service}, ${quote.amountLabel}. I'll send it to you as soon as he approves it.`,
            ),
          );
        }
        return {
          state: s,
          enquiry,
          quote: quote ?? undefined,
          replies,
        };
      }
      return {
        state: { ...s, retries: s.retries + 1 },
        replies: askConfirm(s),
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

// Re-ask the current stage question (used after a direct price answer).
function reAsk(s: ChatState): ChatMessage[] {
  switch (s.stage) {
    case "issue":
      return greetingMessages();
    case "urgency":
      return askUrgency();
    case "roof":
      return askRoof();
    case "area":
      return askArea();
    case "quote":
      return presentQuote(s);
    case "day":
      return askDay();
    case "time":
      return askTime();
    case "name":
      return [sarah("And your name, please, so James knows who to expect?")];
    case "phone":
      return [sarah("And a mobile number so we can confirm the time?")];
    case "confirm":
      return askConfirm(s);
    default:
      return [];
  }
}
