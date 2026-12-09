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
import { ADMIN_AUTH_KEY } from "../../lib/auth";
import { AREAS, CONTACT } from "../../lib/services";
import { conversationSummary } from "../../lib/transcript";
import {
  averageAuditScore,
  averageFirstReplySeconds,
  bookingsMade,
  buildWeekly,
  followUpQueue,
} from "../../lib/weekly";
import WeeklyChart from "../../components/WeeklyChart";

// Owner sign-in for the Crown Roofing Co inbox.
const OWNER_EMAIL = "james@crownroofing.co.uk";
const OWNER_PASSWORD = "Crown-2026";

const SETTINGS_KEY = "nosyra-receptionist-settings:v1";
const REPLY_STYLES = ["Warm and direct", "Short and to the point", "Detailed and thorough"] as const;

interface Settings {
  businessName: string;
  areas: string;
  replyStyle: (typeof REPLY_STYLES)[number];
}

const DEFAULT_SETTINGS: Settings = {
  businessName: CONTACT.name,
  areas: AREAS.join(", "),
  replyStyle: "Warm and direct",
};

function loadSettings(): Settings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      businessName: parsed.businessName || DEFAULT_SETTINGS.businessName,
      areas: parsed.areas || DEFAULT_SETTINGS.areas,
      replyStyle:
        REPLY_STYLES.includes(parsed.replyStyle as (typeof REPLY_STYLES)[number])
          ? (parsed.replyStyle as (typeof REPLY_STYLES)[number])
          : DEFAULT_SETTINGS.replyStyle,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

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

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "conversations", label: "Conversations" },
  { id: "bookings", label: "Bookings" },
  { id: "audit", label: "Audit & QA" },
  { id: "followups", label: "Follow-ups" },
  { id: "settings", label: "Settings" },
] as const;

type TabId = (typeof TABS)[number]["id"];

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

function AuditBars({ enquiry }: { enquiry: Enquiry }) {
  const audit = getAudit(enquiry.id);
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {AUDIT_AXES.map((axis) => (
        <div key={axis}>
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-bold tracking-wide text-muted uppercase">{auditScoreLabel(axis)}</span>
            <span className="font-bold text-ink">{audit[axis]}/5</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
            <div
              className={`h-full rounded-full ${audit[axis] >= 4 ? "bg-navy" : "bg-brick"}`}
              style={{ width: `${(audit[axis] / 5) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function AuditCard({ enquiry }: { enquiry: Enquiry }) {
  const audit = getAudit(enquiry.id);
  const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">{enquiry.name} — {enquiry.service}</h3>
          <p className="mt-0.5 text-xs text-muted">Reference {enquiry.reference} · {enquiry.area} · Average {avg}/5</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            audit.status === "held" ? "bg-brick/15 text-brick" : "bg-success/15 text-success"
          }`}
        >
          {audit.status === "held" ? "Held for review" : "Passed"}
        </span>
      </div>
      <div className="mt-4">
        <AuditBars enquiry={enquiry} />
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

function ConversationCard({
  enquiry,
  onStatus,
}: {
  enquiry: Enquiry;
  onStatus: (id: string, status: EnquiryStatus) => void;
}) {
  const audit = getAudit(enquiry.id);
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">{enquiry.name}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {enquiry.phone} · Ref {enquiry.reference} ·{" "}
            {new Date(enquiry.createdAt).toLocaleString("en-GB", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              audit.status === "held" ? "bg-brick/15 text-brick" : "bg-success/15 text-success"
            }`}
          >
            {audit.status === "held" ? "Held for review" : "Passed"}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[enquiry.status]}`}>
            {STATUS_LABEL[enquiry.status]}
          </span>
        </div>
      </div>
      <p className="mt-3 rounded-lg bg-base px-3 py-2 text-sm leading-relaxed text-ink">
        <span className="font-bold text-navy">Summary: </span>
        {conversationSummary(enquiry)}
      </p>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-6">
        <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Need</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.issue}</dd></div>
        <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Urgency</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.urgency}</dd></div>
        <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Roof</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.roofType}</dd></div>
        <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Area</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.area}</dd></div>
        <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Service</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.service}</dd></div>
        <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Inspection</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.day} · {enquiry.time}</dd></div>
      </dl>
      <div className="mt-4">
        <AuditBars enquiry={enquiry} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {enquiry.status === "new" && (
          <button
            type="button"
            onClick={() => onStatus(enquiry.id, "contacted")}
            className="rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-deep"
          >
            Mark contacted
          </button>
        )}
        {enquiry.status !== "inspection" && (
          <button
            type="button"
            onClick={() => onStatus(enquiry.id, "inspection")}
            className="rounded-full border border-navy px-4 py-2 text-xs font-bold text-navy transition hover:bg-navy hover:text-white"
          >
            Mark inspection booked
          </button>
        )}
      </div>
    </article>
  );
}

