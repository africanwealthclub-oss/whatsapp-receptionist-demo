"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { findEnquiryByNameAndPhone, loadEnquiries, type Enquiry } from "../../lib/store";
import { CONTACT, findService } from "../../lib/services";
import { transcriptFor } from "../../lib/transcript";
import { customerRecordFor, jobLoopStepFor, reviewAskText, LOOP_STEPS, type JobLoopStep } from "../../lib/features";

const TIMELINE = [
  { key: "received", label: "Enquiry received", text: "Sarah sent your details to the Crown Roofing Co team." },
  { key: "contacted", label: "Team contacted you", text: "The team confirmed your inspection time." },
  { key: "inspection", label: "Inspection booked", text: "Your inspection is confirmed — see the details below." },
] as const;

function stepReached(status: Enquiry["status"], step: string): boolean {
  if (step === "received") return true;
  if (step === "contacted") return status === "contacted" || status === "inspection";
  return status === "inspection";
}

// The Job Loop (iteration 8) extends the timeline once the inspection
// is booked: van on the way → job done → review asked. The review step
// shows the ask itself — never invented review content.
function loopTimeline(enquiry: Enquiry, loopStep: JobLoopStep): { key: string; label: string; text: string; done: boolean }[] {
  if (enquiry.day === "To confirm" || enquiry.time === "To confirm") return [];
  const index = LOOP_STEPS.findIndex((s) => s.key === loopStep);
  return LOOP_STEPS.slice(1).map((step, i) => ({
    key: `loop-${step.key}`,
    label: step.label,
    text:
      step.key === "review"
        ? index >= 3
          ? reviewAskText(enquiry.area)
          : "After the job, the team asks for a Google review."
        : step.text,
    done: index >= i + 1,
  }));
}

function nextStepText(e: Enquiry): string {
  if (e.status === "inspection") {
    return "Your inspection is confirmed. James will call if the time needs to change — for example if the weather turns. You don't need to do anything else.";
  }
  if (e.status === "contacted") {
    return "James has your details and will confirm your inspection time shortly. If you need to change anything, call the team on the number below.";
  }
  if (e.service.includes("price to confirm")) {
    return "James is confirming the exact price for your job. Once he has it, the team will call you to agree an inspection time.";
  }
  return "James will call you shortly to confirm your inspection time. If you need to change anything, call the team on the number below.";
}

