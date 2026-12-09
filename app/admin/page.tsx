"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  loadEnquiries,
  seedAndStoreEnquiries,
  seedEnquiries,
  updateEnquiryStatus,
  type Enquiry,
  type EnquiryStatus,
} from "../../lib/store";
import { AUDIT_AXES, auditScoreLabel, getAudit } from "../../lib/audit";

// Owner sign-in for the Crown Roofing Co inbox.
const OWNER_EMAIL = "james@crownroofing.co.uk";
const OWNER_PASSWORD = "Crown-2026";

const STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  inspection: "Inspection booked",
};

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: "bg-amber/15 text-amber-700",
  contacted: "bg-navy/10 text-navy",
  inspection: "bg-success/15 text-success",
};

function OwnerSignIn({ onEnter }: { onEnter: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === OWNER_EMAIL && password === OWNER_PASSWORD) {
      setError("");
      onEnter();
    } else {
      setError("Those details don't match an owner account. Please try again.");
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 shadow-xl">
      <p className="font-display text-2xl font-bold text-navy">Owner inbox — sign in</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Sign in to see the enquiries the receptionist has qualified for Crown Roofing Co.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="owner-email" className="mt-6 block text-xs font-bold tracking-wide text-muted uppercase">Email</label>
        <input
          id="owner-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@crownroofing.co.uk"
          autoComplete="email"
          className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-navy"
        />
        <label htmlFor="owner-password" className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Password</label>
        <input
          id="owner-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          autoComplete="current-password"
          className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-navy"
        />
        {error && <p className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
        <button
          type="submit"
          className="mt-6 w-full rounded-full bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-deep"
        >
          Sign in to the inbox
        </button>
      </form>
    </div>
  );
}

function AuditCard({ enquiry }: { enquiry: Enquiry }) {
  const audit = getAudit(enquiry.id);
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">{enquiry.name} — {enquiry.service}</h3>
          <p className="mt-0.5 text-xs text-muted">Reference {enquiry.reference} · {enquiry.area}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            audit.status === "held" ? "bg-brick/15 text-brick" : "bg-success/15 text-success"
          }`}
        >
          {audit.status === "held" ? "Held for review" : "Passed"}
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {AUDIT_AXES.map((axis) => (
          <div key={axis}>
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-bold tracking-wide text-muted uppercase">{auditScoreLabel(axis)}</span>
              <span className="font-bold text-ink">{audit[axis]}/5</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-navy" style={{ width: `${(audit[axis] / 5) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      {audit.status === "held" && (
        <div className="mt-4 rounded-xl bg-brick/10 px-4 py-3 text-sm leading-relaxed">
          <p className="font-bold text-brick">Held reply — not sent</p>
          <p className="mt-1 text-ink">“{audit.heldReply}”</p>
          <p className="mt-1 text-muted">Why it was held: {audit.flagReason}</p>
          <p className="mt-1 text-muted">What was sent instead: “{audit.sentReply}”</p>
        </div>
      )}
    </article>
  );
}

export default function AdminPage() {
  const [entered, setEntered] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);

  useEffect(() => {
    setEnquiries(loadEnquiries());
  }, []);

  const setStatus = (id: string, status: EnquiryStatus) => {
    setEnquiries(updateEnquiryStatus(id, status));
  };

  const loadSeeded = () => setEnquiries(seedAndStoreEnquiries());

  const total = enquiries?.length ?? 0;
  const newCount = enquiries?.filter((e) => e.status === "new").length ?? 0;
  const inspectionCount = enquiries?.filter((e) => e.status === "inspection").length ?? 0;
  const heldCount = enquiries?.filter((e) => getAudit(e.id).status === "held").length ?? 0;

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

      {!entered ? (
        <div className="px-4 pt-10 pb-16">
          <OwnerSignIn onEnter={() => setEntered(true)} />
          <div className="mx-auto mt-10 max-w-6xl">
            <h2 className="font-display text-2xl font-bold text-navy">Reply audit — what the owner sees</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Every reply is checked before it is sent — facts against the business
              data, tone against the brand voice, promises against what the business
              can keep. Replies the check is unsure about are held for review instead
              of being sent. Every conversation is scored on resolution, accuracy,
              tone and handover.
            </p>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {seedEnquiries().map((e) => (
                <AuditCard key={e.id} enquiry={e} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold text-navy">Owner inbox</h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Qualified enquiries from the receptionist, with name, phone, issue, roof
                type, area, and inspection time — saved in this browser only.
              </p>
            </div>
            <button
              type="button"
              onClick={loadSeeded}
              className="rounded-full border border-navy px-5 py-2.5 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
            >
              Load enquiries
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total enquiries", value: total },
              { label: "New", value: newCount },
              { label: "Inspections booked", value: inspectionCount },
              { label: "Held for review", value: heldCount },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-line bg-white p-5">
                <p className="font-display text-3xl font-bold text-navy">{kpi.value}</p>
                <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">{kpi.label}</p>
              </div>
            ))}
          </div>

          {enquiries === null ? (
            <p className="mt-8 text-sm text-muted">Loading…</p>
          ) : enquiries.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
              <p className="font-bold text-ink">No enquiries yet</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Book an inspection in the live chat on the home page and it will appear
                here — or load the enquiries above to see the inbox in action.
              </p>
              <Link
                href="/#live-example"
                className="mt-5 inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
              >
                Open the live chat →
              </Link>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {enquiries.map((e) => (
                <article key={e.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-ink">{e.name}</h2>
                      <p className="mt-0.5 text-xs text-muted">
                        {e.phone} · Ref {e.reference} ·{" "}
                        {new Date(e.createdAt).toLocaleString("en-GB", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[e.status]}`}>
                      {STATUS_LABEL[e.status]}
                    </span>
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-6">
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Need</dt><dd className="mt-0.5 font-semibold text-ink">{e.issue}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Urgency</dt><dd className="mt-0.5 font-semibold text-ink">{e.urgency}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Roof</dt><dd className="mt-0.5 font-semibold text-ink">{e.roofType}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Area</dt><dd className="mt-0.5 font-semibold text-ink">{e.area}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Service</dt><dd className="mt-0.5 font-semibold text-ink">{e.service}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Inspection</dt><dd className="mt-0.5 font-semibold text-ink">{e.day} · {e.time}</dd></div>
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {e.status === "new" && (
                      <button
                        type="button"
                        onClick={() => setStatus(e.id, "contacted")}
                        className="rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-deep"
                      >
                        Mark contacted
                      </button>
                    )}
                    {e.status !== "inspection" && (
                      <button
                        type="button"
                        onClick={() => setStatus(e.id, "inspection")}
                        className="rounded-full border border-navy px-4 py-2 text-xs font-bold text-navy transition hover:bg-navy hover:text-white"
                      >
                        Mark inspection booked
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-12">
            <h2 className="font-display text-2xl font-bold text-navy">Reply audit</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Every reply is checked before it is sent — facts against the business
              data, tone against the brand voice, promises against what the business
              can keep. Replies the check is unsure about are held for review instead
              of being sent. Every conversation is scored on resolution, accuracy,
              tone and handover.
            </p>
            {enquiries && enquiries.length > 0 && (
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {enquiries.map((e) => (
                  <AuditCard key={e.id} enquiry={e} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
