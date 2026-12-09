import Link from "next/link";
import ChatSim from "../components/ChatSim";
import ListingCard from "../components/ListingCard";
import WorkflowCanvas from "../components/WorkflowCanvas";
import { CONTACT, LISTINGS, SERVICES } from "../lib/listings";

const TRY_IDEAS = [
  "Ask the price of the Sunrise Gardens house",
  "Say your budget is GH₵500,000 and see what it finds",
  "Ask where the Lakeview Estate land is",
  "Book a viewing — pick a day and a time",
  "Type “talk to the team” at any point",
];

const STEPS = [
  {
    n: "1",
    title: "Customer messages PrimeHomes",
    text: "On WhatsApp, any hour — no app to install, no form to fill.",
  },
  {
    n: "2",
    title: "The receptionist answers",
    text: "A Next.js webhook on Vercel replies from the real listing data — prices, locations, availability.",
  },
  {
    n: "3",
    title: "Qualified enquiry lands in the inbox",
    text: "Budget, area, property, and viewing day/time — ready for the team to confirm.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Demo banner */}
      <div className="bg-burgundy-deep px-4 py-2 text-center text-xs font-semibold text-white/90">
        Demo — fictional sample business. All listings, prices, and contact details are sample data.
      </div>

      {/* Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-burgundy text-base font-extrabold text-white">
            ⌂
          </span>
          <span className="font-display text-xl font-bold text-burgundy">PrimeHomes Realty</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold text-ink sm:gap-6">
          <Link href="#demo" className="hidden hover:text-burgundy sm:inline">Try the demo</Link>
          <Link href="#workflow" className="hidden hover:text-burgundy sm:inline">How it works</Link>
          <Link href="/admin" className="hover:text-burgundy">Owner inbox</Link>
          <Link
            href="#demo"
            className="rounded-full bg-burgundy px-4 py-2 text-white transition hover:bg-burgundy-deep"
          >
            Chat now
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-6 pb-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:pt-10">
        <div>
          <p className="text-xs font-bold tracking-widest text-orange uppercase">AI WhatsApp Receptionist</p>
          <h1 className="font-display mt-3 text-4xl leading-tight font-bold text-burgundy sm:text-5xl">
            Every WhatsApp enquiry answered in seconds.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
            PrimeHomes Realty never misses a buyer again. The AI receptionist greets every
            customer on WhatsApp, asks their budget and area, answers price questions from the
            real listings, and books a viewing — then hands a tidy summary to the team.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="#demo"
              className="rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-white transition hover:bg-burgundy-deep"
            >
              Try the live demo ↓
            </Link>
            <Link
              href="#workflow"
              className="rounded-full border border-burgundy px-6 py-3 text-sm font-bold text-burgundy transition hover:bg-burgundy hover:text-white"
            >
              See the automation
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted">
            No app to install · Replies any hour · Hands over to the team
          </p>
        </div>
        <div className="relative">
          <img
            src="https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&w=1260&h=750&dpr=1"
            alt="Modern two-storey sample house"
            className="h-[320px] w-full rounded-3xl object-cover shadow-xl sm:h-[420px]"
          />
          <div className="absolute bottom-4 left-4 max-w-[85%] rounded-2xl bg-white/95 px-4 py-3 shadow-lg">
            <p className="text-xs font-bold text-muted">PRIMEHOMES · WHATSAPP</p>
            <p className="mt-1 text-sm leading-snug text-ink">
              “Your viewing is booked — Saturday at 10:00 AM. The team will confirm shortly.”
            </p>
          </div>
        </div>
      </section>

      {/* Chat demo */}
      <section id="demo" className="bg-white py-14">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_420px] lg:items-start">
          <div className="lg:pt-8">
            <h2 className="font-display text-3xl font-bold text-burgundy sm:text-4xl">
              Try it — talk to the receptionist
            </h2>
            <p className="mt-3 max-w-md leading-relaxed text-muted">
              This is a live simulation of the WhatsApp chat. Type freely or tap a quick reply —
              the receptionist qualifies you, shows matching sample listings, and books a viewing.
            </p>
            <h3 className="mt-8 text-sm font-bold tracking-wide text-ink uppercase">Things to try</h3>
            <ul className="mt-3 space-y-2.5">
              {TRY_IDEAS.map((idea) => (
                <li key={idea} className="flex items-start gap-2.5 text-sm text-ink">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-base text-xs font-bold text-burgundy">✓</span>
                  {idea}
                </li>
              ))}
            </ul>
            <p className="mt-8 rounded-2xl bg-base px-4 py-3 text-sm leading-relaxed text-muted">
              When you book a viewing, the enquiry is saved in this browser and appears in the{" "}
              <Link href="/admin" className="font-bold text-burgundy underline">owner inbox →</Link>
            </p>
          </div>
          <ChatSim />
        </div>
      </section>

      {/* Workflow canvas */}
      <section id="workflow" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-burgundy sm:text-4xl">See the automation</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          One enquiry, one flow. A message arrives on WhatsApp, the AI agent understands it,
          calls the tools it needs — listings, availability, qualification — and sends the reply
          back in seconds. This is the same flow that runs live, 24/7.
        </p>
        <div className="mt-8">
          <WorkflowCanvas />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-burgundy sm:text-4xl">How it works</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-2xl border border-line bg-base p-6">
                <p className="font-display text-3xl font-bold text-orange">{s.n}</p>
                <h3 className="mt-2 text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-2xl bg-burgundy px-5 py-4 text-sm leading-relaxed text-white">
            Built on the WhatsApp Cloud API with a Next.js webhook on Vercel. Direct from Meta
            there is no monthly fee — and the first 1,000 service messages each month are free.
          </p>
          <h3 className="mt-10 text-sm font-bold tracking-wide text-ink uppercase">What PrimeHomes offers</h3>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((svc) => (
              <div key={svc.title} className="rounded-2xl border border-line p-5">
                <h4 className="font-bold text-burgundy">{svc.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{svc.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Owner inbox preview */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-burgundy sm:text-4xl">What the owner sees</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-muted">
              Every qualified enquiry lands in one inbox — with the buyer&apos;s budget, area,
              chosen property, and viewing time. No more missed messages.
            </p>
          </div>
          <Link
            href="/admin"
            className="rounded-full bg-burgundy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-burgundy-deep"
          >
            Open the owner inbox demo →
          </Link>
        </div>
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-white">
          <div className="grid grid-cols-3 gap-2 border-b border-line bg-base px-5 py-3 text-xs font-bold tracking-wide text-muted uppercase">
            <span>Buyer</span><span>Property</span><span>Viewing</span>
          </div>
          {[
            { buyer: "Sample — Ama K.", property: "4 Bedroom House — Sunrise Gardens", viewing: "Saturday · 10:00 AM", status: "Viewing booked" },
            { buyer: "Sample — Kwame O.", property: "Land — Lakeview Estate", viewing: "Sunday · 2:00 PM", status: "Contacted" },
            { buyer: "Sample — Efua M.", property: "Uncompleted 5 Bedroom — Riverside Court", viewing: "Tomorrow · 4:00 PM", status: "New" },
          ].map((r) => (
            <div key={r.buyer} className="grid grid-cols-3 items-center gap-2 border-b border-line px-5 py-3 text-sm last:border-0">
              <span className="font-semibold text-ink">{r.buyer}</span>
              <span className="text-muted">{r.property}</span>
              <span className="flex flex-wrap items-center gap-2 text-muted">
                {r.viewing}
                <span className="rounded-full bg-base px-2 py-0.5 text-[11px] font-bold text-burgundy">{r.status}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Sample rows shown for illustration. Book a viewing in the demo chat to see your own enquiry appear.</p>
      </section>

      {/* Sample listings */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-burgundy sm:text-4xl">Sample listings</h2>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            The receptionist answers from these sample listings — the same data it uses in the chat above.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LISTINGS.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
            <div className="flex flex-col items-start justify-center rounded-2xl border border-dashed border-line bg-base p-6">
              <p className="font-display text-xl font-bold text-burgundy">Want your own listings here?</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                In the live version, the receptionist reads your real listings — prices, photos,
                and availability — and answers from those.
              </p>
              <Link href="#demo" className="mt-4 rounded-full bg-burgundy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-burgundy-deep">
                Try the demo first
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-burgundy-deep px-4 py-12 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-bold">PrimeHomes Realty</p>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Fictional sample estate agency, created to demonstrate the WhatsApp AI receptionist.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide uppercase">Sample contact</p>
            <p className="mt-2 text-sm text-white/75">WhatsApp: {CONTACT.whatsappLabel}</p>
            <p className="mt-1 text-sm text-white/75">Email: {CONTACT.email}</p>
            <p className="mt-1 text-sm text-white/75">Instagram: {CONTACT.instagramNote}</p>
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide uppercase">Demo pages</p>
            <p className="mt-2 text-sm">
              <Link href="/admin" className="text-white/75 underline hover:text-white">Owner inbox</Link>
            </p>
            <p className="mt-1 text-sm">
              <Link href="/customer" className="text-white/75 underline hover:text-white">Customer view — my enquiry</Link>
            </p>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-6 text-xs text-white/60 sm:px-6">
          Demo — fictional sample business. All listings, prices, locations, and contact details
          are sample data and do not refer to any real business.
        </p>
      </footer>
    </main>
  );
}
