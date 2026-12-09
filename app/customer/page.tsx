"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadEnquiries, seedSampleEnquiries, type Enquiry } from "../../lib/store";

const TIMELINE = [
  { key: "received", label: "Enquiry received", text: "The receptionist sent your details to the PrimeHomes team." },
  { key: "contacted", label: "Team contacted you", text: "The team confirmed your viewing on WhatsApp." },
  { key: "viewing", label: "Viewing booked", text: "Your viewing is confirmed — see the details below." },
] as const;

function stepReached(status: Enquiry["status"], step: string): boolean {
  if (step === "received") return true;
  if (step === "contacted") return status === "contacted" || status === "viewing";
  return status === "viewing";
}

export default function CustomerPage() {
  const [entered, setEntered] = useState(false);
  const [enquiry, setEnquiry] = useState<Enquiry | null | undefined>(undefined);

  useEffect(() => {
    const all = loadEnquiries();
    setEnquiry(all.length > 0 ? all[0] : null);
  }, []);

  const loadSample = () => setEnquiry(seedSampleEnquiries()[0]);

  return (
    <main className="min-h-screen bg-base">
      <div className="bg-burgundy-deep px-4 py-2 text-center text-xs font-semibold text-white/90">
        Demo — fictional sample business. All listings, prices, and contact details are sample data.
      </div>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-burgundy text-base font-extrabold text-white">⌂</span>
          <span className="font-display text-xl font-bold text-burgundy">PrimeHomes Realty</span>
        </Link>
        <Link href="/" className="text-sm font-semibold text-ink hover:text-burgundy">← Back to the demo</Link>
      </header>

      {!entered ? (
        <div className="px-4 pt-10 pb-16">
          <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 shadow-xl">
            <p className="font-display text-2xl font-bold text-burgundy">My enquiry — demo login</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              See what a customer sees after booking a viewing. This demo has no real account —
              sign in with the sample customer credentials.
            </p>
            <label className="mt-6 block text-xs font-bold tracking-wide text-muted uppercase">Email</label>
            <input
              value="customer@primehomes.sample"
              readOnly
              className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink"
            />
            <label className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Password</label>
            <input
              value="demo-password"
              type="password"
              readOnly
              className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink"
            />
            <button
              type="button"
              onClick={() => setEntered(true)}
              className="mt-6 w-full rounded-full bg-burgundy px-5 py-3 text-sm font-bold text-white transition hover:bg-burgundy-deep"
            >
              View my demo enquiry
            </button>
            <p className="mt-3 text-center text-xs text-muted">Sample credentials — nothing is sent anywhere.</p>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl px-4 pt-6 pb-16 sm:px-6">
          <h1 className="font-display text-3xl font-bold text-burgundy">My enquiry</h1>
          {enquiry === undefined ? (
            <p className="mt-6 text-sm text-muted">Loading…</p>
          ) : enquiry === null ? (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
              <p className="font-bold text-ink">No enquiry yet</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Book a viewing in the chat demo and it will show up here — or load a sample
                enquiry to see what the customer view looks like.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/#demo"
                  className="rounded-full bg-burgundy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-burgundy-deep"
                >
                  Open the chat demo →
                </Link>
                <button
                  type="button"
                  onClick={loadSample}
                  className="rounded-full border border-burgundy px-5 py-2.5 text-sm font-bold text-burgundy transition hover:bg-burgundy hover:text-white"
                >
                  Load a sample enquiry
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-6 rounded-2xl border border-line bg-white p-6 shadow-sm">
                <p className="text-xs font-bold tracking-wide text-muted uppercase">Viewing confirmation</p>
                <p className="font-display mt-2 text-xl font-bold text-burgundy">{enquiry.property}</p>
                <p className="mt-1 text-sm text-muted">
                  {enquiry.day} at {enquiry.time} · {enquiry.location}
                </p>
                <p className="mt-3 text-sm text-ink">
                  Booked by <span className="font-bold">{enquiry.name}</span> · Budget {enquiry.budgetLabel}
                </p>
                <p className="mt-4 rounded-xl bg-base px-4 py-3 text-sm leading-relaxed text-muted">
                  This is a demo — no real booking was made. In the live version, the team
                  confirms the viewing on WhatsApp and the customer gets a reminder before the day.
                </p>
              </div>
              <ol className="mt-6 space-y-4">
                {TIMELINE.map((step) => {
                  const done = stepReached(enquiry.status, step.key);
                  return (
                    <li key={step.key} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          done ? "bg-success text-white" : "bg-line text-muted"
                        }`}
                      >
                        {done ? "✓" : "·"}
                      </span>
                      <div>
                        <p className={`text-sm font-bold ${done ? "text-ink" : "text-muted"}`}>{step.label}</p>
                        <p className="text-sm text-muted">{step.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      )}
    </main>
  );
}
