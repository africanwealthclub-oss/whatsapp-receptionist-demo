"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  FileText,
  Mail,
  MessagesSquare,
  Phone,
  User,
  Wrench,
} from "lucide-react";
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

function statusLabel(status: Enquiry["status"]): string {
  if (status === "inspection") return "Inspection booked";
  if (status === "contacted") return "Contacted";
  return "New";
}

// Mini-dashboard KPI card (iteration 10): the owner Overview's KPI
// pattern, smaller — icon + value + tiny label, no drill-down.
function CustKpi({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-white p-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-sm font-bold text-crown-slate tabular-nums">{value}</span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-crown-base text-crown-slate">
          {icon}
        </span>
      </div>
      <p className="mt-1 truncate text-[9px] font-bold tracking-wide text-muted uppercase">{label}</p>
    </div>
  );
}

type CustSection = "booking" | "messages" | "timeline";

const SECTIONS: { id: CustSection; label: string }[] = [
  { id: "booking", label: "My booking" },
  { id: "messages", label: "Messages" },
  { id: "timeline", label: "Timeline" },
];

export default function CustomerPage() {
  // Demo details pre-filled (iteration 10, user request): opening
  // /customer directly shows Hannah Whitfield's demo sign-in already
  // filled in — the visitor only taps "View my enquiry". The values are
  // the documented demo credentials in SIGNIN.md.
  const [name, setName] = useState("Hannah Whitfield");
  const [phone, setPhone] = useState("07700 900123");
  const [error, setError] = useState("");
  const [enquiry, setEnquiry] = useState<Enquiry | null | undefined>(undefined);
  const [section, setSection] = useState<CustSection>("booking");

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
  const loopIndex = LOOP_STEPS.findIndex((s) => s.key === loopStep);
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

  // Greeting header, same pattern as the owner dashboard: time-of-day
  // greeting + date, first name only.
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateLine = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const firstName = enquiry ? enquiry.name.split(" ")[0] : "";

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-crown-base">
      {/* Shared header pattern (iteration 10): "C" monogram + Crown
          Roofing Co., greeting + date, slim section nav. No "Receptionist"
          text, no SVG logo, two colours only (slate + brick red). */}
      <header className="shrink-0 border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-3 pt-2 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brick font-crown text-base font-bold text-white">
              C
            </span>
            <span className="font-crown text-base font-bold text-crown-slate">Crown Roofing Co.</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="hidden text-xs font-semibold text-ink hover:text-crown-slate sm:block">← Back to the site</Link>
            {enquiry && (
              <button
                type="button"
                onClick={() => setEnquiry(undefined)}
                className="rounded-full border border-crown-slate px-3 py-1.5 text-xs font-bold text-crown-slate transition hover:bg-crown-slate hover:text-white"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
        {enquiry && (
          <div className="mx-auto max-w-5xl px-3 pb-2 sm:px-6">
            <h1 className="mt-1 truncate font-crown text-base font-bold text-crown-slate">
              {greeting}, {firstName} <span className="font-body text-xs font-normal text-muted">· {dateLine}</span>
            </h1>
            <nav aria-label="Sections" className="scrollbar-none mt-1.5 flex gap-1 overflow-x-auto">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  aria-current={section === s.id ? "page" : undefined}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                    section === s.id ? "bg-crown-slate text-white" : "text-muted hover:bg-crown-base hover:text-ink"
                  }`}
                >
                  {s.label}
                  {s.id === "messages" && transcript.length > 0 && (
                    <span className="ml-1.5 rounded-full bg-brick px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                      {transcript.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>

      {enquiry === undefined ? (
        <div className="flex min-h-0 flex-1 items-start justify-center overflow-hidden px-4 pt-6 pb-6 sm:pt-10">
          <div className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-xl sm:p-8">
            <p className="font-crown text-xl font-bold text-crown-slate">My enquiry — sign in</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Enter the name and mobile number you used when booking, to see your
              inspection and what happens next. The demo details are already
              filled in — just tap View my enquiry.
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
              {error && <p className="mt-3 text-xs font-semibold text-brick">{error}</p>}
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
      ) : enquiry === null ? (
        <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 pb-6 sm:px-6">
          <div className="w-full rounded-2xl border border-dashed border-line bg-white p-8 text-center">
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
        </div>
      ) : (
        <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3 py-2.5 sm:px-6 sm:py-4">
          {section === "booking" && (
            <section className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
              {/* Summary cards — booking reference, next inspection,
                  service, status. Seeded Hannah Whitfield data only. */}
              <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4">
                <CustKpi icon={<FileText size={14} />} label="Booking reference" value={enquiry.reference} />
                <CustKpi
                  icon={<CalendarCheck size={14} />}
                  label="Next inspection"
                  value={enquiry.day === "To confirm" || enquiry.time === "To confirm" ? "To confirm" : `${enquiry.day} ${enquiry.time}`}
                />
                <CustKpi icon={<Wrench size={14} />} label="Service" value={enquiry.service} />
                <CustKpi icon={<CheckCircle2 size={14} />} label="Status" value={statusLabel(enquiry.status)} />
              </div>
              {/* Customer record (iteration 8): only when this customer
                  has more than one visit — Hannah's first visit hides it. */}
              {record && record.visits > 1 && (
                <p className="shrink-0 rounded-xl bg-brick/15 px-4 py-2 text-xs font-semibold text-crown-slate">
                  Welcome back — you&apos;ve had {record.visits} visits with us.
                </p>
              )}
              {/* Job Loop progress tracker — Booked → Van on the way →
                  Job done → Review asked, current step marked. */}
              <div className="shrink-0 rounded-2xl border border-line bg-white p-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold text-ink">Where your job stands</h2>
                  <span className="text-xs font-bold text-brick">{LOOP_STEPS[loopIndex].label}</span>
                </div>
                <div className="relative mt-2.5">
                  <div aria-hidden="true" className="absolute top-3 right-8 left-8 h-px bg-line" />
                  <div className="relative flex items-start">
                    {LOOP_STEPS.map((step, i) => (
                      <div key={step.key} className="flex min-w-0 flex-1 flex-col items-center text-center">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            i < loopIndex
                              ? "bg-crown-slate text-white"
                              : i === loopIndex
                                ? "bg-brick text-white"
                                : "bg-line text-muted"
                          }`}
                        >
                          {i < loopIndex ? "✓" : i + 1}
                        </span>
                        <span className={`mt-1 text-[10px] leading-tight font-bold ${i <= loopIndex ? "text-ink" : "text-muted"}`}>
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="mt-2 line-clamp-1 text-xs text-muted">{LOOP_STEPS[loopIndex].text}</p>
              </div>
              {/* Service details, full width. "What happens next" lives
                  on the Timeline tab, so this tab fits one screen at
                  390×640 — the two cards stacked did not. */}
              <div className="min-h-0 flex-1 rounded-2xl border border-line bg-white p-3 shadow-sm">
                <h2 className="text-xs font-bold text-ink">Your service</h2>
                {service ? (
                  <>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <p className="min-w-0 truncate font-bold text-ink">{service.title}</p>
                      <span className="shrink-0 rounded-full bg-brick/15 px-2.5 py-1 text-xs font-extrabold whitespace-nowrap text-brick">
                        {service.priceLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">{service.text}</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      Prices are from the business price list — the exact figure depends on the
                      roof, so the inspection is how it gets confirmed.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-2 font-bold text-ink">{enquiry.service}</p>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">
                      This work has no price in the business price list, so Sarah did not guess
                      one. James will confirm the exact figure with you — that is why your
                      inspection day and time are still to confirm.
                    </p>
                  </>
                )}
              </div>
            </section>
          )}

          {section === "messages" && (
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-line bg-white shadow-sm">
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2.5">
                  <h2 className="text-xs font-bold text-ink">Your messages with Sarah</h2>
                  <span className="text-xs font-bold text-muted tabular-nums">{transcript.length} messages</span>
                </div>
                {/* The transcript scrolls inside its own card — the page
                    itself never scrolls. Same pattern as the live chat. */}
                <div className="scrollbar-none min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
                  {transcript.map((line, i) =>
                    line.from === "customer" ? (
                      <div key={i} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-crown-slate px-3 py-2 text-xs leading-relaxed text-white">
                          <p className="whitespace-pre-line">{line.text}</p>
                        </div>
                      </div>
                    ) : (
                      <div key={i} className="flex justify-start">
                        <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-crown-base px-3 py-2 text-xs leading-relaxed text-ink">
                          <p className="text-[11px] font-bold tracking-wide text-muted uppercase">Sarah</p>
                          <p className="mt-0.5 whitespace-pre-line">{line.text}</p>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </section>
          )}

          {section === "timeline" && (
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="min-h-0 rounded-2xl border border-line bg-white p-3 shadow-sm">
                  <h2 className="text-xs font-bold text-ink">Timeline</h2>
                  <ol className="mt-2 space-y-2">
                    {timeline.map((step) => (
                      <li key={step.key} className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            step.done ? "bg-crown-slate text-white" : "bg-line text-muted"
                          }`}
                        >
                          {step.done ? "✓" : "·"}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink">{step.label}</p>
                          <p className="line-clamp-1 text-xs text-muted">{step.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="flex min-h-0 flex-col gap-2.5">
                  <div className="shrink-0 rounded-2xl border border-line bg-white p-3 shadow-sm">
                    <h2 className="text-xs font-bold text-ink">What happens next</h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{nextStepText(enquiry)}</p>
                  </div>
                  <div className="min-h-0 flex-1 rounded-2xl bg-crown-deep p-3 text-white shadow-sm">
                    <h2 className="text-xs font-bold">Contact {CONTACT.name}</h2>
                    <p className="mt-0.5 text-xs text-white/75">{CONTACT.tagline} {CONTACT.city}.</p>
                    <dl className="mt-2 space-y-1.5 text-xs">
                      <div className="flex justify-between gap-4"><dt className="flex items-center gap-1.5 text-white/60"><Phone size={12} /> Phone</dt><dd className="font-semibold">{CONTACT.phone}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="flex items-center gap-1.5 text-white/60"><Mail size={12} /> Email</dt><dd className="min-w-0 truncate font-semibold">{CONTACT.email}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="flex items-center gap-1.5 text-white/60"><User size={12} /> Owner</dt><dd className="font-semibold">{CONTACT.owner} — confirms every inspection</dd></div>
                      <div className="flex justify-between gap-4"><dt className="flex items-center gap-1.5 text-white/60"><MessagesSquare size={12} /> Live chat</dt><dd className="font-semibold">{CONTACT.receptionist} — answers the live chat</dd></div>
                    </dl>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