export default function AdminPage() {
  const [entered, setEntered] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [tab, setTab] = useState<TabId>("overview");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [savedNote, setSavedNote] = useState("");

  useEffect(() => {
    setEnquiries(loadEnquiries());
    setSettings(loadSettings());
    try {
      if (window.sessionStorage.getItem(ADMIN_AUTH_KEY) === "1") setEntered(true);
    } catch {
      // storage unavailable — normal sign-in still works
    }
  }, []);

  const setStatus = (id: string, status: EnquiryStatus) => {
    setEnquiries(updateEnquiryStatus(id, status));
  };

  const loadSeeded = () => setEnquiries(seedAndStoreEnquiries());

  const signOut = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
    setEntered(false);
  };

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      setSavedNote("Saved — these settings are stored in this browser only.");
    } catch {
      setSavedNote("Could not save — browser storage is unavailable.");
    }
  };

  const list = enquiries ?? [];
  const weekly = buildWeekly(list);
  const totalConversations = list.length;
  const totalBookings = bookingsMade(list).length;
  const avgReply = averageFirstReplySeconds(list);
  const avgAudit = averageAuditScore(list);
  const held = list.filter((e) => getAudit(e.id).status === "held");
  const followUps = followUpQueue(list);

  return (
    <main className="min-h-screen bg-base">
      {!entered ? (
        <>
          <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-base font-extrabold text-white">N</span>
              <span className="font-display text-xl font-bold text-navy">
                Nosyra <span className="text-cyan">Receptionist</span>
              </span>
            </Link>
            <Link href="/" className="text-sm font-semibold text-ink hover:text-navy">← Back to the site</Link>
          </header>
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
        </>
      ) : (
        <div className="lg:flex">
          {/* Sidebar */}
          <aside className="shrink-0 border-b border-line bg-navy-deep text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:flex-col lg:border-b-0">
            <div className="flex items-center justify-between px-5 py-4 lg:block">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan text-base font-extrabold text-navy-deep">N</span>
                <span className="font-display text-lg font-bold">
                  Nosyra <span className="text-cyan">Receptionist</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="rounded-full border border-white/40 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/10 lg:hidden"
              >
                Sign out
              </button>
            </div>
            <p className="hidden px-5 pt-1 pb-2 text-xs font-bold tracking-wide text-white/50 uppercase lg:block">
              {settings.businessName} · Owner dashboard
            </p>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-2 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={tab === t.id ? "page" : undefined}
                  className={`shrink-0 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    tab === t.id ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {t.label}
                  {t.id === "followups" && followUps.length > 0 && (
                    <span className="ml-2 rounded-full bg-cyan px-2 py-0.5 text-[11px] font-extrabold text-navy-deep">
                      {followUps.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <div className="mt-auto hidden p-5 lg:block">
              <p className="text-xs leading-relaxed text-white/60">
                Signed in as James · {CONTACT.name}
              </p>
              <button
                type="button"
                onClick={signOut}
                className="mt-3 w-full rounded-full border border-white/40 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/10"
              >
                Sign out
              </button>
              <p className="mt-3 text-xs text-white/60">
                <Link href="/" className="underline hover:text-white">← Back to the site</Link>
              </p>
            </div>
          </aside>

          {/* Content */}
          <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {tab === "overview" && (
              <section>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-3xl font-bold text-navy">Overview</h1>
                    <p className="mt-1 text-sm text-muted">
                      {settings.businessName} · Last 7 days · Enquiries are saved in this browser only.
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

                <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
                  {/* North-star number (Stripe pattern): bookings made, front and centre */}
                  <div className="col-span-2 rounded-2xl bg-navy p-5 text-white shadow-md sm:col-span-1 xl:col-span-1">
                    <p className="font-display text-4xl font-bold tabular-nums">{totalBookings}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-cyan uppercase">Bookings made</p>
                    <p className="mt-2 text-xs leading-relaxed text-white/75">
                      {totalBookings} of {totalConversations} enquiries have a confirmed day and time.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab("bookings")}
                      className="mt-3 text-xs font-bold text-cyan underline hover:text-white"
                    >
                      See bookings →
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("conversations")}
                    className="rounded-2xl border border-line bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{totalConversations}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Conversations answered</p>
                    <p className="mt-2 text-xs text-muted">Every enquiry Sarah handled, last 7 days.</p>
                    <p className="mt-3 text-xs font-bold text-navy">See conversations →</p>
                  </button>
                  <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">
                      {avgReply > 0 ? `${avgReply} sec` : "—"}
                    </p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Avg first reply</p>
                    <p className="mt-2 text-xs text-muted">Sarah answers in seconds, day and night.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("audit")}
                    className="rounded-2xl border border-line bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">
                      {avgAudit > 0 ? `${avgAudit} / 5` : "—"}
                    </p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Average audit score</p>
                    <p className="mt-2 text-xs text-muted">Resolution, accuracy, tone and handover.</p>
                    <p className="mt-3 text-xs font-bold text-navy">See audit &amp; QA →</p>
                  </button>
                </div>

                <div className="mt-6 grid gap-4 xl:grid-cols-3">
                  <div className="rounded-2xl border border-line bg-white p-5 xl:col-span-2">
                    <h2 className="text-base font-bold text-ink">Activity — last 7 days</h2>
                    <p className="mt-1 text-xs text-muted">
                      Day totals add up to the KPIs above: {totalConversations} conversations, {totalBookings} bookings.
                    </p>
                    <div className="mt-4">
                      <WeeklyChart days={weekly} />
                    </div>
                  </div>
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <h2 className="text-base font-bold text-ink">Needs attention</h2>
                    {held.length === 0 && followUps.length === 0 ? (
                      <p className="mt-2 text-sm text-muted">Nothing waiting — no held replies and no quiet quotes.</p>
                    ) : (
                      <ul className="mt-3 space-y-3 text-sm">
                        {held.map((e) => (
                          <li key={e.id} className="rounded-xl bg-brick/10 px-3.5 py-3">
                            <p className="font-bold text-brick">Held reply — {e.name}</p>
                            <p className="mt-1 leading-relaxed text-muted">
                              {getAudit(e.id).flagReason} Review it in the Audit &amp; QA tab.
                            </p>
                          </li>
                        ))}
                        {followUps.map((f) => (
                          <li key={f.enquiry.id} className="rounded-xl bg-base px-3.5 py-3">
                            <p className="font-bold text-ink">Follow up — {f.enquiry.name}</p>
                            <p className="mt-1 leading-relaxed text-muted">{f.action}</p>
                            <p className="mt-1 text-xs font-bold text-navy">Due: {f.due}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-line bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-bold text-ink">Latest conversations</h2>
                    <button
                      type="button"
                      onClick={() => setTab("conversations")}
                      className="text-sm font-bold text-navy underline"
                    >
                      See all →
                    </button>
                  </div>
                  {enquiries === null || list.length === 0 ? (
                    <p className="mt-3 text-sm text-muted">
                      No enquiries yet. Book an inspection in the live chat on the home page, or load the enquiries above.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {list.slice(0, 3).map((e) => (
                        <div key={e.id} className="rounded-xl bg-base px-4 py-3 text-sm transition hover:bg-line/40">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-ink">{e.name} · {e.service} · {e.area}</span>
                            <span className="text-muted">
                              {e.day} · {e.time} · Ref {e.reference}
                              <span className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[e.status]}`}>
                                {STATUS_LABEL[e.status]}
                              </span>
                            </span>
                          </div>
                          <p className="mt-1 leading-relaxed text-muted">{conversationSummary(e)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {tab === "conversations" && (
              <section>
                <h1 className="font-display text-3xl font-bold text-navy">Conversations</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                  Every enquiry the receptionist qualified, with the visitor&apos;s details and the
                  reply-audit scores for that conversation.
                </p>
                {enquiries === null || list.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
                    <p className="font-bold text-ink">No enquiries yet</p>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                      Book an inspection in the live chat on the home page and it will appear
                      here — or load the enquiries from the Overview tab.
                    </p>
                    <Link
                      href="/#live-example"
                      className="mt-5 inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
                    >
                      Open the live chat →
                    </Link>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {list.map((e) => (
                      <ConversationCard key={e.id} enquiry={e} onStatus={setStatus} />
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === "bookings" && (
              <section>
                <h1 className="font-display text-3xl font-bold text-navy">Bookings</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                  Inspections the receptionist booked. Every booking carries the reference the
                  calendar returned when the booking was written — no booking exists without one.
                </p>
                {list.length === 0 ? (
                  <p className="mt-6 text-sm text-muted">No bookings yet. Load the enquiries from the Overview tab.</p>
                ) : (
                  <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
                    <div className="hidden grid-cols-5 gap-2 border-b border-line bg-base px-5 py-3 text-xs font-bold tracking-wide text-muted uppercase md:grid">
                      <span>Reference</span><span>Customer</span><span>Service</span><span>Day &amp; time</span><span>Status</span>
                    </div>
                    {list.map((e) => (
                      <div
                        key={e.id}
                        className="grid grid-cols-1 gap-1 border-b border-line px-5 py-4 text-sm transition last:border-0 hover:bg-base md:grid-cols-5 md:gap-2 md:items-center"
                      >
                        <span className="font-bold text-navy tabular-nums">{e.reference}</span>
                        <span className="font-semibold text-ink">{e.name} · {e.area}</span>
                        <span className="text-muted">{e.service}</span>
                        <span className="text-muted">{e.day} · {e.time}</span>
                        <span>
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_STYLE[e.status]}`}>
                            {STATUS_LABEL[e.status]}
                          </span>
                          {e.day === "To confirm" && (
                            <span className="ml-2 text-xs font-bold text-brick">Time to confirm</span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-4 text-sm text-muted">
                  {totalBookings} of {totalConversations} enquiries have a confirmed day and time. Michael Okafor&apos;s
                  chimney enquiry is waiting on a price from James before a time can be agreed.
                </p>
              </section>
            )}

            {tab === "audit" && (
              <section>
                <h1 className="font-display text-3xl font-bold text-navy">Audit &amp; QA</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                  Every reply is checked before it is sent — facts against the business data,
                  tone against the brand voice, promises against what the business can keep.
                  Replies the check is unsure about are held for review instead of being sent.
                  Every conversation is scored on resolution, accuracy, tone and handover (1–5).
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{avgAudit > 0 ? `${avgAudit} / 5` : "—"}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Average score</p>
                  </div>
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{list.length - held.length}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Replies passed</p>
                  </div>
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{held.length}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Held for review</p>
                  </div>
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">
                      {list.length > 0 ? `${Math.round(((list.length - held.length) / list.length) * 100)}%` : "—"}
                    </p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Pass rate</p>
                  </div>
                </div>
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  {list.map((e) => (
                    <AuditCard key={e.id} enquiry={e} />
                  ))}
                </div>
              </section>
            )}

            {tab === "followups" && (
              <section>
                <h1 className="font-display text-3xl font-bold text-navy">Follow-ups</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                  Quotes that went quiet, chased before they are lost. The receptionist
                  follows up on quotes that have not been booked yet — politely, and only
                  once the owner has had a chance to look.
                </p>
                {followUps.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
                    <p className="font-bold text-ink">Follow-up queue is clear</p>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                      No quiet quotes right now. When a quote goes unanswered, it will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {followUps.map((f) => (
                      <article key={f.enquiry.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h2 className="text-base font-bold text-ink">{f.enquiry.name} — {f.enquiry.service}</h2>
                            <p className="mt-0.5 text-xs text-muted">
                              {f.enquiry.phone} · Ref {f.enquiry.reference} · {f.enquiry.area}
                            </p>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[f.enquiry.status]}`}>
                            {STATUS_LABEL[f.enquiry.status]}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-ink">
                          <span className="font-bold">Next action: </span>{f.action}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          <span className="font-bold text-navy">Due: </span>{f.due}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {f.enquiry.status === "new" && (
                            <button
                              type="button"
                              onClick={() => setStatus(f.enquiry.id, "contacted")}
                              className="rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-deep"
                            >
                              Mark contacted
                            </button>
                          )}
                          {f.enquiry.status !== "inspection" && (
                            <button
                              type="button"
                              onClick={() => setStatus(f.enquiry.id, "inspection")}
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
              </section>
            )}

            {tab === "settings" && (
              <section>
                <h1 className="font-display text-3xl font-bold text-navy">Settings</h1>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                  How the receptionist presents the business. Saved in this browser only.
                </p>
                <form onSubmit={saveSettings} className="mt-6 max-w-xl rounded-2xl border border-line bg-white p-6 shadow-sm">
                  <label htmlFor="set-business" className="block text-xs font-bold tracking-wide text-muted uppercase">Business name</label>
                  <input
                    id="set-business"
                    type="text"
                    value={settings.businessName}
                    onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink outline-none focus:border-navy"
                  />
                  <label htmlFor="set-areas" className="mt-5 block text-xs font-bold tracking-wide text-muted uppercase">Areas covered</label>
                  <input
                    id="set-areas"
                    type="text"
                    value={settings.areas}
                    onChange={(e) => setSettings({ ...settings, areas: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink outline-none focus:border-navy"
                  />
                  <p className="mt-1.5 text-xs text-muted">Separate areas with commas.</p>
                  <label htmlFor="set-style" className="mt-5 block text-xs font-bold tracking-wide text-muted uppercase">Reply style</label>
                  <select
                    id="set-style"
                    value={settings.replyStyle}
                    onChange={(e) =>
                      setSettings({ ...settings, replyStyle: e.target.value as Settings["replyStyle"] })
                    }
                    className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2.5 text-sm text-ink outline-none focus:border-navy"
                  >
                    {REPLY_STYLES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-muted">
                    Warm and direct is Sarah&apos;s usual voice — short, natural messages, plain language.
                  </p>
                  <button
                    type="submit"
                    className="mt-6 rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
                  >
                    Save settings
                  </button>
                  {savedNote && <p className="mt-3 text-sm font-semibold text-success">{savedNote}</p>}
                </form>
                <div className="mt-6 max-w-xl rounded-2xl border border-line bg-white p-6">
                  <h2 className="text-base font-bold text-ink">Business details</h2>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-muted">Phone</dt><dd className="font-semibold text-ink">{CONTACT.phone}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink">{CONTACT.email}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">Based in</dt><dd className="font-semibold text-ink">{CONTACT.city}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">Owner</dt><dd className="font-semibold text-ink">{CONTACT.owner}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">Receptionist</dt><dd className="font-semibold text-ink">{CONTACT.receptionist}</dd></div>
                  </dl>
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
