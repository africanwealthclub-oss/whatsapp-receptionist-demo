"use client";

import { useState } from "react";

// Expandable detail panels for the five workflow lanes. Click a lane to
// open its panel: what the lane does, its sub-steps in order, the exact
// rule or guardrail, the data it uses, what happens on the edge case,
// the tool behind it, and small per-lane numbers — every number traced
// to the seeded enquiries (CR-2026-0147 … CR-2026-0150), nothing invented.

interface LaneDetail {
  id: string;
  num: string;
  name: string;
  tagline: string;
  accent: string;
  does: string;
  steps: { title: string; text: string }[];
  rule: string;
  data: string[];
  edge: { title: string; text: string };
  tool: string;
  stats: { label: string; value: string }[];
}

const LANES: LaneDetail[] = [
  {
    id: "intake",
    num: "Lane 1",
    name: "Intake",
    tagline: "Every enquiry starts here",
    accent: "#29B6E8",
    does: "Takes every visitor message from the live chat on the business website and turns it into a structured enquiry — who they are, what is wrong, and how urgent it is.",
    steps: [
      { title: "Visitor opens the live chat", text: "They type in plain words — no forms, no menus, no waiting. Sarah picks up in seconds." },
      { title: "Intent detected", text: "A leak, a quote, an inspection booking, or a general question — sorted before anything else happens." },
      { title: "Urgency detected", text: "Water coming in now is treated as an emergency; a damp patch takes the routine path." },
      { title: "Details captured in the chat", text: "Name, postcode and the roof problem, taken naturally as the conversation goes." },
    ],
    rule: "Nothing is assumed. If the visitor has not said it, the field stays blank — Sarah asks, she never fills in a gap.",
    data: [
      "The visitor's own words in the live chat",
      "Areas covered: Leeds, Bradford, Huddersfield, Halifax, York, Harrogate",
      "Roof types: Pitched — tiles, Slate, Flat roof, Felt",
    ],
    edge: {
      title: "Emergency — water coming in now",
      text: "Hannah Whitfield's leak was flagged urgent the moment she said the water was coming in. The owner is alerted straight away and the inspection is offered for the next available slot. If a visitor goes quiet mid-chat, the enquiry stays in the inbox with everything captured so far — nothing is lost.",
    },
    tool: "n8n — Website Chat trigger → Intent detection node",
    stats: [
      { label: "Conversations handled (last 7 days)", value: "4" },
      { label: "Emergencies flagged", value: "1 — Hannah Whitfield" },
    ],
  },
  {
    id: "brain",
    num: "Lane 2",
    name: "The Brain",
    tagline: "Strict rules, not guesswork",
    accent: "#16324F",
    does: "Answers the visitor using only the business's real data — its services, prices and areas. It is the only lane that writes replies.",
    steps: [
      { title: "Match the question to a service", text: "The visitor's words are matched against the price list: leak, guttering, flat roof, re-roof, inspection." },
      { title: "Answer from the price list", text: "The reply quotes the price as it stands in the list — 'from £180' — never a made-up figure." },
      { title: "No match? Say so", text: "If the question has no answer in the data, Sarah says she does not know and brings the owner in." },
      { title: "Keep the conversation moving", text: "After answering, she asks the next qualification question — roof type, then area." },
    ],
    rule: "Never invent a price, a time slot, or an availability. If it is not in the data, Sarah says she does not know — that is the rule the whole product is built to prove.",
    data: [
      "Services price list: Leak repair from £180 · Guttering & downpipes from £350 · Flat roof replacement from £1,800 · Full re-roof from £5,500 · Roof inspection & report from £95",
      "Areas covered and roof types",
      "What is deliberately NOT in the list: chimney and flashing work — no price exists for it",
    ],
    edge: {
      title: "Unknown price — chimney repair",
      text: "Michael Okafor asked what a chimney repair costs. There is no chimney price in the list, so Sarah said 'I don't have a price for that one, and I won't guess. Let me check with James.' The draft reply that quoted around £220 was held by the audit and never sent.",
    },
    tool: "n8n — AI Agent node, grounded on the business data only",
    stats: [
      { label: "Price questions answered from the list", value: "3 of 4" },
      { label: "Questions with no price in the list", value: "1 — chimney repair" },
    ],
  },
  {
    id: "gates",
    num: "Lane 3",
    name: "Gates",
    tagline: "Decided by the system, not the agent",
    accent: "#29B6E8",
    does: "Decides what may be booked. These decisions are made by the system, not by the agent — Sarah proposes, the gate disposes.",
    steps: [
      { title: "Sarah proposes a day and time", text: "Offered from the real calendar. Nothing is booked yet." },
      { title: "Customer confirms in writing", text: "The booking only moves forward when the customer replies to confirm it — 'Yes, book it'." },
      { title: "Calendar write runs", text: "The booking is created by a real calendar write. If the write fails, there is no booking." },
      { title: "Reference quoted back", text: "The confirmation quotes the booking reference the calendar returns — CR-2026-0147 — never words the model made up." },
    ],
    rule: "No booking exists until the calendar writes it. No written confirmation, no booking. No double-booking.",
    data: [
      "Real calendar availability",
      "Booking references CR-2026-0147 to CR-2026-0150",
      "Confirmed day and time for each enquiry",
    ],
    edge: {
      title: "Failed calendar write",
      text: "If the calendar write fails, no booking is created and Sarah tells the customer the slot did not go through, then offers another time. Nothing is ever confirmed that was not written down. If the customer changes the day or time, the gate starts again from the proposal.",
    },
    tool: "Real calendar + n8n pre-action authorisation node",
    stats: [
      { label: "Inspection booked", value: "1 — Hannah Whitfield" },
      { label: "Contacted, time proposed", value: "1 — Tom Bradley" },
      { label: "New, no time agreed yet", value: "2 — Priya Sharma, Michael Okafor" },
      { label: "Enquiries with a confirmed day and time", value: "3 of 4" },
    ],
  },
  {
    id: "audit",
    num: "Lane 4",
    name: "Reply Audit",
    tagline: "Checked before it is sent",
    accent: "#16324F",
    does: "Checks every reply before it reaches the customer — and scores every completed conversation.",
    steps: [
      { title: "Facts checked", text: "Every price, time and promise in the reply is checked against the business data." },
      { title: "Tone checked", text: "The reply is checked against the brand voice — plain, direct, no jargon." },
      { title: "Promises checked", text: "Nothing is promised the business cannot keep." },
      { title: "Scored 1–5", text: "Resolution, accuracy, tone and handover — scored against a written rubric." },
      { title: "Unsure? Held", text: "A low-confidence or flagged reply is held for human review — never sent." },
    ],
    rule: "A reply the check is unsure about is never sent. It waits for the owner — even if that means the visitor waits a little longer.",
    data: [
      "The written audit rubric: resolution, accuracy, tone, handover",
      "The business price list and areas",
      "The conversation so far",
    ],
    edge: {
      title: "Held reply — Michael Okafor",
      text: "Draft reply: 'A chimney repair is usually around £220.' Held because the price is not in the business price list. What was sent instead: 'I don't have a price for that one, and I won't guess. Let me check with James — he'll confirm the exact figure.' Scores for that conversation: 3/3/5/4 — held.",
    },
    tool: "LLM-judge audit layer + n8n Guardrails node",
    stats: [
      { label: "Conversations scored", value: "4" },
      { label: "Average audit score", value: "4.5 / 5" },
      { label: "Replies passed", value: "3" },
      { label: "Replies held", value: "1 — Michael Okafor" },
    ],
  },
  {
    id: "handover",
    num: "Lane 5",
    name: "Handover & Follow-up",
    tagline: "You stay in control",
    accent: "#29B6E8",
    does: "Hands the conversation to a human when it needs one, and chases the quotes that go quiet.",
    steps: [
      { title: "Human takeover in-thread", text: "The owner or the customer can take over at any point — the full conversation comes with it." },
      { title: "Owner alerts", text: "Emergencies and new bookings alert the owner straight away." },
      { title: "Follow-up chases quiet quotes", text: "Quotes that go unanswered get a polite follow-up, so no job is lost." },
      { title: "Handover recorded", text: "Every handover is logged in the inbox with the reason — customer asked, emergency, or Sarah unsure." },
    ],
    rule: "The handover never drops the conversation. The owner sees everything Sarah already asked and answered — the visitor never repeats themselves.",
    data: [
      "Full conversation transcript",
      "Follow-up queue: Tom Bradley (re-roof quote), Michael Okafor (price to confirm)",
      "Owner alerts for emergencies and bookings",
    ],
    edge: {
      title: "Quote goes quiet — no reply",
      text: "Tom Bradley was contacted about his re-roof quote but has not confirmed Saturday 11:00 AM yet. The follow-up queue has one job: send the quote summary and confirm the time, due tomorrow morning. Michael Okafor is waiting on a price — his follow-up is due today, once James confirms the figure.",
    },
    tool: "n8n — human-review step + follow-up automation",
    stats: [
      { label: "Follow-ups waiting", value: "2 — Tom Bradley, Michael Okafor" },
      { label: "Conversations ending with a handover to James", value: "4 of 4" },
      { label: "First reply", value: "19 seconds on average across the 4 conversations" },
    ],
  },
];

