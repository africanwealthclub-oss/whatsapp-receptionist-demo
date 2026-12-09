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
  FIRST_REPLY_SECONDS,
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

// Sidebar groups (Zendenta pattern): nav grouped by what it is for, not
// one flat list. 5–7 top-level items, grouped.
const NAV_GROUPS = [
  {
    label: "Main",
    items: [
      { id: "overview", label: "Overview" },
      { id: "conversations", label: "Conversations" },
      { id: "bookings", label: "Bookings" },
    ],
  },
  {
    label: "Work",
    items: [
      { id: "audit", label: "Audit & QA" },
      { id: "followups", label: "Follow-ups" },
    ],
  },
  {
    label: "System",
    items: [{ id: "settings", label: "Settings" }],
  },
] as const;

type TabId = "overview" | "conversations" | "bookings" | "audit" | "followups" | "settings";

const TABS: { id: TabId; label: string }[] = NAV_GROUPS.flatMap((g) => [...g.items]);

// Small inline icons for the sidebar list (14px, currentColor stroke, no
// icon library — the project stays dependency-free). One icon per nav item,
// Log out included.
function NavSvg({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const NAV_ICONS: Record<TabId | "logout", React.ReactNode> = {
  overview: (
    <NavSvg>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </NavSvg>
  ),
  conversations: (
    <NavSvg>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </NavSvg>
  ),
  bookings: (
    <NavSvg>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </NavSvg>
  ),
  audit: (
    <NavSvg>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </NavSvg>
  ),
  followups: (
    <NavSvg>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </NavSvg>
  ),
  settings: (
    <NavSvg>
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </NavSvg>
  ),
  logout: (
    <NavSvg>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </NavSvg>
  ),
};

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
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-xl font-bold text-navy">{title}</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted">{description}</p>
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
    <div className="mt-4 rounded-xl border border-dashed border-line bg-white px-5 py-8 text-center">
      <p className="font-bold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted">{body}</p>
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
      <p className="text-[10px] font-bold tracking-wide text-navy uppercase">AI summary</p>
      <p className="mt-1 text-[13px] leading-relaxed text-ink">{conversationSummary(enquiry)}</p>
      <p className="mt-2 text-[13px] leading-relaxed text-ink">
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
    <div className="mx-auto max-w-md rounded-xl border border-line bg-white p-6">
      <p className="font-display text-lg font-bold text-navy">Owner inbox — sign in</p>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        Sign in to see the enquiries the receptionist has qualified for Crown Roofing Co.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="owner-email" className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Email</label>
        <input
          id="owner-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@crownroofing.co.uk"
          autoComplete="email"
          className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2 text-[13px] text-ink outline-none placeholder:text-muted focus:border-navy"
        />
        <label htmlFor="owner-password" className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Password</label>
        <input
          id="owner-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          autoComplete="current-password"
          className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2 text-[13px] text-ink outline-none placeholder:text-muted focus:border-navy"
        />
        {error && <p className="mt-3 text-[13px] font-semibold text-red-700">{error}</p>}
        <button
          type="submit"
          className="mt-4 w-full rounded-full bg-navy px-4 py-3 text-[13px] font-bold text-white transition hover:bg-navy-deep"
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
    <article className="rounded-xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[13px] font-bold text-ink">{enquiry.name} — {enquiry.service}</h3>
          <p className="mt-0.5 text-xs text-muted">Reference {enquiry.reference} · {enquiry.area} · Average {avg}/5</p>
        </div>
        <AuditPill enquiry={enquiry} />
      </div>
      <div className="mt-4">
        <AuditBars enquiry={enquiry} />
      </div>
      {audit.status === "held" && (
        <div className="mt-4 rounded-lg bg-brick/10 px-4 py-3 text-[13px] leading-relaxed">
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
    <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
      <table className="w-full min-w-[640px] border-collapse text-xs">
        {children}
      </table>
    </div>
  );
}

const TH = "px-3 py-2 text-left text-[10px] font-bold tracking-wide text-muted uppercase whitespace-nowrap";
const TD = "px-3 py-2.5 align-top";
const TD_NUM = "px-3 py-2.5 align-top text-right tabular-nums whitespace-nowrap";

// --- Iteration 4 (user-sent SaaS references) helpers ---

// Mini spark bars (hope pattern): a small bar row inside a KPI card, drawn
// only from real numbers — per-day totals or per-enquiry values.
function SparkBars({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1);
  return (
    <div className="mt-2 flex h-6 items-end gap-1" aria-hidden="true">
      {values.map((v, i) => (
        <span
          key={i}
          className={`w-full rounded-sm ${color}`}
          style={{ height: `${Math.max(12, (v / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}

// Pastel KPI card (Niond pattern): one soft tint per card, label, big
// tabular value, a one-line subline, mini bars, and a drill-down.
function KpiCard({
  tint,
  label,
  value,
  subline,
  bars,
  barColor,
  onOpen,
  openLabel,
}: {
  tint: string;
  label: string;
  value: string;
  subline: string;
  bars: number[];
  barColor: string;
  onOpen: () => void;
  openLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`rounded-xl ${tint} p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm`}
    >
      <p className="font-display text-xl font-bold text-navy tabular-nums">{value}</p>
      <p className="mt-1 text-xs font-bold tracking-wide text-navy/70 uppercase">{label}</p>
      <p className="mt-2 text-xs leading-relaxed text-ink/70">{subline}</p>
      <SparkBars values={bars} color={barColor} />
      <p className="mt-3 text-xs font-bold text-navy">{openLabel} →</p>
    </button>
  );
}

// Usage progress bar (CloseCRM pattern, adapted — no money): a share of the
// week's enquiries, with the count beside it.
function UsageBar({ label, done, total, barColor }: { label: string; done: number; total: number; barColor: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="font-semibold text-ink">{label}</span>
        <span className="font-bold text-navy tabular-nums">
          {done} / {total} · {pct}%
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Map an enquiry's day label ("Today", "Tomorrow", "Saturday") to a real
// date, so the calendar panel marks the actual inspection days.
function inspectionDate(e: Enquiry): Date | null {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (e.day === "Today") return today;
  if (e.day === "Tomorrow") return new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const idx = weekdays.findIndex((w) => w.toLowerCase() === e.day.toLowerCase());
  if (idx === -1) return null;
  const d = new Date(today);
  let diff = (idx - today.getDay() + 7) % 7;
  if (diff === 0) diff = 7;
  d.setDate(today.getDate() + diff);
  return d;
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// Bookings calendar panel (hope pattern): the current month, Monday-first,
// today highlighted, a dot on every day with an inspection booked.
function CalendarPanel({ enquiries }: { enquiries: Enquiry[] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthName = now.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday-first
  const inspectionDays = enquiries
    .map((e) => inspectionDate(e))
    .filter((d): d is Date => d !== null && d.getMonth() === month && d.getFullYear() === year);
  const cells: (number | null)[] = [
    ...Array<null>(firstOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <h2 className="text-[13px] font-bold text-ink">{monthName}</h2>
      <p className="mt-0.5 text-xs text-muted">Inspection days are marked.</p>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-muted">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className="py-1">{d}</span>
        ))}
        {cells.map((day, i) =>
          day === null ? (
            <span key={`blank-${i}`} />
          ) : (
            <span
              key={day}
              className={`flex flex-col items-center justify-center rounded-lg py-1.5 tabular-nums ${
                sameDay(new Date(year, month, day), now)
                  ? "bg-navy font-extrabold text-white"
                  : "text-ink"
              }`}
            >
              {day}
              <span
                className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                  inspectionDays.some((d) => d.getDate() === day)
                    ? sameDay(new Date(year, month, day), now)
                      ? "bg-cyan"
                      : "bg-navy"
                    : "bg-transparent"
                }`}
              />
            </span>
          ),
        )}
      </div>
    </div>
  );
}

// CSV export (Zendenta pattern): the current filtered rows, downloaded in
// this browser. Columns are the table's own fields — nothing invented.
function downloadCsv(filename: string, header: string[], rows: string[][]) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = [header, ...rows].map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function matchesQuery(e: Enquiry, q: string): boolean {
  const hay = `${e.name} ${e.reference} ${e.service} ${e.area} ${e.issue} ${e.phone}`.toLowerCase();
  return hay.includes(q.trim().toLowerCase());
}

export default function AdminPage() {
  const [entered, setEntered] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [tab, setTab] = useState<TabId>("overview");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [savedNote, setSavedNote] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [heldOpenId, setHeldOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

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
  const passed = list.filter((e) => getAudit(e.id).status !== "held");
  const followUps = followUpQueue(list);
  const filtered = query.trim() ? list.filter((e) => matchesQuery(e, query)) : list;

  // Greeting header (hope / Finexy pattern): time-of-day greeting and the
  // real date, en-GB.
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateLine = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const rangeLabel =
    weekly.length > 0 ? `${weekly[0].label} – ${weekly[weekly.length - 1].label}` : "Last 7 days";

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

  // Booked inspections in date order, for the right rail (Niond "Daily
  // Meeting" card, adapted): only enquiries with a confirmed day and time.
  const bookedSorted = [...bookingsMade(list)].sort((a, b) => {
    const da = inspectionDate(a);
    const db = inspectionDate(b);
    if (!da || !db) return 0;
    return da.getTime() - db.getTime();
  });

  // Spark data — all derived from the seeded enquiries, nothing invented.
  const sparkConversations = weekly.map((d) => d.conversations);
  const sparkBookings = weekly.map((d) => d.bookings);
  const chronological = [...list].reverse();
  const sparkReply = chronological.map((e) => FIRST_REPLY_SECONDS[e.id] ?? 15);
  const sparkAudit = chronological.map((e) => {
    const a = getAudit(e.id);
    return Math.round(((a.resolution + a.accuracy + a.tone + a.handover) / 4) * 10) / 10;
  });

  const exportConversations = () => {
    downloadCsv(
      "nosyra-receptionist-conversations.csv",
      ["Reference", "Customer", "Phone", "Need", "Service", "Area", "Day", "Time", "Status", "Audit average"],
      filtered.map((e) => {
        const a = getAudit(e.id);
        const avg = Math.round(((a.resolution + a.accuracy + a.tone + a.handover) / 4) * 10) / 10;
        return [
          e.reference,
          e.name,
          e.phone,
          e.issue,
          e.service,
          e.area,
          e.day,
          e.time,
          STATUS_LABEL[e.status],
          `${avg} / 5`,
        ];
      }),
    );
  };

  const exportBookings = () => {
    downloadCsv(
      "nosyra-receptionist-bookings.csv",
      ["Reference", "Customer", "Service", "Area", "Day", "Time", "Status"],
      filtered.map((e) => [
        e.reference,
        e.name,
        e.service,
        e.area,
        e.day,
        e.time,
        STATUS_LABEL[e.status],
      ]),
    );
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-canvas">
      {!entered ? (
        <>
          <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-base font-extrabold text-white">N</span>
              <span className="font-display text-xl font-bold text-navy">
                Nosyra <span className="text-cyan">Receptionist</span>
              </span>
            </Link>
            <Link href="/" className="text-[13px] font-semibold text-ink hover:text-navy">← Back to the site</Link>
          </header>
          <div className="px-4 pt-10 pb-16">
            <OwnerSignIn onEnter={() => setEntered(true)} />
            <div className="mx-auto mt-10 max-w-6xl">
              <h2 className="font-display text-lg font-bold text-navy">Reply audit — what the owner sees</h2>
              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">
                Every reply is checked before it is sent — facts against the business
                data, tone against the brand voice, promises against what the business
                can keep. Replies the check is unsure about are held for review instead
                of being sent. Every conversation is scored on resolution, accuracy,
                tone and handover.
              </p>
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {seedEnquiries().map((e) => (
                  <AuditCard key={e.id} enquiry={e} />
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        // Niond pattern: soft grey canvas, the whole app inside one white
        // rounded container on desktop.
        <div className="mx-auto max-w-[1440px] px-2 py-2 sm:px-4 sm:py-4">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm lg:rounded-[24px]">
            <div className="lg:flex">
              {/* Sidebar — brand chrome only; colour inside the content is state.
                  Grouped sections (Zendenta), owner + Log Out at the bottom
                  (Niond), tip card in the sidebar (hope). */}
              <aside className="shrink-0 border-b border-line bg-navy-deep text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-56 lg:flex-col lg:border-b-0">
                <div className="flex items-center justify-between px-4 py-3 lg:block">
                  <Link href="/" className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan text-base font-extrabold text-navy-deep">N</span>
                    <span className="font-display text-base font-bold">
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
                <p className="hidden px-4 pt-1 pb-2 text-xs font-bold tracking-wide text-white/50 uppercase lg:block">
                  {settings.businessName} · Owner dashboard
                </p>
                {/* Sidebar navigation is a plain vertical list: one item
                    per line, small icon + label, small spacing. Section
                    labels are plain list headings, not boxes. On phone the
                    list wraps instead of scrolling sideways. */}
                <nav aria-label="Dashboard" className="px-3 pb-3 lg:mt-1 lg:px-3 lg:pb-0">
                  <ul className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap lg:gap-0.5">
                    {NAV_GROUPS.map((group) => (
                      <Fragment key={group.label}>
                        <li
                          aria-hidden="true"
                          className="hidden px-3 pt-3 pb-1 text-[10px] font-bold tracking-wider text-white/40 uppercase lg:block"
                        >
                          {group.label}
                        </li>
                        {group.items.map((t) => (
                          <li key={t.id} className="shrink-0">
                            <button
                              type="button"
                              onClick={() => setTab(t.id)}
                              aria-current={tab === t.id ? "page" : undefined}
                              className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-semibold transition ${
                                tab === t.id ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
                              }`}
                            >
                              <span className={`shrink-0 ${tab === t.id ? "text-cyan" : "text-white/50"}`}>
                                {NAV_ICONS[t.id]}
                              </span>
                              {t.label}
                              {t.id === "followups" && followUps.length > 0 && (
                                <span className="ml-2 rounded-full bg-cyan px-2 py-0.5 text-[11px] font-extrabold text-navy-deep">
                                  {followUps.length}
                                </span>
                              )}
                            </button>
                          </li>
                        ))}
                      </Fragment>
                    ))}
                  </ul>
                </nav>
                <div className="mt-auto hidden p-4 lg:block">
                  {/* Tip line (hope's sidebar upgrade card, adapted): plain
                      text under a divider, not a card — the sidebar stays
                      a clean list. No prices, no upgrade. */}
                  <div className="border-t border-white/10 px-1 pt-3">
                    <p className="text-[10px] font-bold tracking-wider text-cyan uppercase">How the receptionist is doing</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-white/85">
                      Sarah answered {totalConversations} enquir{totalConversations === 1 ? "y" : "ies"} this week
                      {held.length > 0
                        ? ` — ${held.length} reply is waiting on you.`
                        : " — nothing is waiting on you."}
                    </p>
                    {held.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setTab("audit")}
                        className="mt-2 text-xs font-bold text-cyan underline hover:text-white"
                      >
                        Review the held reply →
                      </button>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan text-[13px] font-extrabold text-navy-deep">
                      J
                    </span>
                    <div>
                      <p className="text-[13px] font-bold text-white">James</p>
                      <p className="text-xs text-white/60">Owner · {settings.businessName}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={signOut}
                    className="mt-4 flex w-full items-center gap-2.5 rounded-md border border-white/25 px-3 py-2 text-[13px] font-bold text-white transition hover:bg-white/10"
                  >
                    <span className="shrink-0 text-white/60">{NAV_ICONS.logout}</span>
                    Log out
                  </button>
                  <p className="mt-3 text-xs text-white/60">
                    <Link href="/" className="underline hover:text-white">← Back to the site</Link>
                  </p>
                </div>
              </aside>

              {/* Content */}
              <div className="min-w-0 flex-1 bg-base px-3 py-4 sm:px-4 lg:px-6 lg:py-5">
                {tab === "overview" && (
                  <section>
                    {/* Greeting header (hope / Finexy pattern) */}
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h1 className="font-display text-xl font-bold text-navy">
                          {greeting}, James
                        </h1>
                        <p className="mt-1 text-[13px] text-muted">
                          {dateLine} · {rangeLabel} · Stay on top of what Sarah answered and what is booked.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <label htmlFor="overview-search" className="sr-only">Search conversations</label>
                        <input
                          id="overview-search"
                          type="search"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Search name, reference, service…"
                          className="w-56 max-w-full rounded-full border border-line bg-white px-4 py-2 text-[13px] text-ink outline-none placeholder:text-muted focus:border-navy"
                        />
                        <button
                          type="button"
                          onClick={loadSeeded}
                          className="rounded-full border border-navy px-4 py-2 text-[13px] font-bold text-navy transition hover:bg-navy hover:text-white"
                        >
                          Load enquiries
                        </button>
                      </div>
                    </div>

                    {/* Pastel KPI cards (Niond), each with mini bars (hope).
                        Bookings made stays the north star — first, navy tint. */}
                    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                      <KpiCard
                        tint="bg-tint-navy"
                        label="Bookings made"
                        value={`${totalBookings}`}
                        subline={`${totalBookings} of ${totalConversations} enquiries have a confirmed day and time.`}
                        bars={sparkBookings}
                        barColor="bg-navy"
                        onOpen={() => setTab("bookings")}
                        openLabel="See bookings"
                      />
                      <KpiCard
                        tint="bg-tint-cyan"
                        label="Conversations answered"
                        value={`${totalConversations}`}
                        subline="Every enquiry Sarah handled, last 7 days."
                        bars={sparkConversations}
                        barColor="bg-cyan"
                        onOpen={() => setTab("conversations")}
                        openLabel="See conversations"
                      />
                      <KpiCard
                        tint="bg-tint-amber"
                        label="Avg first reply"
                        value={avgReply > 0 ? `${avgReply} sec` : "—"}
                        subline="Sarah answers in seconds, day and night. Bars show seconds per enquiry."
                        bars={sparkReply}
                        barColor="bg-amber"
                        onOpen={() => setTab("conversations")}
                        openLabel="See conversations"
                      />
                      <KpiCard
                        tint="bg-tint-green"
                        label="Average audit score"
                        value={avgAudit > 0 ? `${avgAudit} / 5` : "—"}
                        subline="Resolution, accuracy, tone and handover. Bars show the average per enquiry."
                        bars={sparkAudit}
                        barColor="bg-success"
                        onOpen={() => setTab("audit")}
                        openLabel="See audit & QA"
                      />
                    </div>

                    {/* AI summary as a first-class surface (Attio pattern) */}
                    <div className="mt-4 rounded-xl border-l-4 border-cyan bg-white px-4 py-3">
                      <p className="text-[10px] font-bold tracking-wide text-navy uppercase">AI summary — last 7 days</p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-ink">{summaryText}</p>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink">
                        <span className="font-bold text-navy">Suggested next action: </span>
                        {summaryNextAction}
                      </p>
                    </div>

                    {/* Middle column + right rail. minmax(0, …) tracks and
                        min-w-0 children stop the grid forcing the page
                        wider than the viewport — the old overflow. */}
                    <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                      <div className="min-w-0 space-y-3">
                        <div className="rounded-xl border border-line bg-white p-4">
                          <h2 className="text-[13px] font-bold text-ink">Activity — last 7 days</h2>
                          <p className="mt-1 text-xs text-muted">
                            Day totals add up to the KPIs above: {totalConversations} conversations, {totalBookings} bookings.
                          </p>
                          <div className="mt-4">
                            <WeeklyChart days={weekly} />
                          </div>
                        </div>

                        {/* More analysis (Niond pattern): link rows that
                            drill into the tabs, each with its real number. */}
                        <div className="rounded-xl border border-line bg-white p-4">
                          <h2 className="text-[13px] font-bold text-ink">More analysis</h2>
                          <p className="mt-0.5 text-xs text-muted">There is more to view.</p>
                          <div className="mt-3 divide-y divide-line">
                            <button
                              type="button"
                              onClick={() => setTab("bookings")}
                              className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:text-navy"
                            >
                              <span className="text-[13px] font-semibold text-ink">Inspection rate</span>
                              <span className="text-[13px] font-bold text-navy tabular-nums">
                                {totalBookings} of {totalConversations} booked
                                <span className="ml-2 text-muted">›</span>
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setTab("audit")}
                              className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:text-navy"
                            >
                              <span className="text-[13px] font-semibold text-ink">Replies held for review</span>
                              <span className="text-[13px] font-bold text-navy tabular-nums">
                                {held.length} waiting
                                <span className="ml-2 text-muted">›</span>
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setTab("followups")}
                              className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:text-navy"
                            >
                              <span className="text-[13px] font-semibold text-ink">Follow-ups waiting</span>
                              <span className="text-[13px] font-bold text-navy tabular-nums">
                                {followUps.length} quiet quote{followUps.length === 1 ? "" : "s"}
                                <span className="ml-2 text-muted">›</span>
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* This week (CloseCRM usage bars, adapted — no money) */}
                        <div className="rounded-xl border border-line bg-white p-4">
                          <h2 className="text-[13px] font-bold text-ink">This week</h2>
                          <p className="mt-0.5 text-xs text-muted">Shares of the {totalConversations} enquiries this week.</p>
                          <div className="mt-4 space-y-3">
                            <UsageBar label="Conversations answered" done={totalConversations} total={totalConversations} barColor="bg-navy" />
                            <UsageBar label="Inspections booked" done={totalBookings} total={totalConversations} barColor="bg-cyan" />
                            <UsageBar label="Replies passed audit" done={passed.length} total={totalConversations} barColor="bg-success" />
                          </div>
                        </div>
                      </div>

                      {/* Right rail (Niond pattern) */}
                      <div className="min-w-0 space-y-3">
                        <div className="rounded-xl border border-line bg-white p-4">
                          <h2 className="text-[13px] font-bold text-ink">Today&apos;s inspections</h2>
                          <p className="mt-0.5 text-xs text-muted">Booked inspections, soonest first.</p>
                          {bookedSorted.length === 0 ? (
                            <p className="mt-3 text-[13px] text-muted">No inspections booked yet.</p>
                          ) : (
                            <ul className="mt-3 space-y-3">
                              {bookedSorted.map((e) => (
                                <li key={e.id}>
                                  <button
                                    type="button"
                                    onClick={() => openConversation(e.id)}
                                    className="flex w-full items-center justify-between gap-3 rounded-lg bg-base px-3.5 py-3 text-left transition hover:bg-tint-cyan"
                                  >
                                    <span>
                                      <span className="block text-[13px] font-bold text-ink">{e.name}</span>
                                      <span className="block text-xs text-muted">
                                        {e.service} · {e.area}
                                      </span>
                                    </span>
                                    <span className="text-right text-xs font-bold whitespace-nowrap text-navy">
                                      {e.day}
                                      <span className="block text-muted">{e.time}</span>
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <CalendarPanel enquiries={list} />

                        <div className="rounded-xl border border-line bg-white p-4">
                          <h2 className="text-[13px] font-bold text-ink">Needs attention</h2>
                          {/* Follow-up progress (Finexy limit bar, adapted) */}
                          <div className="mt-3">
                            <div className="flex items-baseline justify-between text-[13px]">
                              <span className="font-semibold text-ink">Follow-ups waiting</span>
                              <span className="font-bold text-navy tabular-nums">
                                {followUps.length} of {totalConversations}
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
                              <div
                                className="h-full rounded-full bg-amber"
                                style={{ width: `${totalConversations > 0 ? Math.round((followUps.length / totalConversations) * 100) : 0}%` }}
                              />
                            </div>
                          </div>
                          {held.length === 0 && followUps.length === 0 ? (
                            <p className="mt-3 text-[13px] text-muted">Nothing waiting — no held replies and no quiet quotes.</p>
                          ) : (
                            <ul className="mt-4 space-y-3 text-[13px]">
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

                        {/* Owner card (Niond Team Member card, adapted) */}
                        <div className="rounded-xl border border-line bg-white p-4">
                          <h2 className="text-[13px] font-bold text-ink">Owner</h2>
                          <div className="mt-3 flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-[13px] font-extrabold text-white">
                              J
                            </span>
                            <div>
                              <p className="text-[13px] font-bold text-ink">James</p>
                              <p className="text-xs text-muted">Owner · {settings.businessName}</p>
                            </div>
                          </div>
                          <dl className="mt-3 space-y-1.5 text-[13px]">
                            <div className="flex justify-between gap-3"><dt className="text-muted">Phone</dt><dd className="font-semibold text-ink">{CONTACT.phone}</dd></div>
                            <div className="flex justify-between gap-3"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink">{CONTACT.email}</dd></div>
                            <div className="flex justify-between gap-3"><dt className="text-muted">Based in</dt><dd className="font-semibold text-ink">{CONTACT.city}</dd></div>
                          </dl>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-[13px] font-bold text-ink">Recent activities</h2>
                        <button
                          type="button"
                          onClick={() => setTab("conversations")}
                          className="text-[13px] font-bold text-navy underline"
                        >
                          See all →
                        </button>
                      </div>
                      {enquiries === null || filtered.length === 0 ? (
                        <p className="mt-3 text-[13px] text-muted">
                          {query.trim()
                            ? `No conversations match “${query.trim()}”.`
                            : "No enquiries yet. Book an inspection in the live chat on the home page, or load the enquiries above."}
                        </p>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-line bg-white">
                          <table className="w-full min-w-[600px] border-collapse text-xs">
                            <thead>
                              <tr className="border-b border-line">
                                <th className={TH}>Customer</th>
                                <th className={`${TH} hidden lg:table-cell`}>Summary</th>
                                <th className={TH}>Inspection</th>
                                <th className={TH}>Audit</th>
                                <th className={TH}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filtered.slice(0, 3).map((e) => (
                                <tr
                                  key={e.id}
                                  onClick={() => openConversation(e.id)}
                                  className="cursor-pointer border-b border-line transition last:border-0 hover:bg-base"
                                >
                                  <td className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                    {e.name}
                                    <span className="block text-xs font-normal text-muted">Ref {e.reference} · {e.area}</span>
                                  </td>
                                  <td className={`${TD} hidden leading-relaxed text-muted lg:table-cell`}>{conversationSummary(e)}</td>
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
                    {/* Table toolbar (Zendenta pattern): search, date range,
                        Export — the search filters the rows below. */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <label htmlFor="conv-search" className="sr-only">Search conversations</label>
                      <input
                        id="conv-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search name, reference, service…"
                        className="w-56 max-w-full rounded-full border border-line bg-white px-4 py-2 text-[13px] text-ink outline-none placeholder:text-muted focus:border-navy"
                      />
                      <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-muted">
                        {rangeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={exportConversations}
                        className="ml-auto rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
                      >
                        Export CSV
                      </button>
                    </div>
                    {enquiries === null || filtered.length === 0 ? (
                      <EmptyState
                        title={query.trim() ? `No conversations match “${query.trim()}”` : "No enquiries yet"}
                        body={
                          query.trim()
                            ? "Try a different name, reference, service or area — or clear the search to see every conversation."
                            : "When the receptionist answers an enquiry, it will appear here with its summary, audit scores and next action. Book an inspection in the live chat on the home page, or load the enquiries from the Overview tab."
                        }
                        action={
                          query.trim() ? (
                            <button
                              type="button"
                              onClick={() => setQuery("")}
                              className="inline-block rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
                            >
                              Clear search
                            </button>
                          ) : (
                            <Link
                              href="/#live-example"
                              className="inline-block rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
                            >
                              Open the live chat →
                            </Link>
                          )
                        }
                      />
                    ) : (
                      <TableShell>
                        <thead>
                          <tr className="border-b border-line">
                            <th className={TH}>Customer</th>
                            <th className={TH}>Summary</th>
                            <th className={`${TH} hidden md:table-cell`}>Need</th>
                            <th className={`${TH} hidden lg:table-cell`}>Inspection</th>
                            <th className={`${TH} text-right`}>Audit</th>
                            <th className={TH}>Status</th>
                            <th className={TH} aria-label="Detail" />
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map((e) => {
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
                                  <td className={`${TD} hidden whitespace-nowrap text-muted md:table-cell`}>{e.issue}</td>
                                  <td className={`${TD} hidden whitespace-nowrap text-muted lg:table-cell`}>{e.day} · {e.time}</td>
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
                                      <dl className="mt-4 grid gap-3 text-[13px] sm:grid-cols-2 lg:grid-cols-3">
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
                                        <div className="mt-4 rounded-lg bg-brick/10 px-4 py-3 text-[13px] leading-relaxed">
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
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <label htmlFor="book-search" className="sr-only">Search bookings</label>
                      <input
                        id="book-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search name, reference, service…"
                        className="w-56 max-w-full rounded-full border border-line bg-white px-4 py-2 text-[13px] text-ink outline-none placeholder:text-muted focus:border-navy"
                      />
                      <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-muted">
                        {rangeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={exportBookings}
                        className="ml-auto rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
                      >
                        Export CSV
                      </button>
                    </div>
                    {filtered.length === 0 ? (
                      <EmptyState
                        title={query.trim() ? `No bookings match “${query.trim()}”` : "No bookings yet"}
                        body={
                          query.trim()
                            ? "Try a different name, reference, service or area — or clear the search to see every booking."
                            : "When the receptionist books an inspection, it will appear here with its calendar reference, day and time. Book one in the live chat on the home page, or load the enquiries from the Overview tab."
                        }
                        action={
                          query.trim() ? (
                            <button
                              type="button"
                              onClick={() => setQuery("")}
                              className="inline-block rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
                            >
                              Clear search
                            </button>
                          ) : (
                            <Link
                              href="/#live-example"
                              className="inline-block rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
                            >
                              Open the live chat →
                            </Link>
                          )
                        }
                      />
                    ) : (
                      <>
                        {/* Invoice-style table (CloseCRM pattern): reference,
                            customer, service, day & time, audit, status, and
                            a View action that drills into the conversation. */}
                        <TableShell>
                          <thead>
                            <tr className="border-b border-line">
                              <th className={TH}>Reference</th>
                              <th className={TH}>Customer</th>
                              <th className={`${TH} hidden md:table-cell`}>Service</th>
                              <th className={TH}>Day &amp; time</th>
                              <th className={`${TH} text-right`}>Audit</th>
                              <th className={TH}>Status</th>
                              <th className={TH} aria-label="View" />
                            </tr>
                          </thead>
                          <tbody>
                            {filtered.map((e) => {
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
                                  <td className={`${TD} hidden text-muted md:table-cell`}>{e.service}</td>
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
                                  <td className={`${TD} text-right`}>
                                    <span className="text-xs font-bold whitespace-nowrap text-navy underline">View →</span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </TableShell>
                        <p className="mt-4 text-[13px] text-muted">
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
                    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                      <div className="rounded-xl bg-tint-navy p-4">
                        <p className="font-display text-xl font-bold text-navy tabular-nums">{avgAudit > 0 ? `${avgAudit} / 5` : "—"}</p>
                        <p className="mt-1 text-xs font-bold tracking-wide text-navy/70 uppercase">Average score</p>
                      </div>
                      <div className="rounded-xl bg-tint-green p-4">
                        <p className="font-display text-xl font-bold text-navy tabular-nums">{passed.length}</p>
                        <p className="mt-1 text-xs font-bold tracking-wide text-navy/70 uppercase">Replies passed</p>
                      </div>
                      <div className="rounded-xl bg-tint-amber p-4">
                        <p className="font-display text-xl font-bold text-navy tabular-nums">{held.length}</p>
                        <p className="mt-1 text-xs font-bold tracking-wide text-navy/70 uppercase">Held for review</p>
                      </div>
                      <div className="rounded-xl bg-tint-cyan p-4">
                        <p className="font-display text-xl font-bold text-navy tabular-nums">
                          {list.length > 0 ? `${Math.round((passed.length / list.length) * 100)}%` : "—"}
                        </p>
                        <p className="mt-1 text-xs font-bold tracking-wide text-navy/70 uppercase">Pass rate</p>
                      </div>
                    </div>
                    {list.length === 0 ? (
                      <EmptyState
                        title="No conversations to audit yet"
                        body="When the receptionist answers an enquiry, every reply is scored here on resolution, accuracy, tone and handover — and any reply the check is unsure about is held for review instead of being sent."
                        action={
                          <Link
                            href="/#live-example"
                            className="inline-block rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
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
                            <th className={TH} aria-label="Detail" />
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
                                    <td colSpan={8} className="px-4 py-4 text-[13px] leading-relaxed">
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
                    {/* Follow-up progress (Finexy limit bar, adapted) */}
                    <div className="mt-4 rounded-xl border border-line bg-white p-4">
                      <div className="flex items-baseline justify-between text-[13px]">
                        <span className="font-bold text-ink">Follow-ups waiting</span>
                        <span className="font-bold text-navy tabular-nums">
                          {followUps.length} of {totalConversations} enquiries
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full bg-amber"
                          style={{ width: `${totalConversations > 0 ? Math.round((followUps.length / totalConversations) * 100) : 0}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-muted">
                        {followUps.length === 0
                          ? "Queue is clear — every enquiry is booked or answered."
                          : "Each quiet quote gets one polite follow-up. Nothing is chased twice."}
                      </p>
                    </div>
                    {followUps.length === 0 ? (
                      <EmptyState
                        title="Follow-up queue is clear"
                        body="No quiet quotes right now. When a quote goes unanswered, it will appear here with the next action and its due time — so nothing is chased too early or forgotten."
                        action={
                          <button
                            type="button"
                            onClick={() => setTab("conversations")}
                            className="inline-block rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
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
                            <th className={TH} aria-label="Actions" />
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
                    {/* Receptionist status (CloseCRM plan card, adapted —
                        no prices, no plan tiers): is Sarah answering, and
                        how is she doing this week. */}
                    <div className="mt-4 max-w-xl rounded-xl border border-line bg-white p-5">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-[13px] font-bold text-ink">Receptionist status</h2>
                        <span className="inline-flex items-center gap-2 rounded-full bg-success/15 px-3 py-1 text-xs font-bold text-success">
                          <span className="h-2 w-2 rounded-full bg-success" /> Online — answering now
                        </span>
                      </div>
                      <dl className="mt-4 space-y-2 text-[13px]">
                        <div className="flex justify-between gap-3"><dt className="text-muted">Answered this week</dt><dd className="font-semibold text-ink tabular-nums">{totalConversations}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Inspections booked</dt><dd className="font-semibold text-ink tabular-nums">{totalBookings}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Replies held for review</dt><dd className="font-semibold text-ink tabular-nums">{held.length}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Average first reply</dt><dd className="font-semibold text-ink tabular-nums">{avgReply > 0 ? `${avgReply} seconds` : "—"}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Reply style</dt><dd className="font-semibold text-ink">{settings.replyStyle}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Areas covered</dt><dd className="font-semibold text-ink">{settings.areas}</dd></div>
                      </dl>
                    </div>
                    <form onSubmit={saveSettings} className="mt-4 max-w-xl rounded-xl border border-line bg-white p-5">
                      <label htmlFor="set-business" className="block text-xs font-bold tracking-wide text-muted uppercase">Business name</label>
                      <input
                        id="set-business"
                        type="text"
                        value={settings.businessName}
                        onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2 text-[13px] text-ink outline-none focus:border-navy"
                      />
                      <label htmlFor="set-areas" className="mt-5 block text-xs font-bold tracking-wide text-muted uppercase">Areas covered</label>
                      <input
                        id="set-areas"
                        type="text"
                        value={settings.areas}
                        onChange={(e) => setSettings({ ...settings, areas: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2 text-[13px] text-ink outline-none focus:border-navy"
                      />
                      <p className="mt-1.5 text-xs text-muted">Separate areas with commas.</p>
                      <label htmlFor="set-style" className="mt-5 block text-xs font-bold tracking-wide text-muted uppercase">Reply style</label>
                      <select
                        id="set-style"
                        value={settings.replyStyle}
                        onChange={(e) =>
                          setSettings({ ...settings, replyStyle: e.target.value as Settings["replyStyle"] })
                        }
                        className="mt-1 w-full rounded-lg border border-line bg-base px-3 py-2 text-[13px] text-ink outline-none focus:border-navy"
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
                        className="mt-4 rounded-full bg-navy px-4 py-2 text-[13px] font-bold text-white transition hover:bg-navy-deep"
                      >
                        Save settings
                      </button>
                      {savedNote && <p className="mt-3 text-[13px] font-semibold text-success">{savedNote}</p>}
                    </form>
                    <div className="mt-4 max-w-xl rounded-xl border border-line bg-white p-5">
                      <h2 className="text-[13px] font-bold text-ink">Business details</h2>
                      <dl className="mt-3 space-y-2 text-[13px]">
                        <div className="flex justify-between gap-3"><dt className="text-muted">Phone</dt><dd className="font-semibold text-ink">{CONTACT.phone}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink">{CONTACT.email}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Based in</dt><dd className="font-semibold text-ink">{CONTACT.city}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Owner</dt><dd className="font-semibold text-ink">{CONTACT.owner}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Receptionist</dt><dd className="font-semibold text-ink">{CONTACT.receptionist}</dd></div>
                      </dl>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
