"use client";

import Link from "next/link";
import { useState } from "react";
import { findEnquiryByNameAndPhone, loadEnquiries, type Enquiry } from "../../lib/store";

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

export default function CustomerPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [enquiry, setEnquiry] = useState<Enquiry | null | undefined>(undefined);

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

  return (
    <main className="min-h-screen bg-base">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-base font-extrabold text-white">N</span>
          <span className="font-display text-xl font-bold text-navy">
            Nosyra <span className="text-cyan">Receptionist</span>
          </span>
        </Link>
        <Link href="/" className="text-sm font-semibold text-ink hover:text-navy">← Back to the site</Link>
      </header>

      {enquiry === undefined ? (
        <div className="px-4 pt-10 pb-16">
          <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 shadow-xl">
            <p className="font-display text-2xl font-bold text-navy">My enquiry — sign in</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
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
                className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-navy"
              />
              <label htmlFor="cust-phone" className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Mobile number</label>
              <input
                id="cust-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 07700 900123"
                autoComplete="tel"
                className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-navy"
              />
              {error && <p className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
              <button
                type="submit"
                className="mt-6 w-full rounded-full bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-deep"
              >
                View my enquiry
              </button>
            </form>
            <button
              type="button"
              onClick={loadLatest}
              className="mt-3 w-full rounded-full border border-navy px-5 py-2.5 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
            >
              Show my latest enquiry on this device
            </button>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl px-4 pt-6 pb-16 sm:px-6">
          <h1 className="font-display text-3xl font-bold text-navy">My enquiry</h1>
          {enquiry === null ? (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
              <p className="font-bold text-ink">No enquiry yet</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Book an inspection in the live chat and it will show up here.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/#live-example"
                  className="rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
                >
                  Open the live chat →
                </Link>
                <button
                  type="button"
                  onClick={() => setEnquiry(undefined)}
                  className="rounded-full border border-navy px-5 py-2.5 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
                >
                  Try different details
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-6 rounded-2xl border border-line bg-white p-6 shadow-sm">
                <p className="text-xs font-bold tracking-wide text-muted uppercase">Inspection confirmation</p>
                <p className="font-display mt-2 text-xl font-bold text-navy">{enquiry.service} — {enquiry.roofType} roof, {enquiry.area}</p>
                <p className="mt-1 text-sm text-muted">
                  {enquiry.day} at {enquiry.time} · {enquiry.area} · Reference {enquiry.reference}
                </p>
                <p className="mt-3 text-sm text-ink">
                  Booked by <span className="font-bold">{enquiry.name}</span> · {enquiry.phone}
                </p>
                <p className="mt-4 rounded-xl bg-base px-4 py-3 text-sm leading-relaxed text-muted">
                  James from Crown Roofing Co will confirm the inspection time. If the
                  weather turns, the team will call to rearrange.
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
              <button
                type="button"
                onClick={() => setEnquiry(undefined)}
                className="mt-8 rounded-full border border-navy px-5 py-2.5 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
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
