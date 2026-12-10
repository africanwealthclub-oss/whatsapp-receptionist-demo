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
import { conversationSummary, suggestedNextAction, transcriptFor } from "../../lib/transcript";
import {
  advanceJobLoop,
  confirmFreedSlot,
  customerRecordFor,
  jobLoopStepFor,
  loadJobLoop,
  loadQuotes,
  loadWaiting,
  offerFreedSlot,
  reviewAskText,
  updateQuoteStatus,
  waitingOfferText,
  waitingSinceLabel,
  LOOP_LABEL,
  LOOP_STEPS,
  QUOTE_STATUS_LABEL,
  type JobLoopState,
  type JobLoopStep,
  type Quote,
  type QuoteStatus,
  type WaitingState,
} from "../../lib/features";
import {
  FIRST_REPLY_SECONDS,
  averageAuditScore,
  averageFirstReplySeconds,
  bookingsMade,
  buildWeekly,
  followUpQueue,
} from "../../lib/weekly";
import WeeklyChart from "../../components/WeeklyChart";
import { Card as TremorCard, Metric, ProgressBar, Text, type Color } from "@tremor/react";
import {
  Activity,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  LayoutGrid,
  LogOut,
  Menu,
  MessagesSquare,
  Percent,
  ShieldCheck,
  SlidersHorizontal,
  TriangleAlert,
  Users,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";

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
// brick red = needs action / held, crown-slate = in progress / booked / passed.
const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: "bg-brick/15 text-brick",
  contacted: "bg-crown-slate/10 text-crown-slate",
  inspection: "bg-crown-slate/10 text-crown-slate",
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
      { id: "activities", label: "Activities" },
      { id: "calendar", label: "Calendar" },
    ],
  },
  {
    label: "Work",
    items: [
      { id: "audit", label: "Audit & QA" },
      { id: "followups", label: "Follow-ups" },
      { id: "waiting", label: "Waiting list" },
      { id: "quotes", label: "Quotes" },
    ],
  },
  {
    label: "System",
    items: [{ id: "settings", label: "Settings" }],
  },
] as const;

type TabId = "overview" | "conversations" | "bookings" | "activities" | "calendar" | "audit" | "followups" | "waiting" | "quotes" | "settings";

const TABS: { id: TabId; label: string }[] = NAV_GROUPS.flatMap((g) => [...g.items]);

// Sidebar icons (shadcn/ui pattern): lucide-react, 14px, currentColor.
// One icon per nav item, Log out included.
const NAV_ICONS: Record<TabId | "logout", React.ReactNode> = {
  overview: <LayoutGrid size={12} />,
  conversations: <MessagesSquare size={12} />,
  bookings: <CalendarCheck size={12} />,
  activities: <Activity size={12} />,
  calendar: <CalendarDays size={12} />,
  audit: <ShieldCheck size={12} />,
  followups: <Clock size={12} />,
  waiting: <Users size={12} />,
  quotes: <FileText size={12} />,
  settings: <SlidersHorizontal size={12} />,
  logout: <LogOut size={12} />,
};

// --- Shared page template (Supabase pattern): every tab uses the same
// header, the same table scaffolding and the same empty state. ---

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
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// On the dark Today rail card the pill is white-on-slate instead of a
// tinted pill — a brick/slate tint would be unreadable on dark slate.
function StatusPill({ status, dark }: { status: EnquiryStatus; dark?: boolean }) {
  return (
    <Badge className={`rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-none ${dark ? "bg-white/15 text-white" : STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}

function AuditPill({ enquiry }: { enquiry: Enquiry }) {
  const audit = getAudit(enquiry.id);
  return (
    <Badge
      className={`rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-none ${
        audit.status === "held" ? "bg-brick/15 text-brick" : "bg-crown-slate/10 text-crown-slate"
      }`}
    >
      {audit.status === "held" ? "Held for review" : "Passed"}
    </Badge>
  );
}

// Job Loop pill (iteration 8): where a booking is in the loop — booked,
// van on the way, job done, review asked. Colour is state only.
function LoopPill({ step }: { step: JobLoopStep }) {
  const style: Record<JobLoopStep, string> = {
    booked: "bg-crown-slate/10 text-crown-slate",
    van: "bg-brick/15 text-brick",
    done: "bg-crown-slate/10 text-crown-slate",
    review: "bg-crown-slate/10 text-crown-slate",
  };
  return (
    <Badge className={`rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-none ${style[step]}`}>
      {LOOP_LABEL[step]}
      {step === "review" ? " ✓" : ""}
    </Badge>
  );
}

// Quote status pill (iteration 8): draft, awaiting owner, sent, accepted.
function QuoteStatusPill({ status }: { status: QuoteStatus }) {
  const style: Record<QuoteStatus, string> = {
    draft: "bg-line text-muted",
    "awaiting-owner": "bg-brick/15 text-brick",
    sent: "bg-crown-slate/10 text-crown-slate",
    accepted: "bg-crown-slate/10 text-crown-slate",
  };
  return (
    <Badge className={`rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-none ${style[status]}`}>
      {QUOTE_STATUS_LABEL[status]}
    </Badge>
  );
}

// AI summary as a first-class surface (Attio pattern): the summary and the
// suggested next action as a designed component, with the full data
// underneath it for the owner to drill into.
function AiSummaryBlock({ enquiry }: { enquiry: Enquiry }) {
  return (
    <div className="rounded-lg border-l-4 border-brick bg-crown-base px-4 py-3">
      <p className="text-[9px] font-bold tracking-wide text-crown-slate uppercase">AI summary</p>
      <p className="mt-1 text-xs leading-relaxed text-ink">{conversationSummary(enquiry)}</p>
      <p className="mt-2 text-xs leading-relaxed text-ink">
        <span className="font-bold text-crown-slate">Suggested next action: </span>
        {suggestedNextAction(enquiry)}
      </p>
    </div>
  );
}

// Sidebar / portal header (iteration 9): a "C" monogram in a small
// rounded square — brick red with a white C — plus "Crown Roofing Co."
// No SVG logo in the dashboard (user rule, iteration 9: the roof-peak
// logo does not fit the dashboard), no "Receptionist" line, no long
// title. The logo SVG stays on the marketing homepage only.
function BrandMark({ dark }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brick font-crown text-base font-bold text-white">
        C
      </span>
      <span className={`font-crown text-base font-bold ${dark ? "text-white" : "text-crown-slate"}`}>
        Crown Roofing Co.
      </span>
    </span>
  );
}

function OwnerSignIn({ onEnter }: { onEnter: () => void }) {
  // Demo details pre-filled (iteration 10, user request): opening /admin
  // directly shows the demo sign-in already filled in — the visitor only
  // taps "Sign in". The values are the documented demo credentials.
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState(OWNER_PASSWORD);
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
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-white shadow-sm p-6">
      <p className="font-crown text-base font-bold text-crown-slate">Owner inbox — sign in</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Sign in to see the enquiries the receptionist has qualified for Crown Roofing Co.
        The demo details are already filled in — just tap Sign in.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="owner-email" className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Email</label>
        <Input
          id="owner-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@crownroofing.co.uk"
          autoComplete="email"
          className="mt-1 h-auto w-full rounded-lg border-line bg-crown-base px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-crown-slate md:text-xs"
        />
        <label htmlFor="owner-password" className="mt-4 block text-xs font-bold tracking-wide text-muted uppercase">Password</label>
        <Input
          id="owner-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          autoComplete="current-password"
          className="mt-1 h-auto w-full rounded-lg border-line bg-crown-base px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-crown-slate md:text-xs"
        />
        {error && <p className="mt-3 text-xs font-semibold text-brick">{error}</p>}
        <Button
          type="submit"
          className="mt-4 h-auto w-full rounded-full py-3 text-xs font-bold"
        >
          Sign in to the inbox
        </Button>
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
              className={`h-full rounded-full ${audit[axis] >= 4 ? "bg-crown-slate" : "bg-brick"}`}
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
    <article className="rounded-2xl border border-line bg-white shadow-sm p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold text-ink">{enquiry.name} — {enquiry.service}</h3>
          <p className="mt-0.5 text-xs text-muted">Reference {enquiry.reference} · {enquiry.area} · Average {avg}/5</p>
        </div>
        <AuditPill enquiry={enquiry} />
      </div>
      <div className="mt-4">
        <AuditBars enquiry={enquiry} />
      </div>
      {audit.status === "held" && (
        <div className="mt-4 rounded-lg bg-brick/10 px-4 py-3 text-xs leading-relaxed">
          <p className="font-bold text-brick">Held reply — not sent</p>
          <p className="mt-1 text-ink">“{audit.heldReply}”</p>
          <p className="mt-1 text-muted">Why it was held: {audit.flagReason}</p>
          <p className="mt-1 text-muted">What was sent instead: “{audit.sentReply}”</p>
        </div>
      )}
    </article>
  );
}

// Detail modal (shadcn/ui Dialog): a row opens its full detail in a
// centred popup, never in the page flow — the page stays one screen
// tall. The dialog itself scrolls internally when its content is long;
// the page behind it does not move. Esc or the scrim closes it.
function TranscriptSection({ enquiry }: { enquiry: Enquiry }) {
  const lines = transcriptFor(enquiry);
  return (
    <div>
      <p className="text-xs font-bold tracking-wide text-muted uppercase">Full transcript</p>
      <div className="mt-2 space-y-2">
        {lines.map((line, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
              line.from === "sarah" ? "bg-crown-base text-ink" : "ml-auto bg-tint-slate text-ink"
            }`}
          >
            <span className="block text-[9px] font-bold tracking-wide text-muted uppercase">
              {line.from === "sarah" ? "Sarah" : enquiry.name}
            </span>
            {line.text}
          </div>
        ))}
      </div>
    </div>
  );
}

