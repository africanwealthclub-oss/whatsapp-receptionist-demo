import Link from "next/link";
import ChatSim from "../components/ChatSim";
import FloatingChat from "../components/FloatingChat";
import WorkflowCanvas from "../components/WorkflowCanvas";
import { AREAS, CONTACT, SERVICES } from "../lib/services";
import { seedEnquiries } from "../lib/store";

const HERO_PHOTO =
  "https://images.pexels.com/photos/33404248/pexels-photo-33404248.jpeg?auto=compress&cs=tinysrgb&w=1600";
const EXAMPLE_PHOTO =
  "https://images.pexels.com/photos/31771166/pexels-photo-31771166.jpeg?auto=compress&cs=tinysrgb&w=1600";

const TRY_IDEAS = [
  "Say “I’ve got a leak” and see how Sarah triages it",
  "Ask how much a flat roof costs — she answers from the price list",
  "Ask how much a chimney repair costs — she won’t guess a price",
  "Book an inspection — pick a day and a time, then confirm it in writing",
  "Type “talk to the team” at any point",
];

const STEPS = [
  {
    n: "1",
    title: "Add one embed script",
    text: "A short script on your website places the chat widget on every page. No rebuild, no new tools to learn.",
  },
  {
    n: "2",
    title: "Sarah answers only from your real data",
    text: "She greets every visitor, qualifies them, and answers from your services, prices and areas. If she doesn't know, she says so — she never guesses.",
  },
  {
    n: "3",
    title: "Nothing is booked until you confirm it",
    text: "She proposes a day and time, you confirm it in writing, and the booking is only created when the calendar writes it — with the booking reference the calendar returns.",
  },
  {
    n: "4",
    title: "Every reply is checked first",
    text: "Facts, tone and promises are checked before anything is sent. Anything unsure goes to you, and every conversation is scored — resolution, accuracy, tone, handover.",
  },
];

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  inspection: "Inspection booked",
};

