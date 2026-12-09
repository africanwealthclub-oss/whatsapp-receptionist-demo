# Design Brief — WhatsApp AI Receptionist Demo (V1)

**Project:** whatsapp-receptionist-demo
**Business:** PrimeHomes Realty — a FICTIONAL sample real estate agency, invented for this demo. No real business, no real listings, no real contact details. Every name, price, location, and phone number in this demo is sample data, clearly labelled as such.
**Type:** Generic sample demo showing how a WhatsApp AI receptionist works for a real estate agency
**Route:** N (Nosyra workflow v3) — FigCraft first, then Next.js, local build gate in this run; repo + deploy later
**Date:** 9 Dec 2026

## Objective

Show, in one page anyone can tap through, exactly how an AI receptionist would handle a real estate agency's WhatsApp enquiries: answer in seconds, qualify the buyer (budget, location, property type), answer price/location questions from the agency's listings, book a viewing, and hand a summary to the owner. The visitor leaves understanding the outcome ("no missed enquiry, answered in seconds") and the owner sees what lands in their inbox.

Success: someone opens the demo, types an enquiry, gets sensible answers about the sample listings, books a viewing, and sees the handover summary — without reading any instructions.

## Assumptions (surfaced before code)

1. The chat is a **simulation** — scripted replies running in the browser, not a live WhatsApp connection. The how-it-works section explains the real wiring (WhatsApp Cloud API webhook, Next.js on Vercel).
2. All listings are **fictional sample data** invented for the demo. Listing cards carry **no photos** — sample listings are text-only with a "Sample listing" label, so no stock photo is ever presented as a real property.
3. Fonts are my choice (Fraunces display + Inter body).
4. Bookings and enquiries store in **localStorage**; the owner view reads the same stored data.
5. The demo never sends a real WhatsApp message. The "Chat on WhatsApp" CTA points at a clearly-labelled sample number.
6. The receptionist is named "PrimeHomes Assistant" (fictional).
7. The agency wordmark is plain text ("PrimeHomes") with a simple inline SVG house mark — no logo file, no real brand assets.

## Brand tokens (PrimeHomes — invented for this demo, not reused from any client)

| Token | Hex | Use |
|---|---|---|
| Burgundy | #5B2333 | Primary — header, chat header, buttons, headings |
| Burgundy deep | #3E1822 | Footer, chat header gradient end |
| Burnt orange | #C05621 | Accent — highlights, badges, prices, CTA emphasis |
| Slate | #2F4858 | Secondary accent — links, chat accents, info |
| Base | #FAF7F2 | Warm off-white page background |
| Ink | #211D19 | Body text |
| WhatsApp green | #25D366 | Only inside the chat simulation chrome (message ticks, "online" dot) — never a brand colour |

## Fonts

- Display: **Fraunces** (serif, premium property feel) — headlines
- Body: **Inter** — chat text, body, labels
- Loaded via CSS `@import` in globals.css. Never `next/font/google`. No binary fonts.

## Sample data (ALL fictional — invented for this demo, labelled "Sample listing" wherever shown)

### Listings (only these 5 — do not present them as real)

1. **4 Bedroom House — Sunrise Gardens** — **GH₵620,000 · Negotiable** — 4 bed, 3 bath, 120×100 plot
2. **Land — Lakeview Estate** — **GH₵95,000 · Per plot** — serviced plots, walled estate
3. **6 Bedroom Mansion — Hillcrest Park** — **GH₵1,850,000** — 6 bed / 6 bath, 100×100 plot
4. **Uncompleted 5 Bedroom — Riverside Court** — **GH₵480,000 · Negotiable** — 5 bed / 3 bath, main street
5. **Walled and Gated Land — Greenfield Heights** — **GH₵1,200,000** — 1 acre / 4 plots

Every listing card carries a "Sample listing" label and the footer states all data is fictional.

### Services (generic)

