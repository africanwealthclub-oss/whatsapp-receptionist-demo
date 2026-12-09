// Message history for the customer view: a transcript of Sarah's
// conversation for one enquiry, rebuilt from the enquiry's own fields
// (issue, urgency, roof type, area, day, time, reference) and the
// business price list. Prices come only from lib/services.ts — a
// service with no price in the list (chimney work) gets Sarah's
// "I don't have a price" line, never an invented figure.

import { CONTACT, findService } from "./services";
import { getAudit } from "./audit";
import type { Enquiry } from "./store";

export interface TranscriptLine {
  from: "sarah" | "customer";
  text: string;
}

export function transcriptFor(e: Enquiry): TranscriptLine[] {
  const lines: TranscriptLine[] = [];
  lines.push({ from: "sarah", text: `Hi, this is Sarah at ${CONTACT.name}. How can I help?` });
  lines.push({
    from: "customer",
    text:
      e.issue === "Leak repair"
        ? "I've got a leak"
        : e.issue === "Quote"
          ? "I need a quote"
          : "Book an inspection",
  });

  if (e.issue === "Leak repair") {
    lines.push({
      from: "sarah",
      text: "Oh no — let's get that sorted. Is the water coming in right now, or is it a damp patch you've noticed?",
    });
    lines.push({ from: "customer", text: e.urgency });
    lines.push({
      from: "sarah",
      text:
        e.urgency === "Water coming in now"
          ? "Right, that's urgent. We'll get someone out today if we can."
          : "Got it — we'll want to take a look before it gets worse.",
    });
  } else if (e.issue === "Quote") {
    lines.push({ from: "sarah", text: "Happy to help with a quote." });
  } else {
    lines.push({ from: "sarah", text: "Lovely — let's book an inspection." });
  }

  lines.push({ from: "sarah", text: "What kind of roof is it?" });
  lines.push({ from: "customer", text: e.roofType });
  lines.push({ from: "sarah", text: "And whereabouts are you?" });
  lines.push({ from: "customer", text: e.area });

  const svc = findService(e.service);
  if (svc) {
    lines.push({
      from: "sarah",
      text: `${svc.title} is ${svc.priceLabel}. ${svc.text} The exact figure depends on the roof, so the inspection is the best next step — shall I book one in?`,
    });
    lines.push({ from: "customer", text: "Yes, please." });
  } else {
    // No price in the list for this work: Sarah says so and brings James in.
    lines.push({
      from: "sarah",
      text: "I don't have a price for that one, and I won't guess. Let me check with James — he'll confirm the exact figure.",
    });
  }

  if (e.day !== "To confirm" && e.time !== "To confirm") {
    lines.push({
      from: "sarah",
      text:
        `Thanks — here's what I'll book:\n` +
        `• ${e.service} — ${e.roofType}, ${e.area}\n` +
        `• Inspection: ${e.day} at ${e.time}\n` +
        `• ${e.name} · ${e.phone}\n\n` +
        `Shall I lock it in? Reply "Yes, book it" to confirm.`,
    });
    lines.push({ from: "customer", text: "Yes, book it" });
    lines.push({
      from: "sarah",
      text:
        `You're booked in, ${e.name.split(" ")[0]} — your reference is ${e.reference}.\n` +
        `• ${e.service} — ${e.roofType}, ${e.area}\n` +
        `• Inspection: ${e.day} at ${e.time}\n\n` +
        `Let me bring James in — he'll confirm the inspection time.`,
    });
  } else {
    lines.push({
      from: "sarah",
      text: "No problem — let me bring James in. He'll pick this up here and confirm the price and a time.",
    });
  }
  return lines;
}

// One-line summary for the owner inbox (Intercom-style triage line):
// derived only from the enquiry's own fields — service, urgency, area,
// day/time and status. Never invented detail.
const SUMMARY_STATUS: Record<Enquiry["status"], string> = {
  new: "New",
  contacted: "Contacted",
  inspection: "Inspection booked",
};

export function conversationSummary(e: Enquiry): string {
  const urgencyPart = e.urgency !== "Not given" ? `${e.urgency} — ` : "";
  const timePart =
    e.day === "To confirm" || e.time === "To confirm"
      ? "Price and time to confirm."
      : `Inspection ${e.day} at ${e.time}.`;
  return `${urgencyPart}${e.service} · ${e.roofType} in ${e.area}. ${timePart} Status: ${SUMMARY_STATUS[e.status]}.`;
}

// Suggested next action for the owner (Attio-style AI surface): derived
// only from the enquiry's own fields — its audit status, its booking
// state, and its status. Never invented detail.
export function suggestedNextAction(e: Enquiry): string {
  const audit = getAudit(e.id);
  if (audit.status === "held") {
    return "Review the held reply — it quoted a price that is not in the business price list. Nothing has been sent to the customer yet.";
  }
  if (e.day === "To confirm" || e.time === "To confirm") {
    return "Agree the price with the customer, then book an inspection time.";
  }
  if (e.status === "inspection") {
    return "Inspection booked. James confirms the time with the customer.";
  }
  if (e.status === "contacted" && e.issue === "Quote") {
    return `Send the quote summary and confirm ${e.day} at ${e.time}.`;
  }
  return "Call the customer to confirm the inspection time.";
}
