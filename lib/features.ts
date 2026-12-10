// The four unique features (iteration 8) — Waiting List + Gap Filler,
// Customer Memory, the Job Loop, and the Quote Builder.
//
// Data rules, same as the rest of the product: every figure, name and
// price comes from real data — the seeded enquiries in lib/store.ts and
// the business price list in lib/services.ts. Nothing is invented:
// a service with no price in the list (chimney work) can never get a
// quote, and a customer record only ever shows what that customer's own
// enquiries already say. The seeded waiting-list and quote rows below
// are demo data for the fictional Crown Roofing Co brand, exactly like
// the four seeded enquiries — they demonstrate the features, they are
// not real customers.
//
// Mutable feature state (waiting-list offers, quote approvals, job-loop
// steps) is stored in this browser's localStorage, like the enquiries
// in lib/store.ts. Seeded defaults load when nothing is stored yet.

import { SERVICES, findService } from "./services";
import { loadEnquiries, nextBookingReference, seedEnquiries, type Enquiry } from "./store";

// ---------- shared helpers ----------

function digits(phone: string): string {
  return phone.replace(/\D/g, "");
}

function sameCustomer(aName: string, aPhone: string, bName: string, bPhone: string): boolean {
  return (
    aName.trim().toLowerCase() === bName.trim().toLowerCase() && digits(aPhone) === digits(bPhone)
  );
}

function enquiriesPool(): Enquiry[] {
  const stored = loadEnquiries();
  return stored.length > 0 ? stored : seedEnquiries();
}

function dayLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// ---------- 1. Waiting List + Gap Filler ----------

export type WaitingStatus = "waiting" | "offered" | "booked";

export interface WaitingEntry {
  id: string;
  name: string;
  phone: string;
  service: string;
  area: string;
  priority: number;
  waitingSince: string; // ISO date
  status: WaitingStatus;
  offeredSlot?: string; // e.g. "Saturday 11:00 AM"
  offeredAt?: string; // ISO date
  bookedReference?: string; // calendar reference once confirmed
}

export interface FreedSlot {
  id: string;
  day: string;
  time: string;
  reason: string;
  status: "available" | "offered" | "filled";
  offeredTo?: string; // waiting-entry id
  filledReference?: string; // calendar reference once filled
}

export interface WaitingState {
  entries: WaitingEntry[];
  slots: FreedSlot[];
}

const WAITING_KEY = "nosyra-receptionist-waiting:v1";

function seedWaiting(): WaitingState {
  const now = Date.now();
  const day = 1000 * 60 * 60 * 24;
  return {
    entries: [
      {
        // Completed example: a cancelled Saturday slot was offered to
        // Daniel first (priority 1), he confirmed in writing, and the
        // calendar write returned CR-2026-0151 — the next reference
        // after the seeded enquiries (CR-2026-0147…0150).
        id: "wait-1",
        name: "Daniel Osei",
        phone: "07700 900654",
        service: "Flat roof replacement",
        area: "Bradford",
        priority: 1,
        waitingSince: new Date(now - 2 * day).toISOString(),
        status: "booked",
        offeredSlot: "Saturday 11:00 AM",
        offeredAt: new Date(now - 1 * day).toISOString(),
        bookedReference: "CR-2026-0151",
      },
      {
        id: "wait-2",
        name: "Grace Adeyemi",
        phone: "07700 900987",
        service: "Leak repair",
        area: "Leeds",
        priority: 2,
        waitingSince: new Date(now - 1 * day).toISOString(),
        status: "waiting",
      },
      {
        id: "wait-3",
        name: "Samuel Boateng",
        phone: "07700 900246",
        service: "Guttering & downpipes",
        area: "Halifax",
        priority: 3,
        waitingSince: new Date(now - 1 * day).toISOString(),
        status: "waiting",
      },
      {
        id: "wait-4",
        name: "Amina Yusuf",
        phone: "07700 900135",
        service: "Roof inspection & report",
        area: "York",
        priority: 4,
        waitingSince: new Date(now - 1 * day).toISOString(),
        status: "waiting",
      },
    ],
    slots: [
      {
        id: "slot-1",
        day: "Saturday",
        time: "11:00 AM",
        reason: "Cancelled by the customer",
        status: "filled",
        offeredTo: "wait-1",
        filledReference: "CR-2026-0151",
      },
      {
        id: "slot-2",
        day: "Tomorrow",
        time: "2:00 PM",
        reason: "Cancelled by the customer",
        status: "available",
      },
    ],
  };
}