// Timeline, derived only from the enquiry's own fields — nothing invented:
// when it arrived, how fast Sarah replied, what the audit said, and the
// inspection that was booked from it.
function TimelineSection({ enquiry }: { enquiry: Enquiry }) {
  const audit = getAudit(enquiry.id);
  const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
  const firstReply = FIRST_REPLY_SECONDS[enquiry.id] ?? 15;
  const events: { label: string; detail: string }[] = [
    {
      label: "Enquiry received",
      detail: new Date(enquiry.createdAt).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
    { label: "First reply", detail: `Sarah replied in ${firstReply} seconds` },
    {
      label: "Reply audit",
      detail:
        audit.status === "held"
          ? `Held for review — ${audit.flagReason}`
          : `Passed — average ${avg}/5`,
    },
  ];
  if (enquiry.day !== "To confirm" && enquiry.time !== "To confirm") {
    events.push({
      label: "Inspection booked",
      detail: `${enquiry.day} at ${enquiry.time} · ${enquiry.reference}`,
    });
  }
  events.push({ label: "Status now", detail: STATUS_LABEL[enquiry.status] });
  return (
    <div>
      <p className="text-xs font-bold tracking-wide text-muted uppercase">Timeline</p>
      <ul className="mt-2 space-y-2.5">
        {events.map((ev) => (
          <li key={ev.label} className="flex items-start gap-2.5 text-xs">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brick" />
            <span>
              <span className="font-bold text-ink">{ev.label}</span>
              <span className="block text-muted">{ev.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EnquiryModal({
  enquiry,
  onClose,
  onStatus,
  onOpenTab,
  hasFollowUp,
  hasQuote,
  loopStep,
  onAdvanceLoop,
}: {
  enquiry: Enquiry;
  onClose: () => void;
  onStatus: (id: string, status: EnquiryStatus) => void;
  onOpenTab: (tab: TabId) => void;
  hasFollowUp: boolean;
  hasQuote: boolean;
  loopStep: JobLoopStep;
  onAdvanceLoop: (step: JobLoopStep) => void;
}) {
  const audit = getAudit(enquiry.id);
  // Customer Memory (iteration 8): the record this enquiry builds —
  // visits, last service, last price from the price list, last visit.
  // All from the customer's own enquiries; never invented history.
  const record = customerRecordFor(enquiry.name, enquiry.phone);
  const isBooked = enquiry.day !== "To confirm" && enquiry.time !== "To confirm";
  const loopIndex = LOOP_STEPS.findIndex((s) => s.key === loopStep);
  const nextLoopStep: JobLoopStep | null =
    loopStep === "booked" ? "van" : loopStep === "van" ? "done" : loopStep === "done" ? "review" : null;
  const nextLoopLabel: Record<Exclude<JobLoopStep, "review">, string> = {
    booked: "Mark van on the way",
    van: "Mark job done",
    done: "Send review ask",
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle className="font-crown text-base font-bold text-ink">
              {enquiry.name} — {enquiry.service}
            </DialogTitle>
            <StatusPill status={enquiry.status} />
          </div>
          <DialogDescription className="text-xs text-muted">
            Reference {enquiry.reference} · {enquiry.area} · {enquiry.phone}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <AiSummaryBlock enquiry={enquiry} />
          <dl className="grid gap-3 text-xs sm:grid-cols-2">
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Need</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.issue}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Urgency</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.urgency}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Roof</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.roofType}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Area</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.area}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Service</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.service}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Inspection</dt><dd className="mt-0.5 font-semibold text-ink">{enquiry.day} · {enquiry.time}</dd></div>
          </dl>
          {/* Customer Memory (iteration 8): the customer record — built
              from this customer's own enquiries only. A repeat visitor
              is greeted with this history in the live chat. */}
          {record && (
            <div className="rounded-lg border border-line bg-crown-base px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-bold tracking-wide text-muted uppercase">Customer record</p>
                {record.visits > 1 && (
                  <span className="rounded-full bg-brick/15 px-2 py-0.5 text-[11px] font-extrabold text-brick">
                    Returning customer
                  </span>
                )}
              </div>
              <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Visits</dt><dd className="font-semibold text-ink">{record.visits} · first seen {new Date(record.firstSeen).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</dd></div>
                <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Last service</dt><dd className="font-semibold text-ink">{record.lastService}</dd></div>
                <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Last price</dt><dd className="font-semibold text-ink">{record.lastPriceLabel ?? "Price to confirm — James"}</dd></div>
                <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Last visit</dt><dd className="font-semibold text-ink">{record.lastDay} · {record.lastTime} · {record.lastReference}</dd></div>
              </dl>
            </div>
          )}
          {/* Job Loop (iteration 8): booked → van on the way → job done →
              review asked. The owner advances it; the review ask is the
              last step, and no review content is ever invented. */}
          <div>
            <p className="text-xs font-bold tracking-wide text-muted uppercase">Job loop</p>
            {!isBooked ? (
              <p className="mt-1.5 text-xs text-muted">
                Not booked yet — the loop starts once an inspection is booked.
              </p>
            ) : (
              <>
                <ul className="mt-2 space-y-2">
                  {LOOP_STEPS.map((step, i) => (
                    <li key={step.key} className="flex items-start gap-2.5 text-xs">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          i < loopIndex
                            ? "bg-crown-slate text-white"
                            : i === loopIndex
                              ? "bg-brick text-white"
                              : "bg-line text-muted"
                        }`}
                      >
                        {i < loopIndex ? "✓" : i + 1}
                      </span>
                      <span>
                        <span className="font-bold text-ink">{step.label}</span>
                        <span className="block text-muted">{step.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                {loopStep === "review" && (
                  <p className="mt-2 rounded-lg bg-crown-base px-3 py-2 text-xs leading-relaxed text-ink">
                    “{reviewAskText(enquiry.area)}”
                  </p>
                )}
                {nextLoopStep && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onAdvanceLoop(nextLoopStep)}
                    className="mt-2.5 rounded-full px-4 text-xs font-bold"
                  >
                    {nextLoopLabel[loopStep as Exclude<JobLoopStep, "review">]}
                  </Button>
                )}
              </>
            )}
          </div>
          <TranscriptSection enquiry={enquiry} />
          <div>
            <p className="text-xs font-bold tracking-wide text-muted uppercase">Audit scores</p>
            <div className="mt-2">
              <AuditBars enquiry={enquiry} />
            </div>
          </div>
          {audit.status === "held" && (
            <div className="rounded-lg bg-brick/10 px-4 py-3 text-xs leading-relaxed">
              <p className="font-bold text-brick">Held reply — not sent</p>
              <p className="mt-1 text-ink">“{audit.heldReply}”</p>
              <p className="mt-1 text-muted">Why it was held: {audit.flagReason}</p>
              <p className="mt-1 text-muted">What was sent instead: “{audit.sentReply}”</p>
            </div>
          )}
          <TimelineSection enquiry={enquiry} />
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => onOpenTab("audit")}
              className="text-xs font-bold text-crown-slate underline"
            >
              View in Audit →
            </button>
            <button
              type="button"
              onClick={() => onOpenTab("bookings")}
              className="text-xs font-bold text-crown-slate underline"
            >
              View booking →
            </button>
            {hasFollowUp && (
              <button
                type="button"
                onClick={() => onOpenTab("followups")}
                className="text-xs font-bold text-crown-slate underline"
              >
                View follow-up →
              </button>
            )}
            {hasQuote && (
              <button
                type="button"
                onClick={() => onOpenTab("quotes")}
                className="text-xs font-bold text-crown-slate underline"
              >
                View quotes →
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {enquiry.status === "new" && (
              <Button
                type="button"
                size="sm"
                onClick={() => onStatus(enquiry.id, "contacted")}
                className="rounded-full px-4 text-xs font-bold"
              >
                Mark contacted
              </Button>
            )}
            {enquiry.status !== "inspection" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onStatus(enquiry.id, "inspection")}
                className="rounded-full border-crown-slate px-4 text-xs font-bold text-crown-slate hover:bg-crown-slate hover:text-white"
              >
                Mark inspection booked
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Quote detail modal (iteration 8): the written quote as the customer
// would receive it — service, from-price from the price list, what it
// covers — plus its audit check and the owner's next action. The quote
// never goes to the customer before the owner approves it.
function QuoteModal({
  quote,
  onClose,
  onStatus,
  onOpenTab,
}: {
  quote: Quote;
  onClose: () => void;
  onStatus: (id: string, status: QuoteStatus) => void;
  onOpenTab: (tab: TabId) => void;
}) {
  const nextAction: { label: string; status: QuoteStatus } | null =
    quote.status === "draft"
      ? { label: "Submit for approval", status: "awaiting-owner" }
      : quote.status === "awaiting-owner"
        ? { label: "Approve & send", status: "sent" }
        : quote.status === "sent"
          ? { label: "Mark accepted", status: "accepted" }
          : null;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle className="font-crown text-base font-bold text-ink">
              Written quote — {quote.service}
            </DialogTitle>
            <QuoteStatusPill status={quote.status} />
          </div>
          <DialogDescription className="text-xs text-muted">
            {quote.id} · {quote.name} · {quote.phone}
            {quote.reference ? ` · Booking ${quote.reference}` : ""}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-lg border border-line bg-crown-base px-4 py-3">
            <p className="text-xs font-bold tracking-wide text-muted uppercase">What the customer receives</p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink">
              {quote.service} — {quote.amountLabel}. {quote.note} The exact figure is confirmed after inspection.
            </p>
            <p className="mt-2 font-crown text-lg font-bold text-crown-slate tabular-nums">{quote.amountLabel}</p>
          </div>
          <dl className="grid gap-3 text-xs sm:grid-cols-2">
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Customer</dt><dd className="mt-0.5 font-semibold text-ink">{quote.name} · {quote.phone}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Written</dt><dd className="mt-0.5 font-semibold text-ink">{new Date(quote.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Audit</dt><dd className="mt-0.5 font-semibold text-ink">{quote.audit === "passed" ? "Passed — built only from the price list" : "Held for review"}</dd></div>
            <div><dt className="text-xs font-bold tracking-wide text-muted uppercase">Status</dt><dd className="mt-0.5 font-semibold text-ink">{QUOTE_STATUS_LABEL[quote.status]}</dd></div>
          </dl>
          {quote.status === "awaiting-owner" && (
            <p className="rounded-lg bg-brick/15 px-4 py-3 text-xs leading-relaxed text-ink">
              Waiting on James — this quote has not been sent to the customer yet. Approve it below and Sarah sends it.
            </p>
          )}
          {quote.status === "draft" && (
            <p className="rounded-lg bg-crown-base px-4 py-3 text-xs leading-relaxed text-ink">
              Draft — written while the customer waited. Submit it for approval to send it.
            </p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3">
            {quote.enquiryId && (
              <button
                type="button"
                onClick={() => onOpenTab("conversations")}
                className="text-xs font-bold text-crown-slate underline"
              >
                View conversation →
              </button>
            )}
            {quote.reference && (
              <button
                type="button"
                onClick={() => onOpenTab("bookings")}
                className="text-xs font-bold text-crown-slate underline"
              >
                View booking →
              </button>
            )}
          </div>
          {nextAction && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => onStatus(quote.id, nextAction.status)}
                className="rounded-full px-4 text-xs font-bold"
              >
                {nextAction.label}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Stripe pattern: the table is the product. Impeccable column alignment,
// right-aligned tabular numerals, muted gridlines, and a modal dialog
// (progressive disclosure) that holds the full detail without losing
// your place in the list.
function TableShell({ children, minW = 640 }: { children: React.ReactNode; minW?: number }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
      <Table className={minW === 600 ? "min-w-[600px] text-[11px]" : "min-w-[640px] text-[11px]"}>
        {children}
      </Table>
    </div>
  );
}

// Pagination (user rule, iteration 6): no list carries its whole length on
// one page. Five rows per page on desktop, three on narrow phones (user
// rule, iteration 7) — a 5-row table does not fit a ~640px-tall phone
// screen. Previous / Next plus page numbers, and a "Showing A–B of C" line
// so the owner always knows where they are.
function pageSlice<T>(rows: T[], page: number, size: number): T[] {
  return rows.slice((page - 1) * size, page * size);
}

function pageCountFor(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / size));
}

function Pager({
  page,
  total,
  onPage,
  label,
  size,
}: {
  page: number;
  total: number;
  onPage: (p: number) => void;
  label: string;
  size: number;
}) {
  const count = pageCountFor(total, size);
  const safe = Math.min(page, count);
  const from = total === 0 ? 0 : (safe - 1) * size + 1;
  const to = Math.min(total, safe * size);
  // Windowed page numbers with an ellipsis when the list grows long.
  const pages: (number | "…")[] = [];
  if (count <= 5) {
    for (let n = 1; n <= count; n++) pages.push(n);
  } else {
    pages.push(1);
    if (safe > 3) pages.push("…");
    for (let n = Math.max(2, safe - 1); n <= Math.min(count - 1, safe + 1); n++) pages.push(n);
    if (safe < count - 2) pages.push("…");
    pages.push(count);
  }
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <p className="hidden text-xs text-muted sm:block">
        Showing {from}–{to} of {total} {label} · Page {safe} of {count}
      </p>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (safe > 1) onPage(safe - 1);
              }}
              className={safe <= 1 ? "pointer-events-none opacity-40" : undefined}
              aria-disabled={safe <= 1}
            />
          </PaginationItem>
          {pages.map((n, i) => (
            <PaginationItem key={n === "…" ? `e${i}` : n}>
              {n === "…" ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink
                  href="#"
                  isActive={n === safe}
                  onClick={(e) => {
                    e.preventDefault();
                    onPage(n);
                  }}
                  aria-current={n === safe ? "page" : undefined}
                  className="h-8 w-8 rounded-full"
                >
                  {n}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (safe < count) onPage(safe + 1);
              }}
              className={safe >= count ? "pointer-events-none opacity-40" : undefined}
              aria-disabled={safe >= count}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

const TH = "h-auto px-3 py-2 text-left text-[9px] font-bold tracking-wide text-muted uppercase whitespace-nowrap";
const TD = "px-3 py-2.5 align-top";
const TD_NUM = "px-3 py-2.5 align-top text-right tabular-nums whitespace-nowrap";

// --- Iteration 4 (user-sent SaaS references) helpers ---

// Mini spark bars (hope / Niond pattern, iteration 10): a tiny visual
// trace of the numbers behind a stat — per-day totals for the week, or
// one bar per enquiry in created order. The values are the real data
// only; a zero value draws no bar. Decorative: the numbers already live
// in the card, and the iteration-7 "no sparklines" rule is superseded
// here by the iteration-10 brief (sparklines are visuals, not text).
function SparkBars({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(1, ...values);
  return (
    <div aria-hidden="true" data-spark="true" className="mt-1.5 flex h-3 items-end gap-[3px]">
      {values.map((v, i) => (
        <span
          key={i}
          className="min-w-0 flex-1 rounded-t-sm"
          style={{ height: `${(v / max) * 100}%`, minHeight: v > 0 ? 3 : 0, backgroundColor: color }}
        />
      ))}
    </div>
  );
}

// KPI card (Tremor Card + Metric + Text): icon + big stat + tiny label,
// plus a mini spark bar row (iteration 10) and a "View all →" drill-down
// when onOpen is given. Without onOpen the card is static (Audit tab) —
// same look, no dead click target. `pair` is the ShopWave paired number:
// a second, smaller figure beside the big value (e.g. "3" + "of 4") —
// same line, zero extra height, both figures from the same seeded data.
function KpiCard({
  tint,
  label,
  value,
  pair,
  icon,
  spark,
  sparkColor,
  onOpen,
  openLabel,
}: {
  tint: string;
  label: string;
  value: string;
  pair?: string;
  icon: React.ReactNode;
  spark?: number[];
  sparkColor?: string;
  onOpen?: () => void;
  openLabel?: string;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-1">
          <Metric className="font-crown text-lg font-bold whitespace-nowrap text-crown-slate tabular-nums">{value}</Metric>
          {pair && <span className="hidden shrink-0 text-[11px] font-bold whitespace-nowrap text-muted tabular-nums sm:inline">{pair}</span>}
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/70 text-crown-slate sm:h-8 sm:w-8">
          {icon}
        </span>
      </div>
      {spark && sparkColor && <SparkBars values={spark} color={sparkColor} />}
      <Text className="mt-1 text-[9px] font-bold tracking-wide text-crown-slate/70 uppercase sm:text-[11px]">{label}</Text>
      {onOpen && openLabel && <Text className="mt-1 hidden text-xs font-bold text-crown-slate sm:block">{openLabel} →</Text>}
    </>
  );
  if (!onOpen) {
    return <TremorCard className={`rounded-xl ${tint} p-2.5 text-left`}>{body}</TremorCard>;
  }
  return (
    <TremorCard
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      role="button"
      tabIndex={0}
      className={`cursor-pointer rounded-xl ${tint} p-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-sm`}
    >
      {body}
    </TremorCard>
  );
}

// Usage progress bar (CloseCRM pattern, adapted — no money): a share of the
// week's enquiries, with the count beside it.
function UsageBar({ label, done, total, barColor }: { label: string; done: number; total: number; barColor: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <p className="truncate text-[9px] font-bold tracking-wide text-muted uppercase">{label}</p>
      <p className="mt-0.5 text-xs font-bold text-crown-slate tabular-nums">
        {done} / {total} · {pct}%
      </p>
      {/* ProgressBar's prop type is the palette union, but Tremor's
          runtime accepts hex colours (its CustomColor type) — cast
          the brand hex through so the bar is the client colour. */}
      <ProgressBar value={pct} color={barColor as unknown as Color} className="mt-1.5" />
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
    <div className="rounded-2xl border border-line bg-white shadow-sm p-2.5">
      <h2 className="text-xs font-bold text-ink">{monthName}</h2>
      <p className="mt-0.5 hidden text-xs text-muted sm:block">Inspection days are marked.</p>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-muted">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className="py-0.5">{d}</span>
        ))}
        {cells.map((day, i) =>
          day === null ? (
            <span key={`blank-${i}`} />
          ) : (
            <span
              key={day}
              className={`flex items-center justify-center gap-1 rounded-lg py-0.5 tabular-nums sm:flex-col sm:gap-0 ${
                sameDay(new Date(year, month, day), now)
                  ? "bg-crown-slate font-extrabold text-white"
                  : "text-ink"
              }`}
            >
              {day}
              <span
                className={`h-1.5 w-1.5 rounded-full sm:mt-0.5 ${
                  inspectionDays.some((d) => d.getDate() === day)
                    ? sameDay(new Date(year, month, day), now)
                      ? "bg-white"
                      : "bg-crown-slate"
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
  const [modalId, setModalId] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  // Iteration 10 — one Today-rail row expanded at a time (Zendenta
  // expandable rows, in the diary rail). The name still opens the modal.
  const [todayExpandedId, setTodayExpandedId] = useState<string | null>(null);
  // Sidebar groups are collapsible dropdowns (user rule, iteration 7):
  // one group open at a time, so the sidebar never overflows. The group
  // holding the current tab is always opened for you.
  const [openGroup, setOpenGroup] = useState<string>("Main");
  useEffect(() => {
    const group = NAV_GROUPS.find((g) => g.items.some((i) => i.id === tab));
    if (group) setOpenGroup(group.label);
  }, [tab]);
  const [query, setQuery] = useState("");
  // Taskly status filter (iteration 10): the Conversations table filters
  // by enquiry status as well as by the search box. Counts come from the
  // search-filtered list, so the pills never promise rows that are not there.
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [convPage, setConvPage] = useState(1);
  const [bookPage, setBookPage] = useState(1);
  const [auditPage, setAuditPage] = useState(1);
  const [followPage, setFollowPage] = useState(1);
  const [actPage, setActPage] = useState(1);
  // Iteration 8 — the four unique features: waiting list, quotes, job
  // loop. Loaded from localStorage (seeded defaults when empty).
  const [waiting, setWaiting] = useState<WaitingState | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [quoteModalId, setQuoteModalId] = useState<string | null>(null);
  const [waitPage, setWaitPage] = useState(1);
  const [quotePage, setQuotePage] = useState(1);
  const [loopStates, setLoopStates] = useState<JobLoopState[]>([]);
  useEffect(() => {
    setWaiting(loadWaiting());
    setQuotes(loadQuotes());
    setLoopStates(loadJobLoop());
  }, []);
  // Page size shrinks below the desktop breakpoint (user rule, iteration 7):
  // a 5-row table does not fit a ~640px-tall tablet/phone screen, 3 rows
  // does. At lg and up the tables show 5 rows.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const pageSize = narrow ? 3 : 5;

  // Pagination resets whenever the search changes — a filtered list
  // always starts on its first page.
  useEffect(() => {
    setConvPage(1);
    setBookPage(1);
    setAuditPage(1);
    setFollowPage(1);
    setActPage(1);
    setWaitPage(1);
    setQuotePage(1);
  }, [query]);

  useEffect(() => {
    document.title = "Crown Roofing Co.";
  }, []);

  useEffect(() => {
    setEnquiries(loadEnquiries());
    setSettings(loadSettings());
    try {
      if (window.sessionStorage.getItem(ADMIN_AUTH_KEY) === "1") setEntered(true);
    } catch {
      // storage unavailable — normal sign-in still works
    }
  }, []);

  // Escape closes the detail modal and the mobile nav drawer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalId(null);
        setNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setStatus = (id: string, status: EnquiryStatus) => {
    setEnquiries(updateEnquiryStatus(id, status));
  };

  // Iteration 8 handlers: the job loop advances one step at a time
  // (owner-driven); waiting-list offers and quote approvals persist
  // to localStorage through lib/features.ts.
  const loopStepFor = (e: Enquiry): JobLoopStep => {
    const override = loopStates.find((s) => s.enquiryId === e.id);
    if (override) return override.step;
    if (e.day === "Today") return "van";
    return "booked";
  };
  const advanceLoop = (id: string, step: JobLoopStep) => {
    setLoopStates(advanceJobLoop(id, step));
  };
  const offerSlot = (slotId: string, entryId: string) => {
    setWaiting(offerFreedSlot(slotId, entryId));
  };
  const confirmSlot = (slotId: string, entryId: string) => {
    setWaiting(confirmFreedSlot(slotId, entryId));
  };
  const changeQuoteStatus = (id: string, status: QuoteStatus) => {
    setQuotes(updateQuoteStatus(id, status));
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

  // Detail opens in a modal dialog, never in the page flow — the page
  // stays one screen tall (Stripe drill-down pattern, adapted).
  const openConversation = (id: string) => {
    setModalId(id);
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
  // Iteration 10 — spark series for the KPI cards and the Audit stat
  // cards: the real numbers behind each stat, in created order (oldest
  // first). Weekly series come from the 7-day chart data; per-enquiry
  // series are one bar per enquiry, so the bars always agree with the
  // card's own number. Nothing invented.
  const byCreated = [...list].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  const auditAvgFor = (e: Enquiry) => {
    const a = getAudit(e.id);
    return Math.round(((a.resolution + a.accuracy + a.tone + a.handover) / 4) * 10) / 10;
  };
  const weeklyConvSpark = weekly.map((d) => d.conversations);
  const weeklyBookSpark = weekly.map((d) => d.bookings);
  const replySpark = byCreated.map((e) => FIRST_REPLY_SECONDS[e.id] ?? 15);
  // Paired numbers (ShopWave pattern): the fastest first reply this week,
  // from the same per-enquiry seconds as the reply spark.
  const fastestReply = replySpark.length > 0 ? Math.min(...replySpark) : 0;
  const auditSpark = byCreated.map(auditAvgFor);
  const passedSpark = byCreated.map((e) => (getAudit(e.id).status === "passed" ? 1 : 0));
  const heldSpark = byCreated.map((e) => (getAudit(e.id).status === "held" ? 1 : 0));
  // Running pass rate after each enquiry (oldest first): 0%, 50%, 67%,
  // 75% for the seeded week — a real cumulative series, not a flat number.
  const passRateSpark = byCreated.map((_, i) => {
    const seen = byCreated.slice(0, i + 1);
    const passedCount = seen.filter((e) => getAudit(e.id).status === "passed").length;
    return Math.round((passedCount / seen.length) * 100);
  });
  const filtered = query.trim() ? list.filter((e) => matchesQuery(e, query)) : list;
  // Conversations only: the search-filtered list narrowed by the status
  // pills. Bookings and Activities keep sharing `filtered` unchanged.
  const convFiltered = statusFilter === "all" ? filtered : filtered.filter((e) => e.status === statusFilter);
  // Enquiries by area (ShopWave tile grid, adapted): the areas in this
  // week's enquiries, with counts. Clicking a tile searches that area.
  const areaCounts = list.reduce<Record<string, number>>((acc, e) => {
    acc[e.area] = (acc[e.area] ?? 0) + 1;
    return acc;
  }, {});
  const areaTiles = Object.entries(areaCounts).sort((a, b) => b[1] - a[1]);
  const convSafe = Math.min(convPage, pageCountFor(convFiltered.length, pageSize));
  const bookSafe = Math.min(bookPage, pageCountFor(filtered.length, pageSize));
  const auditSafe = Math.min(auditPage, pageCountFor(list.length, pageSize));
  const followSafe = Math.min(followPage, pageCountFor(followUps.length, pageSize));
  const actSafe = Math.min(actPage, pageCountFor(filtered.length, pageSize));
  const modalEnquiry = modalId ? list.find((e) => e.id === modalId) ?? null : null;
  // Iteration 8 derived values: the quote in its modal, waiting-list
  // pagination, and the freed slots the owner can offer right now.
  const modalQuote = quoteModalId ? quotes.find((q) => q.id === quoteModalId) ?? null : null;
  const waitSafe = Math.min(waitPage, pageCountFor(waiting?.entries.length ?? 0, pageSize));
  const quoteSafe = Math.min(quotePage, pageCountFor(quotes.length, pageSize));
  const availableSlots = waiting?.slots.filter((s) => s.status === "available") ?? [];
  const offeredSlots = waiting?.slots.filter((s) => s.status === "offered") ?? [];
  const topWaiting =
    waiting?.entries
      .filter((e) => e.status === "waiting")
      .sort((a, b) => a.priority - b.priority)[0] ?? null;
  // The rail's Freed-slot card mirrors the Waiting tab's offered state:
  // who the currently offered slot is waiting on, if anyone.
  const railOfferedEntry =
    offeredSlots.length > 0 && offeredSlots[0].offeredTo
      ? waiting?.entries.find((e) => e.id === offeredSlots[0].offeredTo) ?? null
      : null;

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
  // Booked inspections in date order, for the right rail (Niond "Daily
  // Meeting" card, adapted): only enquiries with a confirmed day and time.
  const bookedSorted = [...bookingsMade(list)].sort((a, b) => {
    const da = inspectionDate(a);
    const db = inspectionDate(b);
    if (!da || !db) return 0;
    return da.getTime() - db.getTime();
  });

  // Iteration 10 — the diary rail: today's jobs, and the next job after
  // today, from the booked inspections in date order. Nothing invented —
  // a day with no booking shows the next job instead.
  const todayJobs = bookedSorted.filter((e) => {
    const d = inspectionDate(e);
    return d !== null && sameDay(d, now);
  });
  const upNextJob =
    bookedSorted.find((e) => {
      const d = inspectionDate(e);
      return d !== null && !sameDay(d, now);
    }) ?? null;
  const todayLabel = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

  const exportConversations = () => {
    downloadCsv(
      "crown-roofing-conversations.csv",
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
      "crown-roofing-bookings.csv",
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
    <main data-brand="crown" className="min-h-screen overflow-x-clip bg-crown-base">
      {!entered ? (
        <>
          <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark />
            </Link>
            <Link href="/" className="text-xs font-semibold text-ink hover:text-crown-slate">← Back to the site</Link>
          </header>
          <div className="px-4 pt-10 pb-16">
            <OwnerSignIn onEnter={() => setEntered(true)} />
            <div className="mx-auto mt-10 max-w-6xl">
              <h2 className="font-crown text-lg font-bold text-crown-slate">Reply audit — what the owner sees</h2>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted">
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
        <div className="mx-auto flex h-dvh w-full max-w-[1440px] flex-col px-2 py-2 sm:px-4 sm:py-4">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-sm lg:rounded-[24px]">
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              {/* Sidebar — brand chrome only; colour inside the content is state.
                  Grouped sections (Zendenta), owner + Log Out at the bottom
                  (Niond), tip card in the sidebar (hope). */}
              <aside className="shrink-0 overflow-hidden border-b border-line bg-crown-deep text-white lg:flex lg:min-h-0 lg:w-56 lg:flex-col lg:border-b-0">
                <div className="flex items-center justify-between px-4 py-2 lg:block">
                  <Link href="/" className="flex items-center gap-2">
                    <BrandMark dark />
                  </Link>
                  <span className="flex items-center gap-2 lg:hidden">
                    <button
                      type="button"
                      onClick={() => setNavOpen(true)}
                      className="flex items-center gap-1.5 rounded-full border border-white/40 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/10"
                    >
                      <Menu size={12} aria-hidden="true" />
                      Menu
                    </button>
                    <button
                      type="button"
                      onClick={signOut}
                      className="rounded-full border border-white/40 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/10"
                    >
                      Sign out
                    </button>
                  </span>
                </div>
                {/* Mobile nav drawer (below lg): the sidebar list opens as a
                    fixed drawer so the page itself stays one screen tall.
                    On desktop the same list is always visible. */}
                <div
                  className={`max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:flex max-lg:w-64 max-lg:flex-col max-lg:overflow-y-auto max-lg:bg-crown-deep max-lg:p-4 max-lg:shadow-2xl max-lg:transition-transform lg:contents ${
                    navOpen ? "max-lg:translate-x-0" : "max-lg:-translate-x-full"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between lg:hidden">
                    <BrandMark dark />
                    <button
                      type="button"
                      onClick={() => setNavOpen(false)}
                      className="rounded-full border border-white/40 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/10"
                    >
                      Close
                    </button>
                  </div>
                {/* Sidebar navigation is a plain vertical list: one item
                    per line, small icon + label, small spacing. Section
                    labels are plain list headings, not boxes. On phone the
                    list wraps instead of scrolling sideways. */}
                <nav aria-label="Dashboard" className="lg:mt-1 lg:px-3 lg:pb-0">
                  <ul className="flex flex-col gap-0.5">
                    {NAV_GROUPS.map((group) => {
                      const isOpen = openGroup === group.label;
                      return (
                        <Fragment key={group.label}>
                          <li>
                            <button
                              type="button"
                              onClick={() => setOpenGroup(isOpen ? "" : group.label)}
                              aria-expanded={isOpen}
                              className="flex w-full items-center justify-between px-3 pt-2 pb-0.5 text-[9px] font-bold tracking-wider text-white/40 uppercase transition hover:text-white/70"
                            >
                              {group.label}
                              <ChevronDown
                                size={12}
                                aria-hidden="true"
                                className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                              />
                            </button>
                          </li>
                          {isOpen &&
                            group.items.map((t) => (
                              <li key={t.id} className="shrink-0">
                                <button
                                  type="button"
                                  onClick={() => { setTab(t.id); setNavOpen(false); }}
                                  aria-current={tab === t.id ? "page" : undefined}
                                  className={`flex w-full items-center gap-2.5 rounded-md px-3 py-1.5 text-left text-xs font-semibold transition ${
                                    tab === t.id ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
                                  }`}
                                >
                                  <span className={`shrink-0 ${tab === t.id ? "text-white" : "text-white/50"}`}>
                                    {NAV_ICONS[t.id]}
                                  </span>
                                  {t.label}
                                  {t.id === "followups" && followUps.length > 0 && (
                                    <span className="ml-2 rounded-full bg-brick px-2 py-0.5 text-[11px] font-extrabold text-white">
                                      {followUps.length}
                                    </span>
                                  )}
                                </button>
                              </li>
                            ))}
                        </Fragment>
                      );
                    })}
                  </ul>
                </nav>
                <div className="mt-auto p-3">
                  {/* Tip line (hope's sidebar upgrade card, adapted): plain
                      text under a divider, not a card — the sidebar stays
                      a clean list. No prices, no upgrade. */}
                  <div className="border-t border-white/10 px-1 pt-3">
                    <p className="text-[9px] font-bold tracking-wider text-white uppercase">How Sarah is doing</p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-white/85">
                      Sarah answered {totalConversations} enquir{totalConversations === 1 ? "y" : "ies"} this week
                      {held.length > 0
                        ? ` — ${held.length} reply is waiting on you.`
                        : " — nothing is waiting on you."}
                    </p>
                    {held.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setTab("audit")}
                        className="mt-2 text-xs font-bold text-white underline hover:text-white/80"
                      >
                        Review the held reply →
                      </button>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs font-extrabold text-white">
                      J
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white">James</p>
                      <p className="text-xs text-white/60">Owner · {settings.businessName}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={signOut}
                    className="mt-4 flex w-full items-center gap-2.5 rounded-md border border-white/25 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    <span className="shrink-0 text-white/60">{NAV_ICONS.logout}</span>
                    Log out
                  </button>
                  <p className="mt-3 text-xs text-white/60">
                    <Link href="/" className="underline hover:text-white">← Back to the site</Link>
                  </p>
                </div>
                </div>
                {navOpen && (
                  <div
                    aria-hidden="true"
                    onClick={() => setNavOpen(false)}
                    className="fixed inset-0 z-40 bg-crown-slate/40 lg:hidden"
                  />
                )}
              </aside>

              {/* Content */}
              <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-crown-base px-3 py-2.5 sm:px-4 sm:py-4 lg:px-6 lg:py-4">
                {/* Content header (Finexy pattern, iteration 9): greeting
                    + date on the left, owner chip on the right, and the
                    top tabs for every section below it. Pinned at the top
                    of the content area — it never scrolls away. The tabs
                    scroll sideways without a visible scrollbar on narrow
                    screens. No long title, no "Receptionist" line. */}
                <div className="shrink-0">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <h1 className="font-crown text-lg font-bold text-crown-slate">
                        {greeting}, James
                      </h1>
                      <p className="mt-0.5 text-xs text-muted">
                        {dateLine} · {rangeLabel}
                      </p>
                    </div>
                    <div className="hidden items-center gap-2 sm:flex">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-crown-slate text-xs font-extrabold text-white">
                        J
                      </span>
                      <span className="leading-tight">
                        <span className="block text-xs font-bold text-ink">James</span>
                        <span className="block text-[11px] text-muted">Owner</span>
                      </span>
                    </div>
                  </div>
                  <nav aria-label="Sections" className="scrollbar-none mt-2 flex gap-1 overflow-x-auto">
                    {TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTab(t.id)}
                        aria-current={tab === t.id ? "page" : undefined}
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                          tab === t.id ? "bg-crown-slate text-white" : "text-muted hover:bg-white hover:text-ink"
                        }`}
                      >
                        {t.label}
                        {t.id === "followups" && followUps.length > 0 && (
                          <span className="ml-1.5 rounded-full bg-brick px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                            {followUps.length}
                          </span>
                        )}
                      </button>
                    ))}
                  </nav>
                </div>
                {tab === "overview" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {/* Iteration 10 — diary-first Overview. The left column
                        holds the numbers (pastel KPI cards with spark bars,
                        AI summary, compact tables, chart); the right rail IS
                        the diary — Today, the freed slot, and follow-ups due.
                        The rail is the signature: summary only, never detail,
                        and it hides below lg like the tables do. */}
                    <div className="mt-2.5 grid min-h-0 w-full min-w-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_280px]">
                      {/* Left column */}
                      <div className="flex min-h-0 min-w-0 flex-col gap-2.5">
                        {/* Pastel KPI cards (Niond), each with mini spark
                            bars (hope). Bookings made stays the north star
                            — first, crown-slate tint. */}
                        <div className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-4">
                          <KpiCard
                            tint="bg-tint-slate"
                            label="Bookings made"
                            value={`${totalBookings}`}
                            pair={`of ${totalConversations}`}
                            icon={<CalendarCheck size={16} />}
                            spark={weeklyBookSpark}
                            sparkColor="#22262B"
                            onOpen={() => setTab("bookings")}
                            openLabel="View all"
                          />
                          <KpiCard
                            tint="bg-tint-brick"
                            label="Conversations answered"
                            value={`${totalConversations}`}
                            pair={`· ${held.length} held`}
                            icon={<MessagesSquare size={16} />}
                            spark={weeklyConvSpark}
                            sparkColor="#B3402A"
                            onOpen={() => setTab("conversations")}
                            openLabel="View all"
                          />
                          <KpiCard
                            tint="bg-tint-slate-soft"
                            label="Avg first reply"
                            value={avgReply > 0 ? `${avgReply} sec` : "—"}
                            pair={fastestReply > 0 ? `· fastest ${fastestReply}s` : undefined}
                            icon={<Clock size={16} />}
                            spark={replySpark}
                            sparkColor="rgba(34,38,43,0.55)"
                            onOpen={() => setTab("conversations")}
                            openLabel="View all"
                          />
                          <KpiCard
                            tint="bg-tint-brick-soft"
                            label="Average audit score"
                            value={avgAudit > 0 ? `${avgAudit} / 5` : "—"}
                            pair={`· ${passed.length} passed`}
                            icon={<ShieldCheck size={16} />}
                            spark={auditSpark}
                            sparkColor="rgba(179,64,42,0.55)"
                            onOpen={() => setTab("audit")}
                            openLabel="View all"
                          />
                        </div>

                        {/* AI summary — one short line only (user rule,
                            iteration 7): the suggested next action, no
                            paragraph. The numbers already live in the KPIs. */}
                        <div className="shrink-0 rounded-xl border-l-4 border-brick bg-white px-4 py-1.5 sm:py-2">
                          <p className="text-[9px] font-bold tracking-wide text-crown-slate uppercase">AI summary — last 7 days</p>
                          <p className="mt-1 line-clamp-1 text-xs leading-relaxed text-ink">
                            <span className="font-bold text-crown-slate">Next: </span>
                            {summaryNextAction}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                            <button
                              type="button"
                              onClick={() => setTab("conversations")}
                              className="text-xs font-bold text-crown-slate underline"
                            >
                              View conversations →
                            </button>
                            {held.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setTab("audit")}
                                className="text-xs font-bold text-brick underline"
                              >
                                Review the held reply →
                              </button>
                            )}
                            {followUps.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setTab("followups")}
                                className="text-xs font-bold text-crown-slate underline"
                              >
                                See follow-ups ({followUps.length}) →
                              </button>
                            )}
                            {availableSlots.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setTab("waiting")}
                                className="text-xs font-bold text-crown-slate underline"
                              >
                                {availableSlots.length} freed slot{availableSlots.length === 1 ? "" : "s"} to offer →
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Summary tables (user rule, iteration 7): a few
                            compact tables — numbers and status pills, no
                            paragraphs. Desktop-wide only now (xl): at lg the
                            rail already carries the diary, and the tables
                            would push the column past one screen height. */}
                        <div className="hidden shrink-0 gap-3 xl:grid xl:grid-cols-2">
                          <div className="rounded-2xl border border-line bg-white shadow-sm p-2.5">
                            <div className="flex items-center justify-between gap-3">
                              <h2 className="text-xs font-bold text-ink">Latest conversations</h2>
                              <button
                                type="button"
                                onClick={() => setTab("conversations")}
                                className="text-xs font-bold text-crown-slate underline"
                              >
                                View all →
                              </button>
                            </div>
                            <table className="mt-1 w-full text-xs">
                              <tbody>
                                {[...list].reverse().slice(0, 3).map((e, i) => (
                                  <tr key={e.id} className={i === 2 ? "hidden xl:table-row" : ""}>
                                    <td className="py-1 pr-2">
                                      <button
                                        type="button"
                                        onClick={() => openConversation(e.id)}
                                        className="font-bold whitespace-nowrap text-crown-slate hover:underline"
                                      >
                                        {e.name}
                                      </button>
                                    </td>
                                    <td className="py-1 pr-2 whitespace-nowrap text-muted">{e.service}</td>
                                    <td className="py-1 text-right"><StatusPill status={e.status} /></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="rounded-2xl border border-line bg-white shadow-sm p-2.5">
                            <div className="flex items-center justify-between gap-3">
                              <h2 className="text-xs font-bold text-ink">Next inspections</h2>
                              <button
                                type="button"
                                onClick={() => setTab("bookings")}
                                className="text-xs font-bold text-crown-slate underline"
                              >
                                View all →
                              </button>
                            </div>
                            <table className="mt-1 w-full text-xs">
                              <tbody>
                                {bookedSorted.slice(0, 3).map((e, i) => (
                                  <tr key={e.id} className={i === 2 ? "hidden xl:table-row" : ""}>
                                    <td className="py-1 pr-2">
                                      <button
                                        type="button"
                                        onClick={() => openConversation(e.id)}
                                        className="font-bold whitespace-nowrap text-crown-slate hover:underline"
                                      >
                                        {e.name}
                                      </button>
                                    </td>
                                    <td className="py-1 pr-2 whitespace-nowrap text-muted">{e.day} · {e.time}</td>
                                    <td className="py-1 text-right font-bold whitespace-nowrap text-crown-slate tabular-nums">{e.reference}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* The one chart on Overview (summary only). Detail lives
                            on the Activities page — "View all" links out. */}
                        <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-2xl border border-line bg-white shadow-sm p-2.5 sm:p-3">
                          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                            <h2 className="text-xs font-bold text-ink">Activity — last 7 days</h2>
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-crown-slate" /><span className="hidden sm:inline">Conversations answered</span><span className="sm:hidden">Conversations</span>
                              </span>
                              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-brick" /><span className="hidden sm:inline">Bookings made</span><span className="sm:hidden">Bookings</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setTab("activities")}
                                className="text-xs font-bold text-crown-slate underline"
                              >
                                View all →
                              </button>
                            </div>
                          </div>
                          <div className="mx-auto mt-2 flex min-h-0 w-full min-w-0 max-w-3xl flex-1">
                            <WeeklyChart days={weekly} className="h-full min-h-[72px] w-full" />
                          </div>
                        </div>
                      </div>

                      {/* Right rail — the diary (Niond / hope right-rail
                          pattern). Three summary cards, nothing more: what
                          is happening today, the freed slot, and what is
                          still waiting to be chased. */}
                      <aside className="hidden min-h-0 flex-col gap-2.5 lg:flex" aria-label="Today">
                        {/* Today — the diary hero: a dark slate card, the
                            one surface on the dashboard that is dark, so the
                            diary reads as the day's anchor. Today's jobs
                            first, then the next job after today. Rows expand
                            (Zendenta) to one clipped detail line; the name
                            still opens the full modal. */}
                        <div className="shrink-0 rounded-2xl bg-crown-slate p-2 text-white shadow-sm">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="font-crown text-xs font-bold tracking-wide uppercase">Today</h2>
                            <span className="text-[11px] font-semibold text-white/70">{todayLabel}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-white/70">
                            {todayJobs.length === 0 && "No inspections today"}
                          </p>
                          <ul className="mt-2 space-y-2">
                            {todayJobs.map((e) => (
                              <li key={e.id} className="rounded-xl bg-white/10">
                                <div className="flex items-center gap-2 px-2.5 py-1">
                                  <span className="shrink-0 text-xs font-extrabold whitespace-nowrap text-[#f3b7a5] tabular-nums">{e.time}</span>
                                  <button type="button" onClick={() => openConversation(e.id)} className="min-w-0 flex-1 text-left">
                                    <span className="block truncate text-xs font-bold text-white hover:underline">{e.name}</span>
                                    <span className="block truncate text-[11px] text-white/70">{e.service}</span>
                                  </button>
                                  <StatusPill status={e.status} dark />
                                  <button
                                    type="button"
                                    onClick={() => setTodayExpandedId(todayExpandedId === e.id ? null : e.id)}
                                    aria-expanded={todayExpandedId === e.id}
                                    aria-label={`${todayExpandedId === e.id ? "Hide" : "Show"} details for ${e.name}`}
                                    className="shrink-0 rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
                                  >
                                    <ChevronDown size={12} aria-hidden="true" className={`transition-transform ${todayExpandedId === e.id ? "rotate-180" : ""}`} />
                                  </button>
                                </div>
                                {todayExpandedId === e.id && (
                                  <div className="border-t border-white/10 px-2.5 py-1">
                                    <p className="truncate text-[11px] text-white/80">
                                      {e.area} · Ref {e.reference} · {LOOP_LABEL[loopStepFor(e)]}
                                    </p>
                                  </div>
                                )}
                              </li>
                            ))}
                            {upNextJob && (
                              <li className="rounded-xl border border-white/15 px-2.5 py-1">
                                <p className="text-[9px] font-bold tracking-wider text-[#f3b7a5] uppercase">Up next</p>
                                <button type="button" onClick={() => openConversation(upNextJob.id)} className="mt-0.5 block w-full truncate text-left text-xs text-white hover:underline">
                                  <span className="font-bold">{upNextJob.name}</span> — {upNextJob.service} · {upNextJob.day} {upNextJob.time}
                                </button>
                              </li>
                            )}
                          </ul>
                        </div>

                        {/* Freed slot — Gap Filler at a glance. */}
                        <div className="shrink-0 rounded-2xl border border-line bg-white shadow-sm p-2">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-xs font-bold text-ink">Freed slot</h2>
                            {availableSlots.length > 0 ? (
                              <span className="rounded-full bg-brick/15 px-2 py-0.5 text-[11px] font-bold text-brick">Available</span>
                            ) : offeredSlots.length > 0 ? (
                              <span className="rounded-full bg-brick/15 px-2 py-0.5 text-[11px] font-bold text-brick">Offered</span>
                            ) : (
                              <span className="rounded-full bg-line px-2 py-0.5 text-[11px] font-bold text-muted">None free</span>
                            )}
                          </div>
                          {availableSlots.length > 0 ? (
                            <>
                              <p className="mt-1.5 text-xs font-bold text-crown-slate">{availableSlots[0].day} at {availableSlots[0].time}</p>
                              {topWaiting && (
                                <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                                  Next in line: <span className="font-bold text-ink">{topWaiting.name}</span> — {topWaiting.service}
                                </p>
                              )}
                              {topWaiting && (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => offerSlot(availableSlots[0].id, topWaiting.id)}
                                  className="mt-2 rounded-full px-4 text-xs font-bold whitespace-nowrap"
                                >
                                  Offer to {topWaiting.name.split(" ")[0]} →
                                </Button>
                              )}
                            </>
                          ) : offeredSlots.length > 0 && railOfferedEntry ? (
                            <>
                              <p className="mt-1.5 text-xs font-bold text-crown-slate">
                                Offered to {railOfferedEntry.name} — waiting for their confirmation
                              </p>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => confirmSlot(offeredSlots[0].id, railOfferedEntry.id)}
                                className="mt-2 rounded-full px-4 text-xs font-bold whitespace-nowrap"
                              >
                                Record confirmation
                              </Button>
                            </>
                          ) : (
                            <p className="mt-1.5 text-xs leading-relaxed text-muted">
                              No freed slots right now — {(waiting?.entries.filter((w) => w.status === "waiting").length ?? 0)} waiting.
                            </p>
                          )}
                          <button type="button" onClick={() => setTab("waiting")} className="mt-2 block text-xs font-bold text-crown-slate underline">
                            See waiting list →
                          </button>
                        </div>

                        {/* Follow-ups due — CloseCRM progress, adapted: the
                            share of this week's enquiries already chased. */}
                        <div className="shrink-0 rounded-2xl border border-line bg-white shadow-sm p-2">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-xs font-bold text-ink">Follow-ups due</h2>
                            <span className="text-xs font-bold text-crown-slate tabular-nums">{followUps.length} of {totalConversations}</span>
                          </div>
                          <div className="mt-2">
                            <UsageBar label="Chased" done={totalConversations - followUps.length} total={totalConversations} barColor="#B3402A" />
                          </div>
                          {followUps.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {followUps.slice(0, 2).map((f) => (
                                <li key={f.enquiry.id}>
                                  <button type="button" onClick={() => openConversation(f.enquiry.id)} className="block w-full truncate text-left text-xs text-crown-slate hover:underline">
                                    <span className="font-bold">{f.enquiry.name}</span>
                                    <span className="text-muted"> — due {f.due}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </aside>
                    </div>
                  </section>
                )}

                {tab === "conversations" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {/* Table toolbar (Zendenta pattern): search, date range,
                        Export — the search filters the rows below. */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <label htmlFor="conv-search" className="sr-only">Search conversations</label>
                      <Input
                        id="conv-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search name, reference, service…"
                        className="h-auto w-56 max-w-full rounded-full border-line bg-white px-4 py-2 text-xs text-ink placeholder:text-muted focus:border-crown-slate md:text-xs"
                      />
                      <span className="hidden rounded-full bg-white px-3 py-2 text-xs font-bold text-muted sm:block">
                        {rangeLabel}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={loadSeeded}
                        className="rounded-full border-crown-slate px-4 py-2 text-xs font-bold text-crown-slate hover:bg-crown-slate hover:text-white"
                      >
                        Load enquiries
                      </Button>
                      <Button
                        type="button"
                        onClick={exportConversations}
                        className="ml-auto rounded-full px-4 py-2 text-xs font-bold"
                      >
                        Export CSV
                      </Button>
                    </div>
                    {/* Status filter pills (Taskly pattern): All / New /
                        Contacted / Inspection booked, with counts from the
                        search-filtered list. Choosing one resets the page. */}
                    <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
                      {([
                        ["all", "All"],
                        ["new", "New"],
                        ["contacted", "Contacted"],
                        ["inspection", "Inspection booked"],
                      ] as const).map(([value, label]) => {
                        const count = value === "all" ? filtered.length : filtered.filter((e) => e.status === value).length;
                        const active = statusFilter === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => { setStatusFilter(value); setConvPage(1); }}
                            aria-pressed={active}
                            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                              active ? "bg-crown-slate text-white" : "bg-white text-muted hover:text-ink"
                            }`}
                          >
                            {label} · {count}
                          </button>
                        );
                      })}
                    </div>
                    {enquiries === null || convFiltered.length === 0 ? (
                      <EmptyState
                        title={
                          query.trim()
                            ? `No conversations match “${query.trim()}”`
                            : statusFilter !== "all"
                              ? `No ${STATUS_LABEL[statusFilter].toLowerCase()} conversations`
                              : "No enquiries yet"
                        }
                        body={
                          query.trim()
                            ? "Try a different name, reference, service or area — or clear the search to see every conversation."
                            : statusFilter !== "all"
                              ? "Try a different status — or clear the filter to see every conversation."
                              : "When the receptionist answers an enquiry, it will appear here with its summary, audit scores and next action. Book an inspection in the live chat on the home page, or load them with the Load enquiries button above."
                        }
                        action={
                          query.trim() ? (
                            <Button
                              type="button"
                              onClick={() => setQuery("")}
                              className="rounded-full px-4 py-2 text-xs font-bold"
                            >
                              Clear search
                            </Button>
                          ) : statusFilter !== "all" ? (
                            <Button
                              type="button"
                              onClick={() => { setStatusFilter("all"); setConvPage(1); }}
                              className="rounded-full px-4 py-2 text-xs font-bold"
                            >
                              Clear filter
                            </Button>
                          ) : (
                            <Link
                              href="/#live-example"
                              className="inline-block rounded-full bg-crown-slate px-4 py-2 text-xs font-bold text-white transition hover:bg-crown-deep"
                            >
                              Open the live chat →
                            </Link>
                          )
                        }
                      />
                    ) : (
                      <>
                      <TableShell>
                        <TableHeader>
                          <TableRow className="border-b border-line hover:bg-transparent">
                            <TableHead className={TH}>Customer</TableHead>
                            <TableHead className={TH}>Summary</TableHead>
                            <TableHead className={`${TH} hidden md:table-cell`}>Need</TableHead>
                            <TableHead className={`${TH} hidden lg:table-cell`}>Inspection</TableHead>
                            <TableHead className={`${TH} text-right`}>Audit</TableHead>
                            <TableHead className={TH}>Status</TableHead>
                            <TableHead className={TH} aria-label="Detail" />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pageSlice(convFiltered, convSafe, pageSize).map((e) => {
                            const audit = getAudit(e.id);
                            const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
                            return (
                              <TableRow
                                key={e.id}
                                onClick={() => setModalId(e.id)}
                                className="cursor-pointer border-b border-line transition hover:bg-crown-base"
                              >
                                <TableCell className={`${TD} font-semibold text-ink`}>
                                  <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setModalId(e.id);
                                      }}
                                      className="text-left text-crown-slate hover:underline"
                                    >
                                      {e.name}
                                    </button>
                                  <span className="block text-xs font-normal text-muted">
                                    {e.phone} · Ref {e.reference}
                                  </span>
                                  <span className="hidden text-xs font-normal text-muted sm:block">
                                    {new Date(e.createdAt).toLocaleString("en-GB", {
                                      day: "numeric",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </TableCell>
                                <TableCell className={`${TD} leading-relaxed text-muted`}><span className="line-clamp-2">{conversationSummary(e)}</span></TableCell>
                                <TableCell className={`${TD} hidden whitespace-nowrap text-muted md:table-cell`}>{e.issue}</TableCell>
                                <TableCell className={`${TD} hidden whitespace-nowrap text-muted lg:table-cell`}>{e.day} · {e.time}</TableCell>
                                <TableCell className={TD_NUM}>
                                  <span className="font-bold text-ink">{avg}</span>
                                  <span className="text-muted"> / 5</span>
                                </TableCell>
                                <TableCell className={TD}><StatusPill status={e.status} /></TableCell>
                                <TableCell className={`${TD} text-right`}>
                                  <button
                                    type="button"
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      setModalId(e.id);
                                    }}
                                    className="text-xs font-bold whitespace-nowrap text-crown-slate underline"
                                  >
                                    View →
                                  </button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </TableShell>
                      <Pager page={convSafe} total={convFiltered.length} onPage={setConvPage} label="conversations" size={pageSize} />
                      </>
                    )}
                  </section>
                )}

                {tab === "bookings" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <label htmlFor="book-search" className="sr-only">Search bookings</label>
                      <Input
                        id="book-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search name, reference, service…"
                        className="h-auto w-56 max-w-full rounded-full border-line bg-white px-4 py-2 text-xs text-ink placeholder:text-muted focus:border-crown-slate md:text-xs"
                      />
                      <span className="hidden rounded-full bg-white px-3 py-2 text-xs font-bold text-muted sm:block">
                        {rangeLabel}
                      </span>
                      <Button
                        type="button"
                        onClick={exportBookings}
                        className="ml-auto rounded-full px-4 py-2 text-xs font-bold"
                      >
                        Export CSV
                      </Button>
                    </div>
                    {/* Enquiries by area (ShopWave "Sales by Country" tile
                        grid, adapted): one tile per area in this week's
                        enquiries. Clicking a tile searches that area —
                        clicking it again clears the search. */}
                    {areaTiles.length > 0 && (
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Filter by area">
                        {areaTiles.map(([area, count]) => {
                          const active = query.trim().toLowerCase() === area.toLowerCase();
                          return (
                            <button
                              key={area}
                              type="button"
                              onClick={() => setQuery(active ? "" : area)}
                              aria-pressed={active}
                              className={`rounded-xl border border-line px-3 py-2 text-left shadow-sm transition ${
                                active ? "bg-crown-slate text-white" : "bg-white hover:bg-crown-base"
                              }`}
                            >
                              <span className={`block text-base font-bold tabular-nums ${active ? "text-white" : "text-crown-slate"}`}>{count}</span>
                              <span className={`block truncate text-[11px] font-bold ${active ? "text-white/80" : "text-muted"}`}>{area}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {filtered.length === 0 ? (
                      <EmptyState
                        title={query.trim() ? `No bookings match “${query.trim()}”` : "No bookings yet"}
                        body={
                          query.trim()
                            ? "Try a different name, reference, service or area — or clear the search to see every booking."
                            : "When the receptionist books an inspection, it will appear here with its calendar reference, day and time. Book one in the live chat on the home page, or load them from the Conversations tab."
                        }
                        action={
                          query.trim() ? (
                            <Button
                              type="button"
                              onClick={() => setQuery("")}
                              className="rounded-full px-4 py-2 text-xs font-bold"
                            >
                              Clear search
                            </Button>
                          ) : (
                            <Link
                              href="/#live-example"
                              className="inline-block rounded-full bg-crown-slate px-4 py-2 text-xs font-bold text-white transition hover:bg-crown-deep"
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
                          <TableHeader>
                            <TableRow className="border-b border-line hover:bg-transparent">
                              <TableHead className={TH}>Reference</TableHead>
                              <TableHead className={TH}>Customer</TableHead>
                              <TableHead className={`${TH} hidden md:table-cell`}>Service</TableHead>
                              <TableHead className={TH}>Day &amp; time</TableHead>
                              <TableHead className={`${TH} hidden lg:table-cell`}>Job loop</TableHead>
                              <TableHead className={`${TH} text-right`}>Audit</TableHead>
                              <TableHead className={TH}>Status</TableHead>
                              <TableHead className={TH} aria-label="View" />
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {pageSlice(filtered, bookSafe, pageSize).map((e) => {
                              const audit = getAudit(e.id);
                              const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
                              return (
                                <TableRow
                                  key={e.id}
                                  onClick={() => openConversation(e.id)}
                                  className="cursor-pointer border-b border-line transition last:border-0 hover:bg-crown-base"
                                >
                                  <TableCell className={`${TD} font-bold whitespace-nowrap tabular-nums`}>
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setModalId(e.id);
                                      }}
                                      className="text-crown-slate hover:underline"
                                    >
                                      {e.reference}
                                    </button>
                                  </TableCell>
                                  <TableCell className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setModalId(e.id);
                                      }}
                                      className="text-left text-crown-slate hover:underline"
                                    >
                                      {e.name}
                                    </button>
                                    <span className="block text-xs font-normal text-muted">{e.area}</span>
                                  </TableCell>
                                  <TableCell className={`${TD} hidden text-muted md:table-cell`}>{e.service}</TableCell>
                                  <TableCell className={`${TD} whitespace-nowrap text-muted`}>
                                    {e.day} · {e.time}
                                    {e.day === "To confirm" && (
                                      <span className="block text-xs font-bold text-brick">Time to confirm</span>
                                    )}
                                  </TableCell>
                                  <TableCell className={`${TD} hidden lg:table-cell`}>
                                    {e.day === "To confirm" ? (
                                      <span className="text-xs text-muted">Not booked yet</span>
                                    ) : (
                                      <LoopPill step={loopStepFor(e)} />
                                    )}
                                  </TableCell>
                                  <TableCell className={TD_NUM}>
                                    <span className="font-bold text-ink">{avg}</span>
                                    <span className="text-muted"> / 5</span>
                                  </TableCell>
                                  <TableCell className={TD}><StatusPill status={e.status} /></TableCell>
                                  <TableCell className={`${TD} text-right`}>
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setModalId(e.id);
                                      }}
                                      className="text-xs font-bold whitespace-nowrap text-crown-slate underline"
                                    >
                                      Conversation →
                                    </button>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </TableShell>
                      <Pager page={bookSafe} total={filtered.length} onPage={setBookPage} label="bookings" size={pageSize} />
                        <p className="mt-4 text-xs text-muted">
                          {totalBookings} of {totalConversations} enquiries have a confirmed day and time. Michael Okafor&apos;s
                          chimney enquiry is waiting on a price from James before a time can be agreed.
                        </p>
                      </>
                    )}
                  </section>
                )}

                                {tab === "activities" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <label htmlFor="act-search" className="sr-only">Search activities</label>
                      <Input
                        id="act-search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search name, reference, service…"
                        className="h-auto w-56 max-w-full rounded-full border-line bg-white px-4 py-2 text-xs text-ink placeholder:text-muted focus:border-crown-slate md:text-xs"
                      />
                      <span className="hidden rounded-full bg-white px-3 py-2 text-xs font-bold text-muted sm:block">
                        {rangeLabel}
                      </span>
                      <Button
                        type="button"
                        onClick={exportConversations}
                        className="ml-auto rounded-full px-4 py-2 text-xs font-bold"
                      >
                        Export CSV
                      </Button>
                    </div>
                    {/* This week (CloseCRM usage bars, adapted — no money).
                        Moved here from Overview: it is week detail, not a
                        summary element. */}
                    <div className="mt-3 shrink-0 rounded-2xl border border-line bg-white shadow-sm p-3">
                      <h2 className="text-xs font-bold text-ink">This week</h2>
                      <p className="mt-0.5 text-xs text-muted">Shares of the {totalConversations} enquiries this week.</p>
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        <UsageBar label="Answered" done={totalConversations} total={totalConversations} barColor="#22262B" />
                        <UsageBar label="Booked" done={totalBookings} total={totalConversations} barColor="#B3402A" />
                        <UsageBar label="Passed audit" done={passed.length} total={totalConversations} barColor="#22262B" />
                      </div>
                    </div>
                    {enquiries === null || filtered.length === 0 ? (
                      <p className="mt-3 text-xs text-muted">
                        {query.trim()
                          ? `No activities match “${query.trim()}”.`
                          : "No enquiries yet. Book an inspection in the live chat on the home page, or load them from the Conversations tab."}
                      </p>
                    ) : (
                      <>
                        <TableShell minW={600}>
                            <TableHeader>
                              <TableRow className="border-b border-line hover:bg-transparent">
                                <TableHead className={TH}>Customer</TableHead>
                                <TableHead className={`${TH} hidden lg:table-cell`}>Summary</TableHead>
                                <TableHead className={TH}>Inspection</TableHead>
                                <TableHead className={`${TH} hidden lg:table-cell`}>Job loop</TableHead>
                                <TableHead className={TH}>Audit</TableHead>
                                <TableHead className={TH}>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {pageSlice(filtered, actSafe, pageSize).map((e) => (
                                <TableRow
                                  key={e.id}
                                  onClick={() => openConversation(e.id)}
                                  className="cursor-pointer border-b border-line transition last:border-0 hover:bg-crown-base"
                                >
                                  <TableCell className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setModalId(e.id);
                                      }}
                                      className="text-left text-crown-slate hover:underline"
                                    >
                                      {e.name}
                                    </button>
                                    <span className="block text-xs font-normal text-muted">Ref {e.reference} · {e.area}</span>
                                  </TableCell>
                                  <TableCell className={`${TD} hidden leading-relaxed text-muted lg:table-cell`}><span className="line-clamp-2">{conversationSummary(e)}</span></TableCell>
                                  <TableCell className={`${TD} whitespace-nowrap text-muted`}>{e.day} · {e.time}</TableCell>
                                  <TableCell className={`${TD} hidden lg:table-cell`}>
                                    {e.day === "To confirm" ? (
                                      <span className="text-xs text-muted">Not booked yet</span>
                                    ) : (
                                      <LoopPill step={loopStepFor(e)} />
                                    )}
                                  </TableCell>
                                  <TableCell className={TD_NUM}><AuditPill enquiry={e} /></TableCell>
                                  <TableCell className={TD}><StatusPill status={e.status} /></TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                        </TableShell>
                        <Pager page={actSafe} total={filtered.length} onPage={setActPage} label="activities" size={pageSize} />
                      </>
                    )}
                  </section>
                )}

                {tab === "calendar" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                      <div className="min-w-0">
                        <CalendarPanel enquiries={list} />
                      </div>
                      <div className="min-w-0 rounded-2xl border border-line bg-white shadow-sm p-2.5">
                        <h2 className="text-xs font-bold text-ink">Inspections</h2>
                        <p className="mt-0.5 hidden text-xs text-muted sm:block">{totalBookings} booked · soonest first.</p>
                        {bookedSorted.length === 0 ? (
                          <p className="mt-3 text-xs text-muted">No inspections booked yet.</p>
                        ) : (
                          <ul className="mt-2 space-y-2">
                            {bookedSorted.map((e) => (
                              <li key={e.id}>
                                <button
                                  type="button"
                                  onClick={() => openConversation(e.id)}
                                  className="flex w-full items-center justify-between gap-3 rounded-lg bg-crown-base px-3.5 py-1.5 text-left transition hover:bg-tint-brick"
                                >
                                  <span>
                                    <span className="block text-xs font-bold text-ink">{e.name}</span>
                                    <span className="block text-xs text-muted">{e.service} · {e.area}</span>
                                  </span>
                                  <span className="text-right text-xs font-bold whitespace-nowrap text-crown-slate">
                                    {e.day}
                                    <span className="block text-muted">{e.time}</span>
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        {list.some((e) => e.day === "To confirm") && (
                          <p className="mt-2 text-xs leading-relaxed text-muted">
                            {list.find((e) => e.day === "To confirm")?.name}&apos;s enquiry is waiting on a price from James before a time can be agreed.
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                )}

{tab === "audit" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {/* Stat cards — same KPI-card look as Overview
                        (iteration 10): pastel tint, icon, spark bars from
                        the real per-enquiry numbers. Static here: this IS
                        the Audit tab, so there is nowhere to drill to. */}
                    <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                      <KpiCard
                        tint="bg-tint-slate"
                        label="Average score"
                        value={avgAudit > 0 ? `${avgAudit} / 5` : "—"}
                        pair={`· ${passed.length} passed`}
                        icon={<ShieldCheck size={16} />}
                        spark={auditSpark}
                        sparkColor="#22262B"
                      />
                      <KpiCard
                        tint="bg-tint-brick-soft"
                        label="Replies passed"
                        value={`${passed.length}`}
                        pair={`of ${totalConversations}`}
                        icon={<CheckCircle2 size={16} />}
                        spark={passedSpark}
                        sparkColor="rgba(179,64,42,0.55)"
                      />
                      <KpiCard
                        tint="bg-tint-brick"
                        label="Held for review"
                        value={`${held.length}`}
                        pair={`· ${list.length > 0 ? Math.round((held.length / list.length) * 100) : 0}%`}
                        icon={<TriangleAlert size={16} />}
                        spark={heldSpark}
                        sparkColor="#B3402A"
                      />
                      <KpiCard
                        tint="bg-tint-slate-soft"
                        label="Pass rate"
                        value={list.length > 0 ? `${Math.round((passed.length / list.length) * 100)}%` : "—"}
                        pair={`· ${passed.length} of ${list.length}`}
                        icon={<Percent size={16} />}
                        spark={passRateSpark}
                        sparkColor="rgba(34,38,43,0.55)"
                      />
                    </div>
                    {list.length === 0 ? (
                      <EmptyState
                        title="No conversations to audit yet"
                        body="When the receptionist answers an enquiry, every reply is scored here on resolution, accuracy, tone and handover — and any reply the check is unsure about is held for review instead of being sent."
                        action={
                          <Link
                            href="/#live-example"
                            className="inline-block rounded-full bg-crown-slate px-4 py-2 text-xs font-bold text-white transition hover:bg-crown-deep"
                          >
                            Open the live chat →
                          </Link>
                        }
                      />
                    ) : (
                      <>
                      <TableShell>
                        <TableHeader>
                          <TableRow className="border-b border-line hover:bg-transparent">
                            <TableHead className={TH}>Conversation</TableHead>
                            <TableHead className={`${TH} text-right`}>Resolution</TableHead>
                            <TableHead className={`${TH} text-right`}>Accuracy</TableHead>
                            <TableHead className={`${TH} hidden text-right lg:table-cell`}>Tone</TableHead>
                            <TableHead className={`${TH} hidden text-right lg:table-cell`}>Handover</TableHead>
                            <TableHead className={`${TH} text-right`}>Average</TableHead>
                            <TableHead className={TH}>Result</TableHead>
                            <TableHead className={TH} aria-label="Detail" />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pageSlice(list, auditSafe, pageSize).map((e) => {
                            const audit = getAudit(e.id);
                            const avg = Math.round(((audit.resolution + audit.accuracy + audit.tone + audit.handover) / 4) * 10) / 10;
                            return (
                              <TableRow
                                key={e.id}
                                onClick={() => setModalId(e.id)}
                                className="cursor-pointer border-b border-line transition hover:bg-crown-base"
                              >
                                <TableCell className={`${TD} font-semibold text-ink`}>
                                  <button
                                    type="button"
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      setModalId(e.id);
                                    }}
                                    className="text-left text-crown-slate hover:underline"
                                  >
                                    {e.name} — {e.service}
                                  </button>
                                  <span className="block text-xs font-normal text-muted">Reference {e.reference} · {e.area}</span>
                                </TableCell>
                                <TableCell className={`${TD_NUM} ${audit.resolution < 4 ? "font-bold text-brick" : ""}`}>{audit.resolution}/5</TableCell>
                                <TableCell className={`${TD_NUM} ${audit.accuracy < 4 ? "font-bold text-brick" : ""}`}>{audit.accuracy}/5</TableCell>
                                <TableCell className={`${TD_NUM} hidden lg:table-cell ${audit.tone < 4 ? "font-bold text-brick" : ""}`}>{audit.tone}/5</TableCell>
                                <TableCell className={`${TD_NUM} hidden lg:table-cell ${audit.handover < 4 ? "font-bold text-brick" : ""}`}>{audit.handover}/5</TableCell>
                                <TableCell className={`${TD_NUM} font-bold text-ink`}>{avg}/5</TableCell>
                                <TableCell className={TD}><AuditPill enquiry={e} /></TableCell>
                                <TableCell className={TD}>
                                  {audit.status === "held" ? (
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setModalId(e.id);
                                      }}
                                      className="text-xs font-bold whitespace-nowrap text-brick underline"
                                    >
                                      Why held? →
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setModalId(e.id);
                                      }}
                                      className="text-xs font-bold whitespace-nowrap text-crown-slate underline"
                                    >
                                      Conversation →
                                    </button>
                                  )}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </TableShell>
                      <Pager page={auditSafe} total={list.length} onPage={setAuditPage} label="conversations" size={pageSize} />
                      </>
                    )}
                  </section>
                )}

                {tab === "followups" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {/* Follow-up progress (Finexy limit bar, adapted) */}
                    <div className="mt-3 rounded-2xl border border-line bg-white shadow-sm p-4">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-bold text-ink">Follow-ups waiting</span>
                        <span className="font-bold text-crown-slate tabular-nums">
                          {followUps.length} of {totalConversations} enquiries
                        </span>
                      </div>
                      <ProgressBar
                        value={totalConversations > 0 ? Math.round((followUps.length / totalConversations) * 100) : 0}
                        color={"#B3402A" as unknown as Color}
                        className="mt-2 h-2.5"
                      />
                      <p className="mt-2 text-xs text-muted">
                        {followUps.length === 0
                          ? "Queue is clear — every enquiry is booked or answered."
                          : "Each quiet quote gets one polite follow-up. Nothing is chased twice."}
                      </p>
                    </div>
                    {/* Alerts (MeetCraft pattern, adapted): the two things
                        that need a human now — a held reply and a freed
                        slot. Wide screens only; the same actions live on
                        the Audit and Waiting tabs. */}
                    {(held.length > 0 || availableSlots.length > 0) && (
                      <div className="mt-2.5 hidden rounded-2xl border border-line bg-white p-2.5 shadow-sm lg:block">
                        <h2 className="text-xs font-bold text-ink">Alerts</h2>
                        <ul className="mt-1.5 space-y-1.5">
                          {held.length > 0 && (
                            <li className="flex items-center gap-2.5">
                              <span className="h-2 w-2 shrink-0 rounded-full bg-brick" />
                              <p className="min-w-0 flex-1 truncate text-xs">
                                <span className="font-bold text-ink">Held reply — {held[0].name}</span>
                                <span className="text-muted"> · draft held, never sent</span>
                              </p>
                              <button type="button" onClick={() => setTab("audit")} className="shrink-0 text-xs font-bold text-crown-slate underline">
                                Review →
                              </button>
                            </li>
                          )}
                          {availableSlots.length > 0 && topWaiting && (
                            <li className="flex items-center gap-2.5">
                              <span className="h-2 w-2 shrink-0 rounded-full bg-brick" />
                              <p className="min-w-0 flex-1 truncate text-xs">
                                <span className="font-bold text-ink">Freed slot — {availableSlots[0].day} at {availableSlots[0].time}</span>
                                <span className="text-muted"> · {topWaiting.name} is next in line</span>
                              </p>
                              <button type="button" onClick={() => setTab("waiting")} className="shrink-0 text-xs font-bold text-crown-slate underline">
                                Offer →
                              </button>
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                    {followUps.length === 0 ? (
                      <EmptyState
                        title="Follow-up queue is clear"
                        body="No quiet quotes right now. When a quote goes unanswered, it will appear here with the next action and its due time — so nothing is chased too early or forgotten."
                        action={
                          <Button
                            type="button"
                            onClick={() => setTab("conversations")}
                            className="rounded-full px-4 py-2 text-xs font-bold"
                          >
                            See conversations →
                          </Button>
                        }
                      />
                    ) : (
                      <>
                      <TableShell>
                        <TableHeader>
                          <TableRow className="border-b border-line hover:bg-transparent">
                            <TableHead className={TH}>Customer</TableHead>
                            <TableHead className={TH}>Next action</TableHead>
                            <TableHead className={TH}>Due</TableHead>
                            <TableHead className={TH}>Status</TableHead>
                            <TableHead className={TH} aria-label="Actions" />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pageSlice(followUps, followSafe, pageSize).map((f) => (
                            <TableRow key={f.enquiry.id} className="border-b border-line transition last:border-0 hover:bg-crown-base">
                              <TableCell className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                <button
                                  type="button"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    setModalId(f.enquiry.id);
                                  }}
                                  className="text-left text-crown-slate hover:underline"
                                >
                                  {f.enquiry.name} — {f.enquiry.service}
                                </button>
                                <span className="block text-xs font-normal text-muted">
                                  {f.enquiry.phone} · Ref {f.enquiry.reference} · {f.enquiry.area}
                                </span>
                              </TableCell>
                              <TableCell className={`${TD} leading-relaxed text-muted`}><span className="line-clamp-2">{f.action}</span></TableCell>
                              <TableCell className={`${TD} whitespace-nowrap font-semibold text-crown-slate`}>{f.due}</TableCell>
                              <TableCell className={TD}><StatusPill status={f.enquiry.status} /></TableCell>
                              <TableCell className={TD}>
                                <span className="flex flex-wrap gap-2">
                                  {f.enquiry.status === "new" && (
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() => setStatus(f.enquiry.id, "contacted")}
                                      className="rounded-full px-4 text-xs font-bold whitespace-nowrap"
                                    >
                                      Mark contacted
                                    </Button>
                                  )}
                                  {f.enquiry.status !== "inspection" && (
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setStatus(f.enquiry.id, "inspection")}
                                      className="rounded-full border-crown-slate px-4 text-xs font-bold whitespace-nowrap text-crown-slate hover:bg-crown-slate hover:text-white"
                                    >
                                      Mark inspection booked
                                    </Button>
                                  )}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </TableShell>
                      <Pager page={followSafe} total={followUps.length} onPage={setFollowPage} label="follow-ups" size={pageSize} />
                      </>
                    )}
                  </section>
                )}

                {tab === "waiting" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {/* Freed slots (Gap Filler): what is free, who it was
                        offered to, and the completed example — one slot
                        already filled this week. */}
                    <div className="mt-3 shrink-0 space-y-2">
                      {(waiting?.slots ?? []).map((slot) => {
                        const offeredEntry = slot.offeredTo
                          ? waiting?.entries.find((e) => e.id === slot.offeredTo) ?? null
                          : null;
                        return (
                          <div
                            key={slot.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white shadow-sm px-3 py-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-ink">
                                {slot.day} at {slot.time}
                                <span className="ml-2 font-normal text-muted">· {slot.reason}</span>
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                                {slot.status === "filled" && offeredEntry
                                  ? `Offered to ${offeredEntry.name} — confirmed in writing — calendar write ${slot.filledReference}.`
                                  : slot.status === "offered" && offeredEntry
                                    ? `Offered to ${offeredEntry.name} — waiting for their confirmation. Audit: Passed — built only from the freed slot and their own service.`
                                    : "Free slot — offer it to the next customer in line."}
                              </p>
                              {slot.status === "offered" && offeredEntry && (
                                <p className="mt-1 line-clamp-1 text-xs italic text-muted">
                                  “{waitingOfferText(offeredEntry, slot)}”
                                </p>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              {slot.status === "available" && topWaiting ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => offerSlot(slot.id, topWaiting.id)}
                                  className="rounded-full px-4 text-xs font-bold whitespace-nowrap"
                                >
                                  Offer to {topWaiting.name.split(" ")[0]} →
                                </Button>
                              ) : slot.status === "offered" && offeredEntry ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => confirmSlot(slot.id, offeredEntry.id)}
                                  className="rounded-full px-4 text-xs font-bold whitespace-nowrap"
                                >
                                  Record confirmation
                                </Button>
                              ) : slot.status === "filled" ? (
                                <span className="rounded-full bg-crown-slate/10 px-3 py-1 text-xs font-bold whitespace-nowrap text-crown-slate">
                                  Filled · {slot.filledReference}
                                </span>
                              ) : (
                                <span className="rounded-full bg-line px-3 py-1 text-xs font-bold whitespace-nowrap text-muted">
                                  No one waiting
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {(waiting?.entries.length ?? 0) === 0 ? (
                      <EmptyState
                        title="Waiting list is empty"
                        body="When a customer asks for an earlier slot than the next free one, they join the waiting list here — and the next freed slot is offered to them first."
                      />
                    ) : (
                      <>
                        <TableShell>
                          <TableHeader>
                            <TableRow className="border-b border-line hover:bg-transparent">
                              <TableHead className={TH}>Customer</TableHead>
                              <TableHead className={`${TH} hidden md:table-cell`}>Service</TableHead>
                              <TableHead className={`${TH} text-right`}>Priority</TableHead>
                              <TableHead className={`${TH} hidden lg:table-cell`}>Waiting since</TableHead>
                              <TableHead className={TH}>Status</TableHead>
                              <TableHead className={TH} aria-label="Actions" />
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {pageSlice(waiting?.entries ?? [], waitSafe, pageSize).map((entry) => {
                              const offeredSlot = offeredSlots.find((s) => s.offeredTo === entry.id);
                              return (
                                <TableRow key={entry.id} className="border-b border-line transition last:border-0 hover:bg-crown-base">
                                  <TableCell className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                    {entry.name}
                                    <span className="block text-xs font-normal text-muted">{entry.phone} · {entry.area}</span>
                                  </TableCell>
                                  <TableCell className={`${TD} hidden text-muted md:table-cell`}>{entry.service}</TableCell>
                                  <TableCell className={`${TD_NUM} font-bold text-ink`}>#{entry.priority}</TableCell>
                                  <TableCell className={`${TD} hidden whitespace-nowrap text-muted lg:table-cell`}>
                                    {waitingSinceLabel(entry)}
                                  </TableCell>
                                  <TableCell className={TD}>
                                    {entry.status === "waiting" && (
                                      <Badge className="rounded-full bg-crown-slate/10 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-crown-slate shadow-none">
                                        Waiting
                                      </Badge>
                                    )}
                                    {entry.status === "offered" && (
                                      <Badge className="rounded-full bg-brick/15 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-brick shadow-none">
                                        Offered
                                      </Badge>
                                    )}
                                    {entry.status === "booked" && (
                                      <Badge className="rounded-full bg-crown-slate/10 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-crown-slate shadow-none">
                                        Booked · {entry.bookedReference}
                                      </Badge>
                                    )}
                                  </TableCell>
                                  <TableCell className={TD}>
                                    {entry.status === "waiting" && availableSlots.length > 0 && (
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => offerSlot(availableSlots[0].id, entry.id)}
                                        className="rounded-full px-4 text-xs font-bold whitespace-nowrap"
                                      >
                                        Offer freed slot
                                      </Button>
                                    )}
                                    {entry.status === "offered" && offeredSlot && (
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => confirmSlot(offeredSlot.id, entry.id)}
                                        className="rounded-full px-4 text-xs font-bold whitespace-nowrap"
                                      >
                                        Record confirmation
                                      </Button>
                                    )}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </TableShell>
                        <Pager page={waitSafe} total={waiting?.entries.length ?? 0} onPage={setWaitPage} label="waiting customers" size={pageSize} />
                      </>
                    )}
                  </section>
                )}

                {tab === "quotes" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {quotes.length === 0 ? (
                      <EmptyState
                        title="No quotes yet"
                        body="When a visitor asks for a written quote in the live chat, Sarah builds it from the price list and it appears here for the owner to approve."
                        action={
                          <Link
                            href="/#live-example"
                            className="inline-block rounded-full bg-crown-slate px-4 py-2 text-xs font-bold text-white transition hover:bg-crown-deep"
                          >
                            Open the live chat →
                          </Link>
                        }
                      />
                    ) : (
                      <>
                        <TableShell>
                          <TableHeader>
                            <TableRow className="border-b border-line hover:bg-transparent">
                              <TableHead className={TH}>Quote</TableHead>
                              <TableHead className={TH}>Customer</TableHead>
                              <TableHead className={`${TH} hidden md:table-cell`}>Service</TableHead>
                              <TableHead className={`${TH} text-right`}>Amount</TableHead>
                              <TableHead className={TH}>Audit</TableHead>
                              <TableHead className={TH}>Status</TableHead>
                              <TableHead className={TH} aria-label="Actions" />
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {pageSlice(quotes, quoteSafe, pageSize).map((q) => {
                              const nextAction: { label: string; status: QuoteStatus } | null =
                                q.status === "draft"
                                  ? { label: "Submit for approval", status: "awaiting-owner" }
                                  : q.status === "awaiting-owner"
                                    ? { label: "Approve & send", status: "sent" }
                                    : q.status === "sent"
                                      ? { label: "Mark accepted", status: "accepted" }
                                      : null;
                              return (
                                <TableRow
                                  key={q.id}
                                  onClick={() => setQuoteModalId(q.id)}
                                  className="cursor-pointer border-b border-line transition last:border-0 hover:bg-crown-base"
                                >
                                  <TableCell className={`${TD} font-bold whitespace-nowrap tabular-nums`}>
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setQuoteModalId(q.id);
                                      }}
                                      className="text-crown-slate hover:underline"
                                    >
                                      {q.id}
                                    </button>
                                  </TableCell>
                                  <TableCell className={`${TD} font-semibold text-ink whitespace-nowrap`}>
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setQuoteModalId(q.id);
                                      }}
                                      className="text-left text-crown-slate hover:underline"
                                    >
                                      {q.name}
                                    </button>
                                    <span className="block text-xs font-normal text-muted">
                                      {q.phone}
                                      {q.reference ? ` · ${q.reference}` : " · No booking yet"}
                                    </span>
                                  </TableCell>
                                  <TableCell className={`${TD} hidden text-muted md:table-cell`}>{q.service}</TableCell>
                                  <TableCell className={`${TD_NUM} font-bold text-ink`}>{q.amountLabel}</TableCell>
                                  <TableCell className={TD}>
                                    <Badge className="rounded-full bg-crown-slate/10 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-crown-slate shadow-none">
                                      Passed
                                    </Badge>
                                  </TableCell>
                                  <TableCell className={TD}><QuoteStatusPill status={q.status} /></TableCell>
                                  <TableCell className={TD}>
                                    {nextAction ? (
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={(ev) => {
                                          ev.stopPropagation();
                                          changeQuoteStatus(q.id, nextAction.status);
                                        }}
                                        className="rounded-full px-4 text-xs font-bold whitespace-nowrap"
                                      >
                                        {nextAction.label}
                                      </Button>
                                    ) : (
                                      <span className="text-xs font-bold whitespace-nowrap text-crown-slate">Accepted ✓</span>
                                    )}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </TableShell>
                        <Pager page={quoteSafe} total={quotes.length} onPage={setQuotePage} label="quotes" size={pageSize} />
                        <p className="mt-4 text-xs text-muted">
                          Amounts are from the business price list — the exact figure is confirmed after inspection. Work with no price in the list, like chimney repairs, can never get a quote.
                        </p>
                      </>
                    )}
                  </section>
                )}

                {tab === "settings" && (
                  <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {/* Live chat status (CloseCRM plan card, adapted —
                        no prices, no plan tiers): is Sarah answering, and
                        how is she doing this week. */}
                    <div className="mt-2 grid shrink-0 grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-line bg-white shadow-sm p-2 sm:p-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-xs font-bold text-ink"><span className="sm:hidden">Status</span><span className="hidden sm:inline">Live chat status</span></h2>
                        <span className="inline-flex items-center gap-2 rounded-full bg-crown-slate/10 px-3 py-1 text-xs font-bold text-crown-slate">
                          <span className="h-2 w-2 rounded-full bg-crown-slate" /> Online<span className="hidden sm:inline"> — answering now</span>
                        </span>
                      </div>
                      <div className="mt-2 space-y-1 text-xs">
                        <button type="button" onClick={() => setTab("conversations")} className="flex w-full justify-between gap-3 text-left hover:underline"><span className="text-muted">Answered this week</span><span className="font-semibold text-ink tabular-nums">{totalConversations}</span></button>
                        <button type="button" onClick={() => setTab("bookings")} className="flex w-full justify-between gap-3 text-left hover:underline"><span className="text-muted">Inspections booked</span><span className="font-semibold text-ink tabular-nums">{totalBookings}</span></button>
                        <button type="button" onClick={() => setTab("audit")} className="flex w-full justify-between gap-3 text-left hover:underline"><span className="text-muted">Replies held for review</span><span className="font-semibold text-ink tabular-nums">{held.length}</span></button>
                        <button type="button" onClick={() => setTab("conversations")} className="flex w-full justify-between gap-3 text-left hover:underline"><span className="text-muted">Average first reply</span><span className="font-semibold text-ink tabular-nums">{avgReply > 0 ? `${avgReply} seconds` : "—"}</span></button>
                      </div>
                    </div>
                      <div className="rounded-2xl border border-line bg-white shadow-sm p-2 sm:p-2.5">
                      <h2 className="text-xs font-bold text-ink">Business details</h2>
                      <dl className="mt-2 space-y-1 text-xs">
                        <div className="flex justify-between gap-3"><dt className="text-muted">Phone</dt><dd className="font-semibold text-ink">{CONTACT.phone}</dd></div>
                        <div className="flex min-w-0 justify-between gap-3"><dt className="shrink-0 text-muted">Email</dt><dd className="min-w-0 truncate font-semibold text-ink">{CONTACT.email}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Based in</dt><dd className="font-semibold text-ink">{CONTACT.city}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Owner</dt><dd className="font-semibold text-ink">{CONTACT.owner}</dd></div>
                        <div className="flex justify-between gap-3"><dt className="text-muted">Live chat</dt><dd className="font-semibold text-ink">{CONTACT.receptionist}</dd></div>
                      </dl>
                    </div>
                    </div>
                    <form onSubmit={saveSettings} className="mt-2 max-w-xl shrink-0 rounded-2xl border border-line bg-white shadow-sm p-2 sm:p-2.5">
                      <label htmlFor="set-business" className="block text-xs font-bold tracking-wide text-muted uppercase">Business name</label>
                      <Input
                        id="set-business"
                        type="text"
                        value={settings.businessName}
                        onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                        className="mt-1 h-auto w-full rounded-lg border-line bg-crown-base px-3 py-2 text-xs text-ink focus:border-crown-slate md:text-xs"
                      />
                      <label htmlFor="set-areas" className="mt-1 block text-xs font-bold tracking-wide text-muted uppercase">Areas covered</label>
                      <Input
                        id="set-areas"
                        type="text"
                        value={settings.areas}
                        onChange={(e) => setSettings({ ...settings, areas: e.target.value })}
                        className="mt-1 h-auto w-full rounded-lg border-line bg-crown-base px-3 py-2 text-xs text-ink focus:border-crown-slate md:text-xs"
                      />
                      <p className="mt-0.5 text-xs text-muted">Separate areas with commas.</p>
                      <label htmlFor="set-style" className="mt-1 block text-xs font-bold tracking-wide text-muted uppercase">Reply style</label>
                      <select
                        id="set-style"
                        value={settings.replyStyle}
                        onChange={(e) =>
                          setSettings({ ...settings, replyStyle: e.target.value as Settings["replyStyle"] })
                        }
                        className="mt-1 w-full rounded-lg border border-line bg-crown-base px-3 py-2 text-xs text-ink outline-none focus:border-crown-slate"
                      >
                        {REPLY_STYLES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <p className="mt-0.5 text-xs text-muted">
                        Warm and direct is Sarah&apos;s usual voice — short, natural messages, plain language.
                      </p>
                      <Button
                        type="submit"
                        className="mt-1 rounded-full px-4 py-2 text-xs font-bold"
                      >
                        Save settings
                      </Button>
                      {savedNote && <p className="mt-2 text-xs font-semibold text-crown-slate">{savedNote}</p>}
                    </form>
                  </section>
                )}
              </div>
              {modalEnquiry && (
                <EnquiryModal
                  enquiry={modalEnquiry}
                  onClose={() => setModalId(null)}
                  onStatus={setStatus}
                  onOpenTab={(t) => {
                    setModalId(null);
                    setTab(t);
                  }}
                  hasFollowUp={followUps.some((f) => f.enquiry.id === modalEnquiry.id)}
                  hasQuote={quotes.some((q) => q.enquiryId === modalEnquiry.id)}
                  loopStep={loopStepFor(modalEnquiry)}
                  onAdvanceLoop={(step) => advanceLoop(modalEnquiry.id, step)}
                />
              )}
              {modalQuote && (
                <QuoteModal
                  quote={modalQuote}
                  onClose={() => setQuoteModalId(null)}
                  onStatus={changeQuoteStatus}
                  onOpenTab={(t) => {
                    setQuoteModalId(null);
                    setTab(t);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
