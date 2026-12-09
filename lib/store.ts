export type EnquiryStatus = "new" | "contacted" | "inspection";

export interface Enquiry {
  id: string;
  createdAt: string;
  reference: string;
  name: string;
  phone: string;
  issue: string;
  urgency: string;
  roofType: string;
  area: string;
  service: string;
  day: string;
  time: string;
  status: EnquiryStatus;
}

const KEY = "nosyra-receptionist-enquiries:v1";

export function loadEnquiries(): Enquiry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Enquiry[]) : [];
  } catch {
    return [];
  }
}

export function saveEnquiry(e: Enquiry): void {
  if (typeof window === "undefined") return;
  try {
    const all = loadEnquiries();
    all.unshift(e);
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // storage unavailable — the chat still works, the inbox just stays empty
  }
}

export function updateEnquiryStatus(id: string, status: EnquiryStatus): Enquiry[] {
  const all = loadEnquiries().map((e) => (e.id === id ? { ...e, status } : e));
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      // ignore storage errors
    }
  }
  return all;
}

// Booking references are issued by the calendar write, never made up by
// the receptionist. Format: CR-<year>-<number>. The number continues from
// the seeded enquiries (CR-2026-0147 … CR-2026-0150).
export function nextBookingReference(): string {
  const year = new Date().getFullYear();
  const count = loadEnquiries().length;
  const n = 147 + count;
  return `CR-${year}-${String(n).padStart(4, "0")}`;
}

// Seeded enquiries so the owner inbox works before anyone chats.
export function seedEnquiries(): Enquiry[] {
  const now = Date.now();
  return [
    {
      id: "seed-1",
      createdAt: new Date(now - 1000 * 60 * 42).toISOString(),
      reference: "CR-2026-0147",
      name: "Hannah Whitfield",
      phone: "07700 900123",
      issue: "Leak repair",
      urgency: "Water coming in now",
      roofType: "Pitched — tiles",
      area: "Leeds",
      service: "Leak repair",
      day: "Tomorrow",
      time: "9:00 AM",
      status: "inspection",
    },
    {
      id: "seed-2",
      createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
      reference: "CR-2026-0148",
      name: "Tom Bradley",
      phone: "07700 900456",
      issue: "Quote",
      urgency: "Not given",
      roofType: "Slate",
      area: "Halifax",
      service: "Full re-roof",
      day: "Saturday",
      time: "11:00 AM",
      status: "contacted",
    },
    {
      id: "seed-3",
      createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
      reference: "CR-2026-0149",
      name: "Priya Sharma",
      phone: "07700 900789",
      issue: "Leak repair",
      urgency: "Damp patch",
      roofType: "Flat roof",
      area: "Bradford",
      service: "Flat roof replacement",
      day: "Today",
      time: "2:00 PM",
      status: "new",
    },
    {
      id: "seed-4",
      createdAt: new Date(now - 1000 * 60 * 60 * 30).toISOString(),
      reference: "CR-2026-0150",
      name: "Michael Okafor",
      phone: "07700 900321",
      issue: "Quote",
      urgency: "Not given",
      roofType: "Pitched — tiles",
      area: "York",
      service: "Chimney repair (price to confirm)",
      day: "To confirm",
      time: "To confirm",
      status: "new",
    },
  ];
}

export function seedAndStoreEnquiries(): Enquiry[] {
  const seeded = seedEnquiries();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(seeded));
    } catch {
      // ignore storage errors
    }
  }
  return seeded;
}

export function findEnquiryByNameAndPhone(name: string, phone: string): Enquiry | null {
  const digits = phone.replace(/\D/g, "");
  const all = loadEnquiries();
  const found =
    all.find(
      (e) =>
        e.name.trim().toLowerCase() === name.trim().toLowerCase() &&
        e.phone.replace(/\D/g, "") === digits,
    ) ?? null;
  return found;
}