Houses for Sale · Lands for Sale · Roofing Service · General Construction (foundation to finishing, renovation, borehole drilling, artisan services)

### Contact (fictional sample details)

WhatsApp **+233 20 000 0000** (sample) · Email **hello@primehomes.sample** · Instagram **@primehomesrealty** (sample)

## Pages and sections (in order)

### Public `/`

1. **Header** — "PrimeHomes" text wordmark + house mark, "SAMPLE DEMO" badge, WhatsApp CTA
2. **Hero** — headline "Every enquiry answered in seconds, even at 2am." Subhead: the AI receptionist for PrimeHomes on WhatsApp. CTA "Try the live demo" (scrolls to chat) + "Chat on WhatsApp" (sample wa.me link). Real Pexels house-exterior photo as design imagery, never captioned as a listing.
3. **Chat simulation (the core)** — phone-framed WhatsApp-style chat. Visitor types; PrimeHomes Assistant replies with typing indicator (~1s delay):
   - Greets, asks what they need (buy house / buy land / roofing / construction)
   - Qualifies: budget, location, property type (quick-reply chips + free text)
   - Answers price/location questions from the 5 sample listings (listing cards in-chat)
   - Books a viewing: asks day + time, confirms with a summary card
   - Hands over: "I'll pass this to the PrimeHomes team" + enquiry summary card
   - Fallback for anything outside the script: offers handover to the team, never invents an answer
4. **Workflow canvas (n8n style) — a main view** — dark canvas with connected node cards showing the automation at a glance: WhatsApp Message Received (trigger) → AI Agent (the receptionist) → tools (Get Listings, Check Availability / Book Viewing, Qualify Buyer) → WhatsApp Reply. Each node labelled with what it does; nodes connected with lines/arrows the way n8n shows a workflow. Built as a real canvas in the page (SVG connections), designed in FigCraft first.
5. **How it works** — 3 steps: (1) Customer messages PrimeHomes on WhatsApp → (2) Webhook (Next.js on Vercel) answers from the listing data → (3) Qualified enquiry + viewing lands in the owner's inbox. Plus the cost line: WhatsApp Cloud API has no monthly fee direct from Meta; first 1,000 service messages/month free. No Nosyra prices anywhere.
6. **What the owner sees** — preview strip of the owner inbox (links to `/admin`)
7. **Sample listings strip** — the 5 listings as text cards with prices, each labelled "Sample listing"
8. **Footer** — sample contact details, "Demo — fictional sample business. All listings, prices, and contact details are sample data."

### Owner `/admin`

Demo login shown on the page. Inbox of enquiries captured by the demo (from localStorage): visitor name, need, budget, location, property, viewing date/time, status actions (New → Contacted → Viewing booked). KPIs: enquiries today, viewings booked, avg reply time ("seconds"). Reads the same data the chat simulation creates.

### Customer `/customer`

Demo login shown on the page. Shows the visitor's own enquiry: status, viewing confirmation, and what happens next. Reads the same localStorage data.

## Flows

- Chat: greet → qualify (need, budget, location, type) → listing answers → viewing booking (day/time) → handover summary. Every step works from quick-reply chips and free text.
- Booking confirmation appears as a card inside the chat and in `/customer`; the `/admin` inbox updates from the same stored data.
- All modals (if any): Esc, backdrop click, close button, focus trap, full-screen sheet on mobile.

## Photos (Phase 4)

- Hero: one Pexels house-exterior photo (Pexels 323780, HTTP 200 verified, local 1920×1238), downloaded locally. Design imagery only — never labelled as a listing.
- Listing cards: no photos (sample listings are text-only by design).
- Chat avatars: no photos — initials/monogram only.

## Out of scope (deferred to V2)

- Live WhatsApp Cloud API connection (needs a real WhatsApp Business number + Meta app setup)
- Real AI model replies (simulation only in V1)
- Payments, MoMo, or deposits in the demo
- Multi-language replies
- Loom video (to be recorded after the live link is verified)

## Open questions