export default function Home() {
  const preview = seedEnquiries();
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-base font-extrabold text-white">
            N
          </span>
          <span className="font-display text-xl font-bold text-navy">
            Nosyra <span className="text-cyan">Receptionist</span>
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold text-ink sm:gap-6">
          <Link href="#live-example" className="hidden hover:text-navy sm:inline">See it working</Link>
          <Link href="#how" className="hidden hover:text-navy sm:inline">How it works</Link>
          <Link href="#workflow" className="hidden hover:text-navy sm:inline">Workflow</Link>
          <Link href="/admin" className="hover:text-navy">Owner inbox</Link>
          <Link
            href="#live-example"
            className="rounded-full bg-navy px-4 py-2 text-white transition hover:bg-navy-deep"
          >
            Chat now
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-6 pb-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:pt-10">
        <div>
          <p className="text-xs font-bold tracking-widest text-cyan uppercase">Nosyra Receptionist</p>
          <h1 className="font-display mt-3 text-4xl leading-tight font-bold text-navy sm:text-5xl">
            Every visitor answered in seconds.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
            The live-chat receptionist for your website. It greets every visitor, qualifies
            them, books the appointment, and hands over to you — like a real person, never
            like a machine. No missed enquiries, no forms, no waiting.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="#live-example"
              className="rounded-full bg-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-deep"
            >
              Try the live chat ↓
            </Link>
            <Link
              href="#how"
              className="rounded-full border border-navy px-6 py-3 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
            >
              See how it works
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted">
            Replies in seconds · Books appointments · Hands over to you
          </p>
        </div>
        <div className="relative">
          <img
            src={HERO_PHOTO}
            alt="A roofer installing shingles on a house roof"
            className="h-[320px] w-full rounded-3xl object-cover shadow-xl sm:h-[420px]"
          />
          <div className="absolute left-4 max-w-[85%] rounded-2xl bg-white/95 px-4 py-3 shadow-lg" style={{ top: "calc(100% - 6.5rem)" }}>
            <p className="text-xs font-bold text-muted">SARAH · CROWN ROOFING CO</p>
            <p className="mt-1 text-sm leading-snug text-ink">
              “Your inspection is booked — tomorrow at 9:00 AM. James will confirm the time.”
            </p>
          </div>
        </div>
      </section>

      {/* Live example — Crown Roofing Co */}
      <section id="live-example" className="bg-crown-base py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <img
            src="/crown-roofing-logo.svg"
            alt="Crown Roofing Co. — Roofs built to last."
            className="h-16 w-auto"
          />
          <p className="mt-6 text-xs font-bold tracking-widest text-brick uppercase">See it working</p>
          <h2 className="font-crown mt-2 text-3xl font-bold tracking-tight text-crown-slate uppercase sm:text-4xl">
            See it working — {CONTACT.name}
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-crown-muted">
            A roofing company in Leeds. {CONTACT.tagline} No fuss, no jargon — Sarah
            answers their enquiries here: she triages leaking roofs, asks about the
            roof, and books the inspection. Try it yourself: type freely or tap a
            quick reply.
          </p>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_420px] lg:items-start">
            <div>
              <h3 className="font-crown text-sm font-bold tracking-wide text-crown-slate uppercase">What Crown Roofing Co offers</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {SERVICES.map((svc) => (
                  <div key={svc.id} className="rounded-2xl border border-line bg-white p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-bold text-crown-slate">{svc.title}</h4>
                      <span className="shrink-0 rounded-full bg-crown-amber/25 px-2.5 py-1 text-xs font-extrabold text-crown-slate">
                        {svc.priceLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-crown-muted">{svc.text}</p>
                  </div>
                ))}
              </div>
              <h3 className="font-crown mt-8 text-sm font-bold tracking-wide text-crown-slate uppercase">Areas covered</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {AREAS.map((a) => (
                  <span key={a} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-crown-slate">
                    {a}
                  </span>
                ))}
              </div>
              <p className="mt-6 text-sm leading-relaxed text-crown-muted">
                {CONTACT.name} · {CONTACT.tagline} · {CONTACT.city} · {CONTACT.phone} · {CONTACT.email}
              </p>
              <h3 className="font-crown mt-8 text-sm font-bold tracking-wide text-crown-slate uppercase">Things to try</h3>
              <ul className="mt-3 space-y-2.5">
                {TRY_IDEAS.map((idea) => (
                  <li key={idea} className="flex items-start gap-2.5 text-sm text-ink">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-brick">✓</span>
                    {idea}
                  </li>
                ))}
              </ul>
              <p className="mt-8 rounded-2xl bg-white px-4 py-3 text-sm leading-relaxed text-crown-muted">
                When you book an inspection, the enquiry is saved in this browser and appears in the{" "}
                <Link href="/admin" className="font-bold text-brick underline">owner inbox →</Link>
              </p>
            </div>
            <ChatSim />
          </div>

          <div className="relative mt-12 overflow-hidden rounded-3xl">
            <img
              src={EXAMPLE_PHOTO}
              alt="A roofer at work on a new house roof"
              className="h-[300px] w-full object-cover object-top sm:h-[360px]"
            />
            <div className="absolute left-4 max-w-[85%] rounded-2xl bg-white/95 px-4 py-3 shadow-lg" style={{ top: "calc(100% - 6.5rem)" }}>
              <p className="text-xs font-bold text-muted">SARAH · CROWN ROOFING CO</p>
              <p className="mt-1 text-sm leading-snug text-ink">
                “Let me bring James in — he&apos;ll confirm the inspection time.”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-navy sm:text-4xl">How it works</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          One embed script on the business website. The receptionist does the rest — and
          the owner stays in control of every booking.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl border border-line bg-white p-6">
              <p className="font-display text-3xl font-bold text-cyan">{s.n}</p>
              <h3 className="mt-2 text-lg font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 rounded-2xl bg-navy px-5 py-4 text-sm leading-relaxed text-white">
          The receptionist answers from the business&apos;s own services and prices — never
          from guesswork. Anything outside its script goes straight to the owner, and
          every reply is checked before it is sent.
        </p>
      </section>

      {/* Workflow canvas */}
      <section id="workflow" className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-navy sm:text-4xl">See the workflow</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">
            A strict, smart receptionist system — not a simple chat flow. Five lanes,
            each doing one job: the enquiry comes in, the receptionist answers only
            from real business data, fixed gates decide what may be booked, every
            reply is checked before it is sent, and the owner can take over at any
            point.
          </p>
          <div className="mt-8">
            <WorkflowCanvas />
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-base p-6">
              <h3 className="text-base font-bold text-navy">Built on n8n</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The workflow runs on n8n: an AI Agent node, a Guardrails node that
                checks every reply, and a human-review step for anything unsure.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-base p-6">
              <h3 className="text-base font-bold text-navy">Real calendar</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Availability comes from the business&apos;s real calendar. A booking
                only exists after the calendar write — the confirmation quotes the
                booking reference the calendar returns.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-base p-6">
              <h3 className="text-base font-bold text-navy">Reply audit (LLM judge)</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                An independent check scores every reply against a written rubric —
                resolution, accuracy, tone, handover — and the owner sees the scores
                in the inbox.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Owner inbox preview */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-navy sm:text-4xl">What the owner sees</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-muted">
              Every qualified enquiry lands in one inbox — with the visitor&apos;s name,
              phone, issue, roof type, area, and inspection time. No more missed messages.
            </p>
          </div>
          <Link
            href="/admin"
            className="rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
          >
            Open the owner inbox →
          </Link>
        </div>
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-white">
          <div className="grid grid-cols-3 gap-2 border-b border-line bg-base px-5 py-3 text-xs font-bold tracking-wide text-muted uppercase">
            <span>Visitor</span><span>Job</span><span>Inspection</span>
          </div>
          {preview.map((r) => (
            <div key={r.id} className="grid grid-cols-3 items-center gap-2 border-b border-line px-5 py-3 text-sm last:border-0">
              <span className="font-semibold text-ink">{r.name}</span>
              <span className="text-muted">{r.service} · {r.area}</span>
              <span className="flex flex-wrap items-center gap-2 text-muted">
                {r.day} · {r.time}
                <span className="rounded-full bg-base px-2 py-0.5 text-[11px] font-bold text-navy">{STATUS_LABEL[r.status]}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-2xl bg-navy px-5 py-4 text-sm leading-relaxed text-white">
          Reply audit: every conversation is scored — resolution, accuracy, tone,
          handover — and replies the check is unsure about are held for review
          instead of being sent. One reply is currently held for review in the inbox.
        </p>
      </section>

      {/* Customer view preview */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-navy sm:text-4xl">What the customer sees</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-muted">
                After booking, the visitor can check their enquiry — inspection time,
                status, and what happens next — in their own view.
              </p>
            </div>
            <Link
              href="/customer"
              className="rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep"
            >
              Open the customer view →
            </Link>
          </div>
          <div className="mt-8 rounded-2xl border border-line bg-base p-6">
            <p className="text-xs font-bold tracking-wide text-muted uppercase">Inspection confirmation</p>
            <p className="font-display mt-2 text-xl font-bold text-navy">Leak repair — Pitched — tiles roof, Leeds</p>
            <p className="mt-1 text-sm text-muted">Tomorrow at 9:00 AM · Booked by Hannah Whitfield · Reference CR-2026-0147</p>
            <ol className="mt-5 space-y-3">
              {[
                { label: "Enquiry received", text: "Sarah sent your details to the Crown Roofing Co team.", done: true },
                { label: "Team contacted you", text: "The team confirmed your inspection time.", done: true },
                { label: "Inspection booked", text: "Your inspection is confirmed — see the details above.", done: true },
              ].map((step) => (
                <li key={step.label} className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step.done ? "bg-success text-white" : "bg-line text-muted"}`}>
                    {step.done ? "✓" : "·"}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{step.label}</p>
                    <p className="text-sm text-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-deep px-4 py-12 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-bold">
              Nosyra <span className="text-cyan">Receptionist</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              The live-chat receptionist for your website — by Nosyra Digital. Answers
              every visitor in seconds, books the appointment, hands over to you.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide uppercase">Nosyra Digital</p>
            <p className="mt-2 text-sm text-white/75">www.nosyradigital.com.ng</p>
            <p className="mt-1 text-sm text-white/75">info@nosyradigital.com.ng</p>
            <p className="mt-1 text-sm text-white/75">+234 705 846 6586 · Lagos, Nigeria</p>
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide uppercase">Pages</p>
            <p className="mt-2 text-sm">
              <Link href="/admin" className="text-white/75 underline hover:text-white">Owner inbox</Link>
            </p>
            <p className="mt-1 text-sm">
              <Link href="/customer" className="text-white/75 underline hover:text-white">Customer view — my enquiry</Link>
            </p>
            <p className="mt-1 text-sm">
              <Link href="#live-example" className="text-white/75 underline hover:text-white">See it working — Crown Roofing Co</Link>
            </p>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-6 text-xs text-white/60 sm:px-6">
          Nosyra Receptionist by Nosyra Digital · The roofing example shows the receptionist
          working for Crown Roofing Co, Leeds.
        </p>
      </footer>

      <FloatingChat />
    </main>
  );
}