export default function CustomerPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [enquiry, setEnquiry] = useState<Enquiry | null | undefined>(undefined);

  useEffect(() => {
    document.title = "Crown Roofing Co.";
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = findEnquiryByNameAndPhone(name, phone);
    if (found) {
      setError("");
      setEnquiry(found);
    } else {
      setError(
        "We couldn't find an enquiry with that name and number. Check the details you used when booking — or book an inspection in the live chat first.",
      );
    }
  };

  const loadLatest = () => {
    const all = loadEnquiries();
    setEnquiry(all.length > 0 ? all[0] : null);
  };

  const service = enquiry ? findService(enquiry.service) : null;
  const transcript = enquiry ? transcriptFor(enquiry) : [];
  // Job Loop + Customer Memory (iteration 8): the loop step for this
  // booking, and the customer's own record (visits, last service).
  const loopStep = enquiry ? jobLoopStepFor(enquiry) : "booked";
  const record = enquiry ? customerRecordFor(enquiry.name, enquiry.phone) : null;
  const timeline = enquiry
    ? [
        ...TIMELINE.map((step) => ({
          key: step.key,
          label: step.label,
          text: step.text,
          done: stepReached(enquiry.status, step.key),
        })),
        ...loopTimeline(enquiry, loopStep),
      ]
    : [];

  return (
    <main className="min-h-screen bg-crown-base">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brick font-crown text-base font-bold text-white">
            C
          </span>
          <span className="font-crown text-base font-bold text-crown-slate">Crown Roofing Co.</span>
        </Link>
        <Link href="/" className="text-xs font-semibold text-ink hover:text-crown-slate">← Back to the site</Link>
      </header>

      {enquiry === undefined ? (
        <div className="px-4 pt-6 pb-6 sm:pt-10 sm:pb-16">
          <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-6 shadow-xl sm:p-8">
            <p className="font-crown text-xl font-bold text-crown-slate">My enquiry — sign in</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Enter the name and mobile number you used when booking, to see your
              inspection and what happens next.
            </p>
            <form onSubmit={submit}>
              <label htmlFor="cust-name" className="mt-6 block text-xs font-bold tracking-wide text-muted uppercase">Your name</label>
              <input
                id="cust-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Hannah Whitfield"
                autoComplete="name"
                className="mt-1 w-full rounded-lg border border-line bg-crown-base px-3 py-2.5 text-xs text-ink outline-none placeholder:text-muted focus:border-crown-slate"
              />
              <label htmlFor="cust-phone" className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Mobile number</label>
              <input
                id="cust-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 07700 900123"
                autoComplete="tel"
                className="mt-1 w-full rounded-lg border border-line bg-crown-base px-3 py-2.5 text-xs text-ink outline-none placeholder:text-muted focus:border-crown-slate"
              />
              {error && <p className="mt-3 text-xs font-semibold text-red-700">{error}</p>}
              <button
                type="submit"
                className="mt-6 w-full rounded-full bg-crown-slate px-5 py-3 text-xs font-bold text-white transition hover:bg-crown-deep"
              >
                View my enquiry
              </button>
            </form>
            <button
              type="button"
              onClick={loadLatest}
              className="mt-3 w-full rounded-full border border-crown-slate px-5 py-2.5 text-xs font-bold text-crown-slate transition hover:bg-crown-slate hover:text-white"
            >
              Show my latest enquiry on this device
            </button>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl px-4 pt-6 pb-6 sm:px-6 sm:pb-16">
          <h1 className="font-crown text-xl font-bold text-crown-slate">My enquiry</h1>
          {enquiry === null ? (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
              <p className="font-bold text-ink">No enquiry yet</p>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">
                Book an inspection in the live chat and it will show up here.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/#live-example"
                  className="rounded-full bg-crown-slate px-5 py-2.5 text-xs font-bold text-white transition hover:bg-crown-deep"
                >
                  Open the live chat →
                </Link>
                <button
                  type="button"
                  onClick={() => setEnquiry(undefined)}
                  className="rounded-full border border-crown-slate px-5 py-2.5 text-xs font-bold text-crown-slate transition hover:bg-crown-slate hover:text-white"
                >
                  Try different details
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Booking details */}
              <div className="mt-6 rounded-2xl border border-line bg-white p-6 shadow-sm">
                <p className="text-xs font-bold tracking-wide text-muted uppercase">Inspection confirmation</p>
                <p className="font-crown mt-2 text-xl font-bold text-crown-slate">{enquiry.service} — {enquiry.roofType} roof, {enquiry.area}</p>
                <p className="mt-1 text-xs text-muted">
                  {enquiry.day} at {enquiry.time} · {enquiry.area} · Reference {enquiry.reference}
                </p>
                <p className="mt-3 text-xs text-ink">
                  Booked by <span className="font-bold">{enquiry.name}</span> · {enquiry.phone}
                </p>
                {record && record.visits > 1 && (
                  <p className="mt-2 rounded-xl bg-crown-amber/15 px-4 py-2 text-xs font-semibold text-crown-slate">
                    Welcome back — you&apos;ve had {record.visits} visits with us.
                  </p>
                )}
                <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs sm:grid-cols-3">
                  <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Need</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.issue}</dd></div>
                  <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Urgency</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.urgency}</dd></div>
                  <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Roof type</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.roofType}</dd></div>
                  <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Area</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.area}</dd></div>
                  <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Service</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.service}</dd></div>
                  <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Reference</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.reference}</dd></div>
                </dl>
                <p className="mt-4 rounded-xl bg-crown-base px-4 py-3 text-xs leading-relaxed text-muted">
                  James from Crown Roofing Co will confirm the inspection time. If the
                  weather turns, the team will call to rearrange.
                </p>
              </div>

              {/* Timeline — enquiry steps plus the Job Loop steps */}
              <h2 className="mt-8 text-base font-bold text-crown-slate">Where things stand</h2>
              <ol className="mt-4 space-y-4">
                {timeline.map((step) => {
                  const done = step.done;
                  return (
                    <li key={step.key} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          done ? "bg-success text-white" : "bg-line text-muted"
                        }`}
                      >
                        {done ? "✓" : "·"}
                      </span>
                      <div>
                        <p className={`text-xs font-bold ${done ? "text-ink" : "text-muted"}`}>{step.label}</p>
                        <p className="text-xs text-muted">{step.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* What happens next */}
              <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-crown-slate">What happens next</h2>
                <p className="mt-2 text-xs leading-relaxed text-muted">{nextStepText(enquiry)}</p>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-muted">
                  <li>James confirms the inspection time and calls you if anything changes.</li>
                  <li>The team visits, looks at the roof, and talks you through what they find.</li>
                  <li>You get the exact price for the work — confirmed by James, never guessed.</li>
                </ol>
              </div>

              {/* Service details */}
              <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-crown-slate">Your service</h2>
                {service ? (
                  <>
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <p className="font-bold text-ink">{service.title}</p>
                      <span className="shrink-0 rounded-full bg-crown-amber/25 px-2.5 py-1 text-xs font-extrabold text-crown-slate">
                        {service.priceLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{service.text}</p>
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      Prices are from the business price list — the exact figure depends on the
                      roof, so the inspection is how it gets confirmed.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-3 font-bold text-ink">{enquiry.service}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      This work has no price in the business price list, so Sarah did not guess
                      one. James will confirm the exact figure with you — that is why your
                      inspection day and time are still to confirm.
                    </p>
                  </>
                )}
              </div>

              {/* Message history */}
              <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm">
                <h2 className="text-base font-bold text-crown-slate">Your messages with Sarah</h2>
                <p className="mt-1 text-xs text-muted">
                  The conversation that booked your enquiry, as it happened in the live chat.
                </p>
                <div className="mt-4 space-y-2.5">
                  {transcript.map((line, i) =>
                    line.from === "customer" ? (
                      <div key={i} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-crown-slate px-3.5 py-2.5 text-xs leading-relaxed text-white">
                          <p className="whitespace-pre-line">{line.text}</p>
                        </div>
                      </div>
                    ) : (
                      <div key={i} className="flex justify-start">
                        <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-crown-base px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                          <p className="text-[11px] font-bold tracking-wide text-muted uppercase">Sarah</p>
                          <p className="mt-0.5 whitespace-pre-line">{line.text}</p>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Contact card */}
              <div className="mt-8 rounded-2xl bg-crown-deep p-6 text-white">
                <h2 className="text-base font-bold">Contact {CONTACT.name}</h2>
                <p className="mt-1 text-xs text-white/75">{CONTACT.tagline} {CONTACT.city}.</p>
                <dl className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-4"><dt className="text-white/60">Phone</dt><dd className="font-semibold">{CONTACT.phone}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-white/60">Email</dt><dd className="font-semibold">{CONTACT.email}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-white/60">Owner</dt><dd className="font-semibold">{CONTACT.owner} — he confirms every inspection</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-white/60">Live chat</dt><dd className="font-semibold">{CONTACT.receptionist} — Sarah answers the live chat</dd></div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => setEnquiry(undefined)}
                className="mt-8 rounded-full border border-crown-slate px-5 py-2.5 text-xs font-bold text-crown-slate transition hover:bg-crown-slate hover:text-white"
              >
                Sign out
              </button>
            </>
          )}
        </div>
      )}
    </main>
  );
}
