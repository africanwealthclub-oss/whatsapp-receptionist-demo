"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  loadEnquiries,
  seedSampleEnquiries,
  updateEnquiryStatus,
  type Enquiry,
  type EnquiryStatus,
} from "../../lib/store";

const STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  viewing: "Viewing booked",
};

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: "bg-orange/15 text-orange",
  contacted: "bg-slate/15 text-slate",
  viewing: "bg-success/15 text-success",
};

function DemoLogin({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 shadow-xl">
      <p className="font-display text-2xl font-bold text-burgundy">Owner inbox — demo login</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        This demo inbox has no real account. Sign in with the sample credentials to see how
        qualified enquiries arrive.
      </p>
      <label className="mt-6 block text-xs font-bold tracking-wide text-muted uppercase">Email</label>
      <input
        value="demo@primehomes.sample"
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
        onClick={onEnter}
        className="mt-6 w-full rounded-full bg-burgundy px-5 py-3 text-sm font-bold text-white transition hover:bg-burgundy-deep"
      >
        Sign in to the demo inbox
      </button>
      <p className="mt-3 text-center text-xs text-muted">Sample credentials — nothing is sent anywhere.</p>
    </div>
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

  const loadSamples = () => setEnquiries(seedSampleEnquiries());

  const total = enquiries?.length ?? 0;
  const newCount = enquiries?.filter((e) => e.status === "new").length ?? 0;
  const viewingCount = enquiries?.filter((e) => e.status === "viewing").length ?? 0;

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
          <DemoLogin onEnter={() => setEntered(true)} />
        </div>
      ) : (
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold text-burgundy">Owner inbox</h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Qualified enquiries from the AI receptionist, with budget, area, property, and
                viewing time — saved in this browser only.
              </p>
            </div>
            <button
              type="button"
              onClick={loadSamples}
              className="rounded-full border border-burgundy px-5 py-2.5 text-sm font-bold text-burgundy transition hover:bg-burgundy hover:text-white"
            >
              Load 3 sample enquiries
            </button>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { label: "Total enquiries", value: total },
              { label: "New", value: newCount },
              { label: "Viewings booked", value: viewingCount },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-line bg-white p-5">
                <p className="font-display text-3xl font-bold text-burgundy">{kpi.value}</p>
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
                Book a viewing in the chat demo on the home page and it will appear here — or load
                the sample enquiries above to see the inbox in action.
              </p>
              <Link
                href="/#demo"
                className="mt-5 inline-block rounded-full bg-burgundy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-burgundy-deep"
              >
                Open the chat demo →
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
                        {new Date(e.createdAt).toLocaleString("en-GH", {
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
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-5">
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Need</dt><dd className="mt-0.5 font-semibold text-ink">{e.need}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Budget</dt><dd className="mt-0.5 font-semibold text-ink">{e.budgetLabel}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Area</dt><dd className="mt-0.5 font-semibold text-ink">{e.location}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Property</dt><dd className="mt-0.5 font-semibold text-ink">{e.property}</dd></div>
                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Viewing</dt><dd className="mt-0.5 font-semibold text-ink">{e.day} · {e.time}</dd></div>
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {e.status === "new" && (
                      <button
                        type="button"
                        onClick={() => setStatus(e.id, "contacted")}
                        className="rounded-full bg-burgundy px-4 py-2 text-xs font-bold text-white transition hover:bg-burgundy-deep"
                      >
                        Mark contacted
                      </button>
                    )}
                    {e.status !== "viewing" && (
                      <button
                        type="button"
                        onClick={() => setStatus(e.id, "viewing")}
                        className="rounded-full border border-burgundy px-4 py-2 text-xs font-bold text-burgundy transition hover:bg-burgundy hover:text-white"
                      >
                        Mark viewing booked
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