export default function LaneDetails() {
  const [open, setOpen] = useState<string | null>("intake");

  return (
    <div className="mt-6 space-y-3">
      {LANES.map((lane) => {
        const isOpen = open === lane.id;
        return (
          <div
            key={lane.id}
            className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : lane.id)}
              aria-expanded={isOpen}
              aria-controls={`lane-panel-${lane.id}`}
              className="flex w-full items-center gap-4 px-5 py-4 text-left"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                style={{ backgroundColor: lane.accent }}
              >
                {lane.num.replace("Lane ", "")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold tracking-widest text-muted uppercase">{lane.num}</span>
                <span className="block truncate text-base font-bold text-navy">
                  {lane.name} <span className="font-medium text-muted">— {lane.tagline}</span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`shrink-0 text-xl font-bold text-muted transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
              >
                +
              </span>
            </button>

            {isOpen && (
              <div id={`lane-panel-${lane.id}`} className="border-t border-line bg-base px-5 py-5">
                <p className="text-sm leading-relaxed text-ink">
                  <span className="font-bold text-navy">What it does: </span>
                  {lane.does}
                </p>

                <h4 className="mt-5 text-xs font-bold tracking-wide text-muted uppercase">Sub-steps, in order</h4>
                <ol className="mt-3 grid gap-3 md:grid-cols-2">
                  {lane.steps.map((step, i) => (
                    <li key={step.title} className="rounded-xl bg-white p-4 ring-1 ring-line">
                      <p className="text-xs font-bold tracking-wide uppercase" style={{ color: lane.accent }}>
                        Step {i + 1}
                      </p>
                      <p className="mt-1 text-sm font-bold text-ink">{step.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl bg-navy px-4 py-3.5">
                    <p className="text-xs font-bold tracking-wide text-cyan uppercase">The rule</p>
                    <p className="mt-1 text-sm leading-relaxed text-white">{lane.rule}</p>
                  </div>
                  <div className="rounded-xl bg-white px-4 py-3.5 ring-1 ring-line">
                    <p className="text-xs font-bold tracking-wide text-muted uppercase">Tool behind it</p>
                    <p className="mt-1 text-sm leading-relaxed font-semibold text-ink">{lane.tool}</p>
                  </div>
                </div>

                <h4 className="mt-5 text-xs font-bold tracking-wide text-muted uppercase">Data it uses</h4>
                <ul className="mt-2 space-y-1.5">
                  {lane.data.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-sm leading-relaxed text-ink">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy/10 text-[11px] font-bold text-navy">✓</span>
                      {d}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 rounded-xl bg-white px-4 py-3.5 ring-1 ring-line">
                  <p className="text-xs font-bold tracking-wide text-muted uppercase">Edge case — {lane.edge.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink">{lane.edge.text}</p>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {lane.stats.map((s) => (
                    <div key={s.label} className="flex items-baseline justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-line">
                      <span className="text-xs font-bold tracking-wide text-muted uppercase">{s.label}</span>
                      <span className="shrink-0 text-sm font-extrabold text-navy tabular-nums">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
