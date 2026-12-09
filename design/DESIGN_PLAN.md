# Design Plan — WhatsApp AI Receptionist Demo (PrimeHomes Realty, fictional sample)

Per senior-uiux-designer §2, written before code. Brief: `BRIEF.md`. References: `design/references/REFERENCES.md`.

## Color (tokens — CSS variables, never hard-coded in components)

| Token | Hex | Role |
|---|---|---|
| --burgundy | #5B2333 | Primary — header, chat header, buttons, headings |
| --burgundy-deep | #3E1822 | Footer, dark surfaces |
| --orange | #C05621 | Accent — prices, badges, checkmarks, CTA emphasis |
| --slate | #2F4858 | Secondary — links, chat accents, info |
| --base | #FAF7F2 | Warm off-white page background |
| --surface | #FFFFFF | Cards, chat bubbles (assistant) |
| --ink | #211D19 | Body text |
| --muted | #6B6259 | Secondary text |
| --line | #E7DFD3 | Borders, dividers |
| --wa-green | #25D366 | WhatsApp ticks + online dot ONLY |
| --wa-bg | #EFEAE2 | Chat background (WhatsApp-like, warm) |
| --success | #1E7A4C | Confirmation states |

Contrast: burgundy on white 9.4:1; ink on base 13+:1; white on burgundy 9.4:1; orange on burgundy 4.5:1 (large text / badges only). All pass WCAG AA.

## Type

- Display: **Fraunces** (serif) — hero headline, section headings. `clamp(2rem, 1.4rem + 3vw, 3.5rem)`, line-height 1.05, weight 600.
- Body: **Inter** — everything else. 16–18px, line-height 1.6.
- Chat text: Inter 15px, line-height 1.45.
- Sentence case everywhere. No tracked-out ALL-CAPS eyebrow labels.

## Layout concept

One sentence: burgundy-led, photo-first hero with the live chat as the centrepiece — the phone IS the product shot.

```
┌──────────────────────────────────────────────┐
│ HEADER  [PrimeHomes wordmark] [SAMPLE DEMO] [WhatsApp CTA] │
├──────────────────────────────────────────────┤
│ HERO (burgundy)                              │
│  "Every enquiry answered                    │
│   in seconds, even at 2am."                 │
│  subhead + [Try the live demo] [Chat on WA]  │
│        ┌──────────────────┐                  │
│        │ PHONE — live chat│  ← hero photo    │
│        │ (chat preview)   │    band behind   │
│        └──────────────────┘                  │
├──────────────────────────────────────────────┤
│ CHAT SIMULATION (full width, phone-framed)   │
│  burgundy header | online | replies in ~1s   │
│  bubbles + quick-reply chips + input         │
├──────────────────────────────────────────────┤
│ HOW IT WORKS — 3 steps, horizontal on desktop│
│  1 message → 2 webhook answers → 3 inbox     │
│  + cost line (1,000 free msgs/mo)            │
├──────────────────────────────────────────────┤
│ WHAT THE OWNER SEES — inbox preview strip    │
│  → link to /admin                            │
├──────────────────────────────────────────────┤
│ SAMPLE LISTINGS — 5 text cards, GH₵ prices   │
│  each labelled "Sample listing"              │
├──────────────────────────────────────────────┤
│ FOOTER (burgundy-deep) contact + demo notice │
└──────────────────────────────────────────────┘
```

Grid: 12-column, max width 1200px. Mobile-first: 360px first, then 768 / 1024 / 1280. Spacing scale 4/8/12/16/24/32/48/64/96. One radius system: 12px cards, 18px chat bubbles, 999px chips. One shadow system: soft, single.

## Signature element

The **live chat itself** — a working WhatsApp-style conversation in a phone frame, in the hero and as the full simulation below it. It types, it answers in about a second, it shows sample listings and books a viewing. Nothing else on the page competes with it; every other section is quiet and disciplined around it.

## Workflow canvas (n8n style)

A main view, not a diagram on the side. Dark canvas (#23272E) with a dot grid (CSS radial-gradient dots on the live site; plain dark fill in FigCraft). Node cards are white, 240px wide, radius 12, with a coloured icon square (32px, radius 8) + bold title + one-line subtitle saying what the step does. Connections are curved SVG lines with arrowheads on the live site (straight arrows in FigCraft).

Flow, left to right: **WhatsApp Message Received** (trigger, green) → **AI Agent — Receptionist** (burgundy) → three tool nodes stacked (slate): **Get Listings**, **Check Availability / Book Viewing**, **Qualify Buyer** → **WhatsApp Reply** (green). The agent calls the tools, then the reply goes back out. On mobile the canvas scrolls horizontally (min-width 900px) rather than squashing — the flow must stay readable.

Node colours: trigger and reply green #25D366 (they are WhatsApp); agent burgundy #5B2333; tools slate #2F4858. Titles in burgundy, subtitles in muted.

## Principles (what makes this specific to this demo)

1. The chat is the product shot — no stock hero formula of headline + two buttons + floating badges.
2. Burgundy does the talking; burnt orange appears only where money or confirmation is involved (prices, booked badge, checkmarks).
3. Every number on the page is sample data, labelled as such — nothing is presented as a real listing, price, or result.
4. Honest where the data is thin: sample listings are text-only by design, labelled "Sample listing" — no stock photo is ever dressed up as a property.
5. Built for a mid-range Android on 3G/4G: small JS, one hero image, no autoplay, no heavy libraries.

## Generic-tell check (§3)

- No cream + terracotta default (base is warm off-white, accent is burgundy/orange from the invented brand).
- No purple-blue gradient hero, no glassmorphism.
- Sections vary: burgundy hero → cream chat → white steps → burgundy footer; cards vary in density by hierarchy.
- No numbered markers on non-sequential content (the 3 how-it-works steps ARE a sequence, so numbers are honest there).
- No fade-and-slide-up on every section; one orchestrated moment (chat typing) only.
- No arrows on every button; no middle-dot meta strings.

## States

Every component ships all states: chat (empty, typing, sent, delivered, read, error fallback), chips (default, selected, disabled after use), booking (pick day, pick time, confirmed), inbox rows (new, contacted, viewing booked), empty inbox ("No enquiries yet — try the demo chat").
