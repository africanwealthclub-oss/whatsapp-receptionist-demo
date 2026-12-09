// Dashboard figures for /admin, computed from the same enquiries the
// inbox shows — so the KPIs, the 7-day chart and the lists always agree.
//
// - Conversations answered = every enquiry Sarah handled (all of them).
// - Bookings made = enquiries with a confirmed inspection day and time
//   (Michael Okafor's chimney enquiry is "To confirm", so it is not one).
// - The 7-day chart buckets those same enquiries by the day they were
//   created, so its day totals sum exactly to the KPI totals.
// - First-reply times are the receptionist's recorded reply times for
//   the seeded enquiries (seconds); a new enquiry booked in the live
//   chat uses the 15-second default until it is measured.

import { getAudit } from "./audit";
import type { Enquiry } from "./store";

export const FIRST_REPLY_SECONDS: Record<string, number> = {
  "seed-1": 14,
  "seed-2": 21,
  "seed-3": 16,
  "seed-4": 23,
};
const DEFAULT_FIRST_REPLY_SECONDS = 15;

export interface WeeklyDay {
  key: string;
  label: string;
  conversations: number;
  bookings: number;
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function isBooked(e: Enquiry): boolean {
  return e.day !== "To confirm" && e.time !== "To confirm";
}

export function buildWeekly(enquiries: Enquiry[]): WeeklyDay[] {
  const days: WeeklyDay[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({
      key: dayKey(d),
      label: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
      conversations: 0,
      bookings: 0,
    });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));
  for (const e of enquiries) {
    const day = byKey.get(dayKey(new Date(e.createdAt)));
    if (!day) continue;
    day.conversations += 1;
    if (isBooked(e)) day.bookings += 1;
  }
  return days;
}

export function bookingsMade(enquiries: Enquiry[]): Enquiry[] {
  return enquiries.filter(isBooked);
}

export function averageFirstReplySeconds(enquiries: Enquiry[]): number {
  if (enquiries.length === 0) return 0;
  const total = enquiries.reduce(
    (sum, e) => sum + (FIRST_REPLY_SECONDS[e.id] ?? DEFAULT_FIRST_REPLY_SECONDS),
    0,
  );
  return Math.round(total / enquiries.length);
}

export function averageAuditScore(enquiries: Enquiry[]): number {
  if (enquiries.length === 0) return 0;
  const total = enquiries.reduce((sum, e) => {
    const a = getAudit(e.id);
    return sum + (a.resolution + a.accuracy + a.tone + a.handover) / 4;
  }, 0);
  return Math.round((total / enquiries.length) * 10) / 10;
}

export interface FollowUp {
  enquiry: Enquiry;
  action: string;
  due: string;
}

// Quiet quotes that need chasing. Tom Bradley asked for a full re-roof
// quote and has been contacted but not yet booked; Michael Okafor is
// waiting on a chimney price James has to confirm.
export function followUpQueue(enquiries: Enquiry[]): FollowUp[] {
  const out: FollowUp[] = [];
  for (const e of enquiries) {
    if (e.service.includes("price to confirm")) {
      out.push({
        enquiry: e,
        action:
          "Call with the chimney price once James confirms the exact figure, then agree an inspection time.",
        due: "Today, once James confirms the price",
      });
    } else if (e.issue === "Quote" && e.status === "contacted") {
      out.push({
        enquiry: e,
        action: `Send the full re-roof quote summary and confirm ${e.day} at ${e.time}.`,
        due: "Tomorrow morning",
      });
    }
  }
  return out;
}