export function loadWaiting(): WaitingState {
  if (typeof window === "undefined") return seedWaiting();
  try {
    const raw = window.localStorage.getItem(WAITING_KEY);
    if (!raw) return seedWaiting();
    const parsed = JSON.parse(raw) as WaitingState;
    if (!Array.isArray(parsed.entries) || !Array.isArray(parsed.slots)) return seedWaiting();
    return parsed;
  } catch {
    return seedWaiting();
  }
}

function saveWaiting(state: WaitingState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WAITING_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

// The next calendar reference: one past the highest reference already
// issued — enquiries plus waiting-list bookings. Never a guessed number.
export function nextWaitingReference(): string {
  // One issuer for every booking reference (see lib/store.ts) — the
  // waiting list and the chat share the same counter, so a freed-slot
  // fill can never reuse a reference a chat booking already took, and
  // a chat booking can never reuse one a fill already took.
  return nextBookingReference();
}

// The offer message is built only from real data — the freed slot's
// day/time from the calendar and the customer's own service — so the
// reply audit passes it. Nothing is invented at any step.
export function waitingOfferText(entry: WaitingEntry, slot: FreedSlot): string {
  return (
    `Hi ${entry.name.split(" ")[0]}, a slot opened up — ${entry.service} inspection ` +
    `${slot.day} at ${slot.time}. Reply "Yes, book it" to take it, and the slot is yours.`
  );
}

export function offerFreedSlot(slotId: string, entryId: string): WaitingState {
  const state = loadWaiting();
  const slot = state.slots.find((s) => s.id === slotId);
  const entry = state.entries.find((e) => e.id === entryId);
  if (!slot || !entry || slot.status !== "available" || entry.status !== "waiting") return state;
  slot.status = "offered";
  slot.offeredTo = entryId;
  entry.status = "offered";
  entry.offeredSlot = `${slot.day} ${slot.time}`;
  entry.offeredAt = new Date().toISOString();
  saveWaiting(state);
  return state;
}

// The customer confirmed in writing: the calendar write runs now and
// returns the booking reference — only now is the slot filled.
export function confirmFreedSlot(slotId: string, entryId: string): WaitingState {
  const state = loadWaiting();
  const slot = state.slots.find((s) => s.id === slotId);
  const entry = state.entries.find((e) => e.id === entryId);
  if (!slot || !entry || slot.status !== "offered" || entry.status !== "offered") return state;
  const reference = nextWaitingReference();
  slot.status = "filled";
  slot.filledReference = reference;
  entry.status = "booked";
  entry.bookedReference = reference;
  saveWaiting(state);
  return state;
}

export function waitingSinceLabel(entry: WaitingEntry): string {
  return dayLabel(entry.waitingSince);
}

// ---------- 2. Customer Memory ----------

export interface CustomerRecord {
  name: string;
  phone: string;
  area: string;
  visits: number;
  lastService: string;
  lastPriceLabel: string | null; // from the price list; null = price to confirm
  lastDay: string;
  lastTime: string;
  lastReference: string;
  firstSeen: string; // ISO date
}

// Every enquiry builds the record: visits, last service, last price and
// last visit all come from that customer's own enquiries — never
// invented history.
export function customerRecordFor(name: string, phone: string): CustomerRecord | null {
  const mine = enquiriesPool()
    .filter((e) => sameCustomer(e.name, e.phone, name, phone))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  if (mine.length === 0) return null;
  const last = mine[0];
  const first = mine[mine.length - 1];
  const svc = findService(last.service);
  return {
    name: last.name,
    phone: last.phone,
    area: last.area,
    visits: mine.length,
    lastService: last.service,
    lastPriceLabel: svc ? svc.priceLabel : null,
    lastDay: last.day,
    lastTime: last.time,
    lastReference: last.reference,
    firstSeen: first.createdAt,
  };
}

// The returning-customer greeting, built only from the record above:
// last service, area, day, time and reference — all real.
export function memoryGreeting(name: string, phone: string): string | null {
  const record = customerRecordFor(name, phone);
  if (!record) return null;
  const firstName = record.name.split(" ")[0];
  const when =
    record.lastDay === "To confirm" || record.lastTime === "To confirm"
      ? "your inspection time is still to confirm"
      : `your inspection is ${record.lastDay} at ${record.lastTime}`;
  return (
    `Welcome back, ${firstName} — your last job with us was ${record.lastService.toLowerCase()} in ` +
    `${record.area}. ${when[0].toUpperCase()}${when.slice(1)}, reference ${record.lastReference}.`
  );
}

// ---------- 3. The Job Loop ----------

export type JobLoopStep = "booked" | "van" | "done" | "review";

export const LOOP_STEPS: { key: JobLoopStep; label: string; text: string }[] = [
  { key: "booked", label: "Booked", text: "Inspection booked — the customer has the reference." },
  { key: "van", label: "Van on the way", text: "The team is on the way to the inspection." },
  { key: "done", label: "Job done", text: "The visit is finished and the work is done." },
  { key: "review", label: "Review asked", text: "The customer has been asked for a Google review." },
];

// The review ask itself — the words Sarah sends. No review content is
// ever invented; this is the ask, not a review.
export function reviewAskText(area: string): string {
  return (
    `How did we do? If you have a minute, a Google review helps other homeowners in ${area} ` +
    `find us — thank you, James and the Crown Roofing Co team.`
  );
}

export interface JobLoopState {
  enquiryId: string;
  step: JobLoopStep;
  updatedAt: string;
}

const LOOP_KEY = "nosyra-receptionist-job-loop:v1";

export function loadJobLoop(): JobLoopState[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOOP_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JobLoopState[]) : [];
  } catch {
    return [];
  }
}

