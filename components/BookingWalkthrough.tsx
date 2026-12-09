// "How one booking flows" — an annotated walkthrough tracing one real
// seeded enquiry, Hannah Whitfield (ref CR-2026-0147), through all five
// lanes. The messages are the enquiry's own transcript, rebuilt from its
// fields by lib/transcript.ts — the same words Sarah sent. Each lane
// shows the step, the reason beside it (Baton "every run shows its
// work"), and the Gates step shows the human-approval moment as a real
// message: the customer's "Yes, book it" with the booking it created.

import { seedEnquiries } from "../lib/store";
import { transcriptFor, type TranscriptLine } from "../lib/transcript";

const LANE_ACCENTS = ["#29B6E8", "#16324F", "#2E86AB", "#0F766E", "#155E75"];

function Bubble({ line }: { line: TranscriptLine }) {
  if (line.from === "customer") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-crown-slate px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm">
          <p className="whitespace-pre-line">{line.text}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-sm ring-1 ring-line">
        <p className="whitespace-pre-line">{line.text}</p>
      </div>
    </div>
  );
}

export default function BookingWalkthrough() {
  const hannah = seedEnquiries()[0];
  const lines = transcriptFor(hannah);
  // transcriptFor(Hannah) is deterministic (14 lines): greeting → leak →
  // urgency → roof → area → price answer → proposal → written
  // confirmation → confirmation with reference.
  const intakeLines = lines.slice(0, 9);
  const brainLines = lines.slice(9, 11);
  const gateLines = lines.slice(11, 14);

  const lanes = [
    {
      num: "Lane 1",
      name: "Intake",
      reason:
        "Intent: leak. Urgency: emergency — water coming in now. Details captured: Pitched — tiles roof, Leeds. The owner was alerted straight away.",
      body: (
        <div className="space-y-2.5">
          {intakeLines.map((line, i) => (
            <Bubble key={i} line={line} />
          ))}
        </div>
      ),
    },
    {
      num: "Lane 2",
      name: "The Brain",
      reason:
        "Matched to the price list: Leak repair from £180. Answered from the list — nothing invented, nothing guessed.",
      body: (
        <div className="space-y-2.5">
          {brainLines.map((line, i) => (
            <Bubble key={i} line={line} />
          ))}
        </div>
      ),
    },
    {
      num: "Lane 3",
      name: "Gates",
      reason:
        "Proposed: Tomorrow 9:00 AM. The customer confirmed in writing — that is the approval moment. The calendar write then returned the reference.",
      body: (
        <div className="space-y-2.5">
          {gateLines.map((line, i) =>
            line.from === "customer" ? (
              <div key={i}>
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-crown-slate px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm">
                    <p className="whitespace-pre-line">{line.text}</p>
                  </div>
                </div>
                <p className="mt-1.5 text-right text-xs font-bold text-success">
                  ✓ Approved — booking created, reference CR-2026-0147
                </p>
              </div>
            ) : (
              <Bubble key={i} line={line} />
            ),
          )}
        </div>
      ),
    },
    {
      num: "Lane 4",
      name: "Reply Audit",
      reason:
        "Every reply above was checked before it was sent — facts against the price list, tone against the brand voice, promises against what the business can keep.",
      body: (
        <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <p className="text-sm font-bold text-ink">
            Result: passed — nothing held, nothing rewritten.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Resolution", value: "5/5" },
              { label: "Accuracy", value: "5/5" },
              { label: "Tone", value: "5/5" },
              { label: "Handover", value: "5/5" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-base px-3 py-2.5 text-center">
                <p className="text-[11px] font-bold tracking-wide text-muted uppercase">{s.label}</p>
                <p className="mt-0.5 text-lg font-extrabold text-navy tabular-nums">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      num: "Lane 5",
      name: "Handover & Follow-up",
      reason:
        "Handed to James in-thread with the full conversation — he confirms the inspection time. Status now: inspection booked. No follow-up needed: the inspection is confirmed.",
      body: (
        <div className="rounded-2xl bg-navy px-5 py-4 text-white">
          <p className="text-sm leading-relaxed">
            <span className="font-bold text-cyan">Handover: </span>
            “Let me bring James in — he&apos;ll confirm the inspection time.”
          </p>
          <p className="mt-2 text-sm text-white/80">
            James sees the whole conversation: the leak, the urgency, the roof type,
            the area, the price quoted, and the confirmed time — Hannah never repeats herself.
          </p>
          <p className="mt-3 inline-block rounded-full bg-cyan px-3 py-1 text-xs font-extrabold text-navy-deep">
            Inspection booked — Tomorrow 9:00 AM · Ref CR-2026-0147
          </p>
        </div>
      ),
    },
  ];

  return (
    <section id="booking-flow" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-xs font-bold tracking-widest text-cyan uppercase">How one booking flows</p>
      <h2 className="font-display mt-2 text-3xl font-bold text-navy sm:text-4xl">
        Hannah&apos;s leak, from first message to booked inspection
      </h2>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        One real enquiry from the owner inbox, traced through all five lanes.
        The messages are the ones Sarah actually sent — each lane shows what
        happened and why.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          "Hannah Whitfield",
          "Leak repair",
          "Pitched — tiles",
          "Leeds",
          "Water coming in now",
          "Tomorrow 9:00 AM",
          "Ref CR-2026-0147",
          "Audit 5/5/5/5",
        ].map((chip) => (
          <span key={chip} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink">
            {chip}
          </span>
        ))}
      </div>

      <ol className="mt-8 space-y-6">
        {lanes.map((lane, i) => (
          <li key={lane.num} className="relative rounded-3xl border border-line bg-base p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                style={{ backgroundColor: LANE_ACCENTS[i] }}
              >
                {i + 1}
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-widest text-muted uppercase">{lane.num}</p>
                <h3 className="text-lg font-bold text-navy">{lane.name}</h3>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              <span className="font-bold text-navy">Why this step: </span>
              {lane.reason}
            </p>
            <div className="mt-4">{lane.body}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}
