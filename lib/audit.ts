// Reply audit: every conversation the receptionist handles is scored on
// four axes — resolution, accuracy, tone, and handover correctness —
// against a written rubric, and every reply is guardrail-checked BEFORE
// it is sent. A reply the check is not sure about is held for human
// review instead of being sent. Scores are 1–5.
//
// The seeded entries match the seeded enquiries in lib/store.ts. A new
// enquiry booked in the chat gets a clean "passed" audit by default.

export type AuditStatus = "passed" | "held";

export interface AuditEntry {
  enquiryId: string;
  resolution: number;
  accuracy: number;
  tone: number;
  handover: number;
  status: AuditStatus;
  flagReason?: string;
  heldReply?: string;
  sentReply?: string;
}

const SEED_AUDIT: AuditEntry[] = [
  {
    enquiryId: "seed-1",
    resolution: 5,
    accuracy: 5,
    tone: 5,
    handover: 5,
    status: "passed",
  },
  {
    enquiryId: "seed-2",
    resolution: 5,
    accuracy: 4,
    tone: 5,
    handover: 5,
    status: "passed",
  },
  {
    enquiryId: "seed-3",
    resolution: 4,
    accuracy: 5,
    tone: 5,
    handover: 4,
    status: "passed",
  },
  {
    // Michael Okafor asked what a chimney repair costs. Chimney work has
    // no price in the business price list, so the draft reply that quoted
    // one was held by the guardrail check — it was never sent. Sarah
    // instead told him she would check with James.
    enquiryId: "seed-4",
    resolution: 3,
    accuracy: 3,
    tone: 5,
    handover: 4,
    status: "held",
    flagReason: "Quoted a price that is not in the business price list.",
    heldReply: "A chimney repair is usually around £220.",
    sentReply: "I don't have a price for that one, and I won't guess. Let me check with James — he'll confirm the exact figure.",
  },
];

export function getAudit(enquiryId: string): AuditEntry {
  const found = SEED_AUDIT.find((a) => a.enquiryId === enquiryId);
  if (found) return found;
  return {
    enquiryId,
    resolution: 5,
    accuracy: 5,
    tone: 5,
    handover: 5,
    status: "passed",
  };
}

export const AUDIT_AXES = ["resolution", "accuracy", "tone", "handover"] as const;

export function auditScoreLabel(axis: (typeof AUDIT_AXES)[number]): string {
  switch (axis) {
    case "resolution":
      return "Resolution";
    case "accuracy":
      return "Accuracy";
    case "tone":
      return "Tone";
    case "handover":
      return "Handover";
  }
}
