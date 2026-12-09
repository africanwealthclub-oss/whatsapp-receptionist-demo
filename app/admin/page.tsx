"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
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
import { conversationSummary, suggestedNextAction } from "../../lib/transcript";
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

// Colour is reserved for state and meaning only (AdminLTE / Vercel pattern):
// amber = needs action, navy = in progress, green = booked.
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

// --- Shared page template (Supabase pattern): every tab uses the same
// header, the same table scaffolding and the same empty state. ---

function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-line bg-white px-6 py-10 text-center">
      <p className="font-bold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function StatusPill({ status }: { status: EnquiryStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function AuditPill({ enquiry }: { enquiry: Enquiry }) {
  const audit = getAudit(enquiry.id);
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${
        audit.status === "held" ? "bg-brick/15 text-brick" : "bg-success/15 text-success"
      }`}
    >
      {audit.status === "held" ? "Held for review" : "Passed"}
    </span>
  );
}

// AI summary as a first-class surface (Attio pattern): the summary and the
// suggested next action as a designed component, with the full data
// underneath it for the owner to drill into.
function AiSummaryBlock({ enquiry }: { enquiry: Enquiry }) {
  return (
    <div className="rounded-lg border-l-4 border-cyan bg-base px-4 py-3">
      <p className="text-[11px] font-bold tracking-wide text-navy uppercase">AI summary</p>
      <p className="mt-1 text-sm leading-relaxed text-ink">{conversationSummary(enquiry)}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink">
        <span className="font-bold text-navy">Suggested next action: </span>
        {suggestedNextAction(enquiry)}
      </p>
    </div>
  );
}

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
    <div className="mx-auto max-w-md rounded-xl border border-line bg-white p-8">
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
            <span className="font-bold text-ink tabular-nums">{audit[axis]}/5</span>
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
    <article className="rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">{enquiry.name} — {enquiry.service}</h3>
          <p className="mt-0.5 text-xs text-muted">Reference {enquiry.reference} · {enquiry.area} · Average {avg}/5</p>
        </div>
        <AuditPill enquiry={enquiry} />
      </div>
      <div className="mt-4">
        <AuditBars enquiry={enquiry} />
      </div>
      {audit.status === "held" && (
        <div className="mt-4 rounded-lg bg-brick/10 px-4 py-3 text-sm leading-relaxed">
          <p className="font-bold text-brick">Held reply — not sent</p>
          <p className="mt-1 text-ink">“{audit.heldReply}”</p>
          <p className="mt-1 text-muted">Why it was held: {audit.flagReason}</p>
          <p className="mt-1 text-muted">What was sent instead: “{audit.sentReply}”</p>
        </div>
      )}
    </article>
  );
}

// Stripe pattern: the table is the product. Impeccable column alignment,
// right-aligned tabular numerals, muted gridlines, and an expandable row
// (progressive disclosure) that holds the full detail without losing
// your place in the list.
function TableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        {children}
      </table>
    </div>
  );
}

const TH = "px-4 py-3 text-left text-[11px] font-bold tracking-wide text-muted uppercase whitespace-nowrap";
const TD = "px-4 py-3.5 align-top";
const TD_NUM = "px-4 py-3.5 align-top text-right tabular-nums whitespace-nowrap";

export default function AdminPage() {
  const [entered, setEntered] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [tab, setTab] = useState<TabId>("overview");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [savedNote, setSavedNote] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [heldOpenId, setHeldOpenId] = useState<string | null>(null);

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

  // Drill-down that never loses your place (Stripe pattern): from a
  // booking row straight into the same conversation, expanded, in the
  // Conversations tab.
  const openConversation = (id: string) => {
    setExpandedId(id);
    setTab("conversations");
  };

  const list = enquiries ?? [];
  const weekly = buildWeekly(list);
  const totalConversations = list.length;
  const totalBookings = bookingsMade(list).length;
  const avgReply = averageFirstReplySeconds(list);
  const avgAudit = averageAuditScore(list);
  const held = list.filter((e) => getAudit(e.id).status === "held");
  const followUps = followUpQueue(list);

  // Overview AI summary — composed only from the numbers above, so it can
  // never disagree with the KPIs, the chart, or the lists.
  const summaryNextAction =
    held.length > 0
      ? "Review the held reply first — it is the only reply waiting on you."
      : followUps.length > 0
        ? `Chase the quiet quote — ${followUps[0].enquiry.name} is still waiting.`
        : "Nothing waiting — every enquiry is booked or answered.";
  const summaryText =
    list.length === 0
      ? "No conversations yet. When the receptionist answers an enquiry, the summary will appear here."
      : `${totalConversations} conversation${totalConversations === 1 ? "" : "s"} answered in the last 7 days, ` +
        `${totalBookings} inspection${totalBookings === 1 ? "" : "s"} booked, average first reply ${avgReply} seconds, ` +
        `average audit score ${avgAudit} out of 5. ` +
        (held.length > 0
          ? `${held.length} reply held for review (${held.map((e) => e.name).join(", ")}). `
          : "No replies held. ") +
        (followUps.length > 0
          ? `${followUps.length} follow-up${followUps.length === 1 ? "" : "s"} waiting.`
          : "No follow-ups waiting.");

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
          {/* Sidebar — brand chrome only; colour inside the content is state. */}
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
                <PageHeader
                  title="Overview"
                  description={`${settings.businessName} · Last 7 days · Enquiries are saved in this browser only.`}
                  action={
                    <button
                      type="button"
                      onClick={loadSeeded}
                      className="rounded-full border border-navy px-5 py-2.5 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
                    >
                      Load enquiries
                    </button>
                  }
                />

                {/* KPI hierarchy (AdminLTE): one primary number top-left in the
                    largest type — Bookings made — secondary KPIs sized down
                    from it. Four KPIs, no more. */}
                <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
                  <div className="col-span-2 rounded-xl bg-navy p-5 text-white sm:col-span-1 xl:col-span-1">
                    <p className="font-display text-5xl font-bold tabular-nums">{totalBookings}</p>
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
                    className="rounded-xl border border-line bg-white p-5 text-left transition hover:border-navy/40"
                  >
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{totalConversations}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Conversations answered</p>
                    <p className="mt-2 text-xs text-muted">Every enquiry Sarah handled, last 7 days.</p>
                    <p className="mt-3 text-xs font-bold text-navy">See conversations →</p>
                  </button>
                  <div className="rounded-xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">
                      {avgReply > 0 ? `${avgReply} sec` : "—"}
                    </p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Avg first reply</p>
                    <p className="mt-2 text-xs text-muted">Sarah answers in seconds, day and night.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("audit")}
                    className="rounded-xl border border-line bg-white p-5 text-left transition hover:border-navy/40"
                  >
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">
                      {avgAudit > 0 ? `${avgAudit} / 5` : "—"}
                    </p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Average audit score</p>
                    <p className="mt-2 text-xs text-muted">Resolution, accuracy, tone and handover.</p>
                    <p className="mt-3 text-xs font-bold text-navy">See audit &amp; QA →</p>
                  </button>
                </div>

                {/* AI summary as a first-class surface (Attio pattern): the
                    summary and the suggested next action as a designed
                    component, with the data underneath it to drill into. */}
                <div className="mt-6 rounded-xl border-l-4 border-cyan bg-white px-5 py-4">
                  <p className="text-[11px] font-bold tracking-wide text-navy uppercase">AI summary — last 7 days</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">{summaryText}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    <span className="font-bold text-navy">Suggested next action: </span>
                    {summaryNextAction}
                  </p>
                </div>

                <div className="mt-6 grid gap-4 xl:grid-cols-3">
                  <div className="rounded-xl border border-line bg-white p-5 xl:col-span-2">
                    <h2 className="text-base font-bold text-ink">Activity — last 7 days</h2>
                    <p className="mt-1 text-xs text-muted">
                      Day totals add up to the KPIs above: {totalConversations} conversations, {totalBookings} bookings.
                    </p>
                    <div className="mt-4">
                      <WeeklyChart days={weekly} />
                    </div>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-5">
                    <h2 className="text-base font-bold text-ink">Needs attention</h2>
                    {held.length === 0 && followUps.length === 0 ? (
                      <p className="mt-2 text-sm text-muted">Nothing waiting — no held replies and no quiet quotes.</p>
                    ) : (
                      <ul className="mt-3 space-y-3 text-sm">
                        {held.map((e) => (
                          <li key={e.id} className="rounded-lg bg-brick/10 px-3.5 py-3">
                            <p className="font-bold text-brick">Held reply — {e.name}</p>
                            <p className="mt-1 leading-relaxed text-muted">
                              {getAudit(e.id).flagReason} Review it in the Audit &amp; QA tab.
                            </p>
                          </li>
                        ))}
                        {followUps.map((f) => (
                          <li key={f.enquiry.id} className="rounded-lg bg-base px-3.5 py-3">
                            <p className="font-bold text-ink">Follow up — {f.enquiry.name}</p>
                            <p className="mt-1 leading-relaxed text-muted">{f.action}</p>
                            <p className="mt-1 text-xs font-bold text-navy">Due: {f.due}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="mt-6">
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
                    <div className="overflow-x-auto rounded-xl border border-line bg-white">
                      <table className="w-full min-w-[720px] border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-line">
                            <th className={TH}>Customer</th>
                            <th className={TH}>Summary</th>
                            <th className={TH}>Inspection</th>
                            <th className={TH}>Audit</th>
                            <th className={TH}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {list.slice(0, 3).map((e) => (
                            <tr
                              key={e.id}
                              onClick={() => openConversation(e.id)}
                              className="cursor-pointer border-b border-line transition last:border-0 hover:bg-base"
                            >
                              <td className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                {e.name}
                                <span className="block text-xs font-normal text-muted">Ref {e.reference} · {e.area}</span>
                              </td>
                              <td className={`${TD} leading-relaxed text-muted`}>{conversationSummary(e)}</td>
                              <td className={`${TD} whitespace-nowrap text-muted`}>{e.day} · {e.time}</td>
                              <td className={TD_NUM}><AuditPill enquiry={e} /></td>
                              <td className={TD}><StatusPill status={e.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            )}

            {tab === "conversations" && (
              <section>
                <PageHeader
                  title="Conversations"
                  description="Every enquiry the receptionist qualified, with the visitor's details and the reply-audit scores for that conversation. Select a row to see the full detail."
                />
                {enquiries === null || list.length === 0 ? (
                  <EmptyState
                    title="No enquiries yet"
                    body="When the receptionist answers an enquiry, it will appear here with its summary, audit scores and next action. Book an inspection in the live chat on the home page, or load the enquiries from the Overview tab."
                    action={
                      <Link
                        href="/#live-example"
                        className="inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
                      >
                        Open the live chat →
                      </Link>
                    }
                  />
                ) : (
                  <TableShell>
                    <thead>
                      <tr className="border-b border-line">
                        <th className={TH}>Customer</th>
                        <th className={TH}>Summary</th>
                        <th className={TH}>Need</th>
                        <th className={TH}>Inspection</th>
                        <th className={`${TH} text-right`}>Audit</th>
                        <th className={TH}>Status</th>
                        <th className={TH}><span className="sr-only">Detail</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((e) => {
                        const audit = getAudit(e.id);
                        const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
                        const open = expandedId === e.id;
                        return (
                          <Fragment key={e.id}>
                            <tr
                              onClick={() => setExpandedId(open ? null : e.id)}
                              className="cursor-pointer border-b border-line transition hover:bg-base"
                            >
                              <td className={`${TD} font-semibold text-ink`}>
                                {e.name}
                                <span className="block text-xs font-normal text-muted">
                                  {e.phone} · Ref {e.reference}
                                </span>
                                <span className="block text-xs font-normal text-muted">
                                  {new Date(e.createdAt).toLocaleString("en-GB", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </td>
                              <td className={`${TD} leading-relaxed text-muted`}>{conversationSummary(e)}</td>
                              <td className={`${TD} whitespace-nowrap text-muted`}>{e.issue}</td>
                              <td className={`${TD} whitespace-nowrap text-muted`}>{e.day} · {e.time}</td>
                              <td className={TD_NUM}>
                                <span className="font-bold text-ink">{avg}</span>
                                <span className="text-muted"> / 5</span>
                              </td>
                              <td className={TD}><StatusPill status={e.status} /></td>
                              <td className={`${TD} text-right`}>
                                <button
                                  type="button"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    setExpandedId(open ? null : e.id);
                                  }}
                                  aria-expanded={open}
                                  className="text-xs font-bold whitespace-nowrap text-navy underline"
                                >
                                  {open ? "Hide ↑" : "Details ↓"}
                                </button>
                              </td>
                            </tr>
                            {open && (
                              <tr className="border-b border-line bg-base/60">
                                <td colSpan={7} className="px-4 py-4">
                                  <AiSummaryBlock enquiry={e} />
                                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-6">
                                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Need</dt><dd className="mt-0.5 font-semibold text-ink">{e.issue}</dd></div>
                                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Urgency</dt><dd className="mt-0.5 font-semibold text-ink">{e.urgency}</dd></div>
                                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Roof</dt><dd className="mt-0.5 font-semibold text-ink">{e.roofType}</dd></div>
                                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Area</dt><dd className="mt-0.5 font-semibold text-ink">{e.area}</dd></div>
                                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Service</dt><dd className="mt-0.5 font-semibold text-ink">{e.service}</dd></div>
                                    <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Inspection</dt><dd className="mt-0.5 font-semibold text-ink">{e.day} · {e.time}</dd></div>
                                  </dl>
                                  <div className="mt-4">
                                    <AuditBars enquiry={e} />
                                  </div>
                                  {audit.status === "held" && (
                                    <div className="mt-4 rounded-lg bg-brick/10 px-4 py-3 text-sm leading-relaxed">
                                      <p className="font-bold text-brick">Held reply — not sent</p>
                                      <p className="mt-1 text-ink">“{audit.heldReply}”</p>
                                      <p className="mt-1 text-muted">Why it was held: {audit.flagReason}</p>
                                      <p className="mt-1 text-muted">What was sent instead: “{audit.sentReply}”</p>
                                    </div>
                                  )}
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
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </TableShell>
                )}
              </section>
            )}

            {tab === "bookings" && (
              <section>
                <PageHeader
                  title="Bookings"
                  description="Inspections the receptionist booked. Every booking carries the reference the calendar returned when the booking was written — no booking exists without one. Select a row to open the conversation."
                />
                {list.length === 0 ? (
                  <EmptyState
                    title="No bookings yet"
                    body="When the receptionist books an inspection, it will appear here with its calendar reference, day and time. Book one in the live chat on the home page, or load the enquiries from the Overview tab."
                    action={
                      <Link
                        href="/#live-example"
                        className="inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
                      >
                        Open the live chat →
                      </Link>
                    }
                  />
                ) : (
                  <>
                    <TableShell>
                      <thead>
                        <tr className="border-b border-line">
                          <th className={TH}>Reference</th>
                          <th className={TH}>Customer</th>
                          <th className={TH}>Service</th>
                          <th className={TH}>Day &amp; time</th>
                          <th className={`${TH} text-right`}>Audit</th>
                          <th className={TH}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {list.map((e) => {
                          const audit = getAudit(e.id);
                          const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
                          return (
                            <tr
                              key={e.id}
                              onClick={() => openConversation(e.id)}
                              className="cursor-pointer border-b border-line transition last:border-0 hover:bg-base"
                            >
                              <td className={`${TD} font-bold whitespace-nowrap text-navy tabular-nums`}>{e.reference}</td>
                              <td className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                {e.name}
                                <span className="block text-xs font-normal text-muted">{e.area}</span>
                              </td>
                              <td className={`${TD} text-muted`}>{e.service}</td>
                              <td className={`${TD} whitespace-nowrap text-muted`}>
                                {e.day} · {e.time}
                                {e.day === "To confirm" && (
                                  <span className="block text-xs font-bold text-brick">Time to confirm</span>
                                )}
                              </td>
                              <td className={TD_NUM}>
                                <span className="font-bold text-ink">{avg}</span>
                                <span className="text-muted"> / 5</span>
                              </td>
                              <td className={TD}><StatusPill status={e.status} /></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </TableShell>
                    <p className="mt-4 text-sm text-muted">
                      {totalBookings} of {totalConversations} enquiries have a confirmed day and time. Michael Okafor&apos;s
                      chimney enquiry is waiting on a price from James before a time can be agreed.
                    </p>
                  </>
                )}
              </section>
            )}

            {tab === "audit" && (
              <section>
                <PageHeader
                  title="Audit & QA"
                  description="Every reply is checked before it is sent — facts against the business data, tone against the brand voice, promises against what the business can keep. Replies the check is unsure about are held for review instead of being sent. Every conversation is scored on resolution, accuracy, tone and handover (1–5)."
                />
                <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{avgAudit > 0 ? `${avgAudit} / 5` : "—"}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Average score</p>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{list.length - held.length}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Replies passed</p>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">{held.length}</p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Held for review</p>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-5">
                    <p className="font-display text-3xl font-bold text-navy tabular-nums">
                      {list.length > 0 ? `${Math.round(((list.length - held.length) / list.length) * 100)}%` : "—"}
                    </p>
                    <p className="mt-1 text-xs font-bold tracking-wide text-muted uppercase">Pass rate</p>
                  </div>
                </div>
                {list.length === 0 ? (
                  <EmptyState
                    title="No conversations to audit yet"
                    body="When the receptionist answers an enquiry, every reply is scored here on resolution, accuracy, tone and handover — and any reply the check is unsure about is held for review instead of being sent."
                    action={
                      <Link
                        href="/#live-example"
                        className="inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
                      >
                        Open the live chat →
                      </Link>
                    }
                  />
                ) : (
                  <TableShell>
                    <thead>
                      <tr className="border-b border-line">
                        <th className={TH}>Conversation</th>
                        <th className={`${TH} text-right`}>Resolution</th>
                        <th className={`${TH} text-right`}>Accuracy</th>
                        <th className={`${TH} text-right`}>Tone</th>
                        <th className={`${TH} text-right`}>Handover</th>
                        <th className={`${TH} text-right`}>Average</th>
                        <th className={TH}>Result</th>
                        <th className={TH}><span className="sr-only">Detail</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((e) => {
                        const audit = getAudit(e.id);
                        const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
                        const open = heldOpenId === e.id;
                        return (
                          <Fragment key={e.id}>
                            <tr className="border-b border-line transition hover:bg-base">
                              <td className={`${TD} font-semibold text-ink`}>
                                {e.name} — {e.service}
                                <span className="block text-xs font-normal text-muted">Reference {e.reference} · {e.area}</span>
                              </td>
                              <td className={`${TD_NUM} ${audit.resolution < 4 ? "font-bold text-brick" : ""}`}>{audit.resolution}/5</td>
                              <td className={`${TD_NUM} ${audit.accuracy < 4 ? "font-bold text-brick" : ""}`}>{audit.accuracy}/5</td>
                              <td className={`${TD_NUM} ${audit.tone < 4 ? "font-bold text-brick" : ""}`}>{audit.tone}/5</td>
                              <td className={`${TD_NUM} ${audit.handover < 4 ? "font-bold text-brick" : ""}`}>{audit.handover}/5</td>
                              <td className={`${TD_NUM} font-bold text-ink`}>{avg}/5</td>
                              <td className={TD}><AuditPill enquiry={e} /></td>
                              <td className={TD}>
                                {audit.status === "held" ? (
                                  <button
                                    type="button"
                                    onClick={() => setHeldOpenId(open ? null : e.id)}
                                    aria-expanded={open}
                                    className="text-xs font-bold whitespace-nowrap text-brick underline"
                                  >
                                    {open ? "Hide ↑" : "Why held? ↓"}
                                  </button>
                                ) : (
                                  <span className="text-xs text-muted">—</span>
                                )}
                              </td>
                            </tr>
                            {open && audit.status === "held" && (
                              <tr className="border-b border-line bg-base/60">
                                <td colSpan={8} className="px-4 py-4 text-sm leading-relaxed">
                                  <p className="font-bold text-brick">Held reply — not sent</p>
                                  <p className="mt-1 text-ink">“{audit.heldReply}”</p>
                                  <p className="mt-1 text-muted">Why it was held: {audit.flagReason}</p>
                                  <p className="mt-1 text-muted">What was sent instead: “{audit.sentReply}”</p>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </TableShell>
                )}
              </section>
            )}

            {tab === "followups" && (
              <section>
                <PageHeader
                  title="Follow-ups"
                  description="Quotes that went quiet, chased before they are lost. The receptionist follows up on quotes that have not been booked yet — politely, and only once the owner has had a chance to look."
                />
                {followUps.length === 0 ? (
                  <EmptyState
                    title="Follow-up queue is clear"
                    body="No quiet quotes right now. When a quote goes unanswered, it will appear here with the next action and its due time — so nothing is chased too early or forgotten."
                    action={
                      <button
                        type="button"
                        onClick={() => setTab("conversations")}
                        className="inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
                      >
                        See conversations →
                      </button>
                    }
                  />
                ) : (
                  <TableShell>
                    <thead>
                      <tr className="border-b border-line">
                        <th className={TH}>Customer</th>
                        <th className={TH}>Next action</th>
                        <th className={TH}>Due</th>
                        <th className={TH}>Status</th>
                        <th className={TH}><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {followUps.map((f) => (
                        <tr key={f.enquiry.id} className="border-b border-line transition last:border-0 hover:bg-base">
                          <td className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                            {f.enquiry.name} — {f.enquiry.service}
                            <span className="block text-xs font-normal text-muted">
                              {f.enquiry.phone} · Ref {f.enquiry.reference} · {f.enquiry.area}
                            </span>
                          </td>
                          <td className={`${TD} leading-relaxed text-muted`}>{f.action}</td>
                          <td className={`${TD} whitespace-nowrap font-semibold text-navy`}>{f.due}</td>
                          <td className={TD}><StatusPill status={f.enquiry.status} /></td>
                          <td className={TD}>
                            <span className="flex flex-wrap gap-2">
                              {f.enquiry.status === "new" && (
                                <button
                                  type="button"
                                  onClick={() => setStatus(f.enquiry.id, "contacted")}
                                  className="rounded-full bg-navy px-4 py-2 text-xs font-bold whitespace-nowrap text-white transition hover:bg-navy-deep"
                                >
                                  Mark contacted
                                </button>
                              )}
                              {f.enquiry.status !== "inspection" && (
                                <button
                                  type="button"
                                  onClick={() => setStatus(f.enquiry.id, "inspection")}
                                  className="rounded-full border border-navy px-4 py-2 text-xs font-bold whitespace-nowrap text-navy transition hover:bg-navy hover:text-white"
                                >
                                  Mark inspection booked
                                </button>
                              )}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </TableShell>
                )}
              </section>
            )}

            {tab === "settings" && (
              <section>
                <PageHeader
                  title="Settings"
                  description="How the receptionist presents the business. Saved in this browser only."
                />
                <form onSubmit={saveSettings} className="mt-6 max-w-xl rounded-xl border border-line bg-white p-6">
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
                <div className="mt-6 max-w-xl rounded-xl border border-line bg-white p-6">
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