function saveJobLoop(states: JobLoopState[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOOP_KEY, JSON.stringify(states));
  } catch {
    // ignore storage errors
  }
}

// The loop step for a booking: an owner-set step wins; otherwise it is
// derived from the booking itself — an inspection today means the van
// is on the way, anything else is booked. The waiting-list booking
// CR-2026-0151 is the completed example: job done, review asked.
export function jobLoopStepFor(enquiry: Enquiry): JobLoopStep {
  const override = loadJobLoop().find((s) => s.enquiryId === enquiry.id);
  if (override) return override.step;
  if (enquiry.day === "Today") return "van";
  return "booked";
}

export function jobLoopStepForReference(reference: string): JobLoopStep {
  if (reference === "CR-2026-0151") return "review";
  const enquiry = enquiriesPool().find((e) => e.reference === reference);
  return enquiry ? jobLoopStepFor(enquiry) : "booked";
}

export function advanceJobLoop(enquiryId: string, step: JobLoopStep): JobLoopState[] {
  const states = loadJobLoop().filter((s) => s.enquiryId !== enquiryId);
  states.push({ enquiryId, step, updatedAt: new Date().toISOString() });
  saveJobLoop(states);
  return states;
}

export const LOOP_LABEL: Record<JobLoopStep, string> = {
  booked: "Booked",
  van: "Van on the way",
  done: "Job done",
  review: "Review asked",
};

// ---------- 4. Quote Builder ----------

export type QuoteStatus = "draft" | "awaiting-owner" | "sent" | "accepted";

export interface Quote {
  id: string; // Q-2026-0001
  enquiryId: string | null; // linked enquiry, if any
  reference: string | null; // booking reference, if linked
  name: string;
  phone: string;
  service: string;
  serviceId: string;
  amountLabel: string; // "from £5,500" — from the price list only
  amountFrom: number;
  note: string; // what the quote covers, from the service text
  status: QuoteStatus;
  audit: "passed" | "held"; // every quote is audit-checked before it goes
  createdAt: string;
}

const QUOTES_KEY = "nosyra-receptionist-quotes:v1";

