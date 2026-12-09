# Niche Research — WhatsApp AI Receptionist for Real Estate Agencies (sample demo)

Date: 9 Dec 2026. This demo is a generic sample for a fictional agency, so this file records the reasoning behind the demo angle. Nothing here is invented as a statistic; every point is either visible friction in real-estate enquiry handling or a fact checked during the Dec 8 agent research.

## Evidence

### 1. Enquiries arrive on WhatsApp, and one person answers them
- In the Dec 2–8 outreach work, the pattern across Ghanaian/Kenyan small property businesses was consistent: the website (where one exists) funnels every enquiry into one person's WhatsApp. When that person is busy, on site, or asleep, the enquiry waits. No figures are claimed — this is the visible friction (no instant reply, no qualification, no booking path), not a surveyed statistic.

### 2. WhatsApp beats email for these buyers
- In the same outreach pipeline, the only interested replies came on WhatsApp, while 1,872 emails produced zero interested replies. The customer is already on WhatsApp; the receptionist meets them there instead of asking them to use a form.

### 3. WhatsApp Cloud API costs (checked 8 Dec 2026)
- Direct from Meta: no monthly fee; first 1,000 service messages/month free; a business answering ~500 enquiries/month pays Meta $0. Re-verify against Meta's rate card before quoting to any client.

### 4. The agent ranking that produced this demo (8 Dec 2026)
- The user asked for AI agents to build and sell now. The WhatsApp AI receptionist ranked first: receptionist (answer enquiries, qualify, price/location, book a viewing, hand over) — suggested buyers real estate, salons, clinics, hotels, logistics; suggested pricing setup + GHS 1,500–3,000/mo or ₦80,000–150,000/mo. Deployment: Next.js on Vercel at /api/whatsapp/webhook; demo via Meta test number or Twilio sandbox; client via its own WhatsApp Business Platform number or 360dialog/WATI.

## Top 5 repeating problems (evidenced, not invented)

1. **No instant answer.** Enquiries wait for the owner to type back. After hours, the buyer has moved on to the next agent.
2. **No qualification.** The owner spends the first 5–10 messages asking budget, location, and property type — the same questions every time.
3. **Price/location answers live in the owner's head.** Listings on the site lack prices, photos, or clear locations, so every question becomes a conversation.
4. **No viewing booking path.** Nothing on the site or in the chat offers a day/time; viewings are arranged by back-and-forth.
5. **No handover record.** When the owner does reply, there is no summary — no budget, no property, no viewing time captured anywhere.

## Demo scope from these problems (fix all 5 in the simulation)

1. Instant reply (typing indicator, ~1s) — problem 1
2. Qualification flow (need → budget → location → type) — problem 2
3. Sample listing answers in-chat (5 fictional listings, GH₵ prices) — problem 3
4. Viewing booking (day + time, confirmation card) — problem 4
5. Handover summary card + owner inbox — problem 5

## Honest notes

- This demo uses a fictional agency and fictional listings, so nothing in it claims a real business's results.
- The Dec 9 NESTGHANA v2 audit showed dashboards full of dead buttons — the lesson applied here: every button in this demo must work (chips send, booking confirms, inbox updates), or it is not shipped.