- None blocking the build.

## Reference log (Phase 1)

Recorded in `design/references/REFERENCES.md` — 11 references from 6 source types, 5 winners.

## Gate checklist (Part 1)

- [x] Brief written, brand tokens and fonts named (rewritten 9 Dec for the generic PrimeHomes sample)
- [x] Reference research done (11 refs, 6 source types), 5 winners chosen — `design/references/REFERENCES.md`. Caveat: no live screenshots — as a background subagent I have no live browser and headless screenshots fail in this VM; references logged with URLs + patterns taken.
- [x] Niche research file done — `research-niche.md` (adapted scope; evidence-based, no invented stats)
- [x] Design brief complete (this file) + design plan `design/DESIGN_PLAN.md`
- [x] Every photo verified (Pexels 323780 HTTP 200, local 1920×1238) and downloaded locally (`public/images/hero-house.jpg`); no logo files — text wordmark + inline SVG mark
- [x] FigCraft design built (`design/primehomes-receptionist.figcraft`, 142 nodes, 4 frames), real photo in the hero slot, every frame exported and checked visually — 3 issues found and fixed in the first build (white default fills hiding text, text not wrapping), plus 1 leftover fact line fixed in the rebrand. Caveat: Fraunces is not installed in this VM, so FigCraft renders headlines in a fallback font; real Fraunces renders on the live site via Google Fonts.
- [x] FigCraft frame 4 — n8n-style workflow canvas (dark canvas, connected node cards: trigger → AI Agent → tools → reply), exported and checked — 2 issues found and fixed in the first build (row frame defaulted to a white fill, hiding the cards; diagonal arrows render horizontal-only, so the 4 diagonal connections are bezier vector curves with › arrowheads). Also found and removed a pre-existing duplicate "03" frame left over from the rebrand (file had 138 nodes / 4 top-level frames; now 142 nodes / 4 top-level frames, one "03" only).
- [x] Tokens exported from FigCraft in Tailwind format — `design/tokens-tailwind.css` (PrimeHomes burgundy/orange/slate/base/ink)

## Gate checklist (Part 2 — Development, 9 Dec)

- [x] Chat engine `lib/chat.ts` — scripted state machine (greet → need → budget → location → bedrooms → matches → day → time → name → handover); free-text parsing for budget/bedrooms/day/time/estate names; direct price/location answers only from `lib/listings.ts`; fallback hands over to the team, never invents
- [x] `components/ChatSim.tsx` — WhatsApp-style chat (typing indicator ~1s, quick-reply chips, in-chat listing cards, read ticks, reset, saves enquiry to localStorage on booking)
- [x] `components/WorkflowCanvas.tsx` — n8n-style dark canvas with dot grid, 6 labelled node cards, curved SVG connections with arrowheads (trigger → AI Agent → 3 tools → reply); horizontal scroll on mobile
- [x] Pages: `/` (hero, chat demo, workflow canvas, how-it-works + WhatsApp Cloud API cost line, owner-inbox preview, sample listings, footer — no Nosyra prices), `/admin` (owner inbox from localStorage, KPIs, New → Contacted → Viewing booked, demo login shown, sample-data seeder), `/customer` (enquiry status + viewing confirmation timeline, demo login shown)
- [x] Local build passes — `npm run build` 9 Dec: compiled successfully, types clean (1 TS error found and fixed: `s.bedrooms` narrowing in `matchListings`), 6 static pages, routes `/`, `/admin`, `/customer`
- [x] Production server verified locally — `next start` on port 3109: `/`, `/admin`, `/customer`, `/images/hero-house.jpg` all HTTP 200; home-page HTML contains the workflow-canvas and chat-demo sections
- [x] Zero "Livemas" (and zero old Livemas hex values) anywhere in the project, grep-verified excluding node_modules/.next
- [ ] GitHub repo creation — user creates the empty public repo (connector cannot create repos)
- [ ] Deploy to Vercel + verify the public link live