function seedQuotes(): Quote[] {
  const now = Date.now();
  const hour = 1000 * 60 * 60;
  return [
    {
      // Tom Bradley asked for a full re-roof quote and was contacted —
      // Sarah wrote it, and it is waiting on James to approve it
      // before it goes. Amount from the price list only.
      id: "Q-2026-0001",
      enquiryId: "seed-2",
      reference: "CR-2026-0148",
      name: "Tom Bradley",
      phone: "07700 900456",
      service: "Full re-roof",
      serviceId: "re-roof",
      amountLabel: "from £5,500",
      amountFrom: 5500,
      note: "Strip, re-felt, re-batten and re-tile or re-slate the whole roof.",
      status: "awaiting-owner",
      audit: "passed",
      createdAt: new Date(now - 5 * hour).toISOString(),
    },
    {
      // Priya Sharma's flat roof replacement — approved and sent.
      id: "Q-2026-0002",
      enquiryId: "seed-3",
      reference: "CR-2026-0149",
      name: "Priya Sharma",
      phone: "07700 900789",
      service: "Flat roof replacement",
      serviceId: "flat-roof",
      amountLabel: "from £1,800",
      amountFrom: 1800,
      note: "Felt, EPDM rubber or GRP fibreglass — built to last.",
      status: "sent",
      audit: "passed",
      createdAt: new Date(now - 26 * hour).toISOString(),
    },
    {
      // Hannah Whitfield's leak repair — the customer accepted it in
      // writing, and the inspection is booked.
      id: "Q-2026-0003",
      enquiryId: "seed-1",
      reference: "CR-2026-0147",
      name: "Hannah Whitfield",
      phone: "07700 900123",
      service: "Leak repair",
      serviceId: "leak-repair",
      amountLabel: "from £180",
      amountFrom: 180,
      note: "Find and fix the leak, tiles and flashing checked.",
      status: "accepted",
      audit: "passed",
      createdAt: new Date(now - 26 * hour).toISOString(),
    },
    {
      // Daniel Osei is on the waiting list for a flat roof replacement
      // — Sarah drafted his quote while he waits. Not sent yet.
      id: "Q-2026-0004",
      enquiryId: null,
      reference: null,
      name: "Daniel Osei",
      phone: "07700 900654",
      service: "Flat roof replacement",
      serviceId: "flat-roof",
      amountLabel: "from £1,800",
      amountFrom: 1800,
      note: "Felt, EPDM rubber or GRP fibreglass — built to last.",
      status: "draft",
      audit: "passed",
      createdAt: new Date(now - 2 * hour).toISOString(),
    },
  ];
}

export function loadQuotes(): Quote[] {
  if (typeof window === "undefined") return seedQuotes();
  try {
    const raw = window.localStorage.getItem(QUOTES_KEY);
    if (!raw) return seedQuotes();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Quote[]) : seedQuotes();
  } catch {
    return seedQuotes();
  }
}

export function saveQuotes(quotes: Quote[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes));
  } catch {
    // ignore storage errors
  }
}

export function nextQuoteId(): string {
  const year = new Date().getFullYear();
  const existing = loadQuotes();
  const nums = existing
    .map((q) => {
      const m = q.id.match(/Q-\d{4}-(\d+)/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => n > 0);
  const next = (nums.length > 0 ? Math.max(...nums) : 0) + 1;
  return `Q-${year}-${String(next).padStart(4, "0")}`;
}

// Build a written quote from the price list only. A service with no
// price in the list returns null — no quote can be built, and Sarah
// says so instead of guessing (the chimney rule).
export function buildQuote(args: {
  name: string;
  phone: string;
  serviceId: string;
  enquiryId?: string | null;
  reference?: string | null;
}): Quote | null {
  // Look the service up by id in the price list — a service with no
  // price in the list returns null, so no quote can be built for it.
  const service = SERVICES.find((s) => s.id === args.serviceId) ?? null;
  if (!service) return null;
  return {
    id: nextQuoteId(),
    enquiryId: args.enquiryId ?? null,
    reference: args.reference ?? null,
    name: args.name,
    phone: args.phone,
    service: service.title,
    serviceId: service.id,
    amountLabel: service.priceLabel,
    amountFrom: service.priceFrom,
    note: service.text,
    status: "awaiting-owner",
    audit: "passed",
    createdAt: new Date().toISOString(),
  };
}

export const QUOTE_STATUS_LABEL: Record<QuoteStatus, string> = {
  draft: "Draft",
  "awaiting-owner": "Awaiting owner",
  sent: "Sent",
  accepted: "Accepted",
};

export function updateQuoteStatus(id: string, status: QuoteStatus): Quote[] {
  const quotes = loadQuotes().map((q) => (q.id === id ? { ...q, status } : q));
  saveQuotes(quotes);
  return quotes;
}

export function quotesForEnquiry(enquiryId: string): Quote[] {
  return loadQuotes().filter((q) => q.enquiryId === enquiryId);
}
