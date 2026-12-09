# Reference Log — WhatsApp AI Receptionist Demo (PrimeHomes Realty sample)

Researched 9 Dec 2026. 11 references from 6 source types. Patterns taken only — no images, copy, logos, or layouts copied wholesale.

**Screenshot note:** as a background subagent I have no live browser, and headless screenshots fail in this VM (same as the Adom Stores rebuild). References are logged here with source URLs and the exact pattern taken from each. A human pass can screenshot the winners into this folder later.

## The references

| # | Source type | Reference | URL |
|---|---|---|---|
| 1 | Product UI / flow builder | ChatSyncs — Real Estate Property Showcase Bot (SkyView Properties) | https://help.chatsyncs.com/docs/use-cases/real-estate-property-showcase-bot |
| 2 | Product UI / template | Landbot — Lead Gen for Real Estate Agencies (WhatsApp chatbot template) | https://webflow.landbot.io/chabot-templates/real-estate-agencies |
| 3 | Product UI / flow builder | VyaparPing — WhatsApp Chatbot Builder (Sunrise Realty example flow) | https://www.vyaparping.com/chatbot-builder |
| 4 | UI flow library | Whimsical — Chat App Design (15 WhatsApp screens wireframed from Mobbin) | https://whimsical.com/templates/chat-app-wireframe |
| 5 | UI flow library | Mobbin — chat/messaging flows (WhatsApp, Telegram, iMessage) | https://mobbin.com/explore/mobile/flows/archiving |
| 6 | Design gallery | Awwwards — Best Real Estate websites collection | https://www.awwwards.com/websites/real-estate/?page=3 |
| 7 | Editorial | toimi.pro — Top 10 Best Real Estate Website Designs 2026 | https://toimi.pro/blog/best-real-estate-website-designs/ |
| 8 | Editorial | videinfra — Best Real Estate Websites: 7 Award-Winning Examples | https://videinfra.com/blog/best-real-estate-websites-examples |
| 9 | Blog / examples | Bellow (BullCRM) — WhatsApp Business Chatbot: 9 Examples by Use Case | https://bullcrm.io/bellow/resources/blog/whatsapp-chatbot-examples |
| 10 | Community | Dribbble — messaging / chat UI search | http://dribbble.com/search/mess |
| 11 | Community | Instagram — UPENDO Real Estate WhatsApp automation (Zambia, local currency) | https://www.instagram.com/reel/Db1IzGlRueA/ |

## Winners (5)

### W1 — ChatSyncs real estate bot flow
**Take:** the flow skeleton. Greet → 3 reply buttons (View properties / Location / Contact sales) → pick type → media → map CTA. Our chat copies this shape: greet → need → qualify → listing card → viewing.
**Avoid:** the "banner image first" welcome — our welcome is text + quick replies, faster on slow connections.

### W2 — Landbot real estate template
**Take:** lead qualification as the product: collect type, city, characteristics, name, contact; send captured data onward. Appointment scheduling inside the chat. "Reply buttons for quick responses" as the core interaction.
**Avoid:** the generic no-code-builder look (purple gradients, stock dashboard chrome).

### W3 — Whimsical / Mobbin WhatsApp wireframes
**Take:** the thread chrome done right — sent/received bubbles in real proportions, date separator, typing indicator, read receipts (grey → blue ticks), input bar with attachment affordance, encryption notice. This is the visual authority for our chat simulation.
**Avoid:** copying WhatsApp's exact green header — our chat header is PrimeHomes burgundy with the PrimeHomes wordmark; green appears only in ticks/online dot.

### W4 — Bellow real estate site-visit booking example
**Take:** the exact 4-step dialogue: which home → when (This weekend / Next week / Just exploring) → send location pin + brochure? → handover. And the handover rule: buyer who wants a visit soon goes to a human; "just exploring" goes to a slower journey.
**Avoid:** nothing — this is the closest flow to ours; adapt the wording to the sample listings.

### W5 — UPENDO Real Estate WhatsApp automation (Instagram reel)
**Take:** the African-market proof. Qualification in local currency (K2,000–K4,000, K10,000–K20,000, K20,000+), city/locality (Ndola, Kitwe, Lusaka), property type (Apartment/Flat, Villa/House, Plot), bedrooms, possession timeline, purpose (self use / investment) — then "Top Matching Properties" results. Our qualification mirrors this: budget in GH₵ → location → type → bedrooms → matching sample listings.
**Avoid:** presenting matched results as a generic list — ours are the 5 fictional sample listings with GH₵ prices.

## Rejected / not winners

- **Awwwards real estate collection (R6):** beautiful, but luxury-brokerage brand theatre (Sotheby's, Compass, 111 West 57th). Wrong register for a Kumasi agency demo — take only "photo-first hero, one dominant headline" and leave the rest.
- **toimi.pro / videinfra (R7, R8):** useful for the page around the chat (Zillow's "search as product" idea → our "chat as product" hero), but portal-scale patterns, not a chat demo.
- **Dribbble (R10):** concepts, not tested UX — visual direction only, never a flow source.
- **Mobbin archive flow (R5):** noted for the chat/messaging pattern library; the Whimsical wireframes (R4) carry the actual thread design.

## Patterns recorded (in words)

- **Hero style:** chat-as-product. The phone with the live chat IS the hero visual; headline states the outcome ("answered in seconds"), not a mood.
- **Section order:** hero (chat visible) → chat simulation (full) → how it works (3 steps) → owner inbox preview → real listings → footer.
- **Chat structure:** navy header with logo + "online" + response-time note; cream chat background; visitor bubbles right (teal-tinted white), assistant bubbles left (white); quick-reply chips above the input; typing indicator (3 dots) before each assistant reply; grey → blue double ticks.
- **Card style:** listing cards inside the chat — navy title, gold price, one-line facts, "View details" + "Book a viewing" actions. Rounded 12px, thin border, no heavy shadow.
- **Type pairing:** Fraunces serif display for headlines (premium property feel), Inter for chat and body. Sentence case everywhere.
- **Colour use:** navy dominates, gold only for prices/badges/checks, teal only for links and chat accents. WhatsApp green confined to ticks and the online dot.
- **Flow structure:** greet → need (3 chips) → budget (GH₵ chips + free text) → location → type/bedrooms → matching listings → viewing day/time → handover summary card → owner inbox.

## Chosen direction (2 lines)

Navy-led, photo-first hero with the live WhatsApp-style chat as the centrepiece; warm off-white page, serif headlines, and the qualification flow copied from the African-market WhatsApp automation pattern (budget in GH₵ → Kumasi location → type → matching sample listings → viewing → handover).
