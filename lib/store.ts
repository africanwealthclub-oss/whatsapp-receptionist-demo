export type EnquiryStatus = "new" | "contacted" | "viewing";

export interface Enquiry {
  id: string;
  createdAt: string;
  name: string;
  need: string;
  budgetLabel: string;
  location: string;
  property: string;
  day: string;
  time: string;
  status: EnquiryStatus;
}

const KEY = "primehomes-receptionist-enquiries";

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
  const all = loadEnquiries();
  all.unshift(e);
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

export function updateEnquiryStatus(id: string, status: EnquiryStatus): Enquiry[] {
  const all = loadEnquiries().map((e) => (e.id === id ? { ...e, status } : e));
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  }
  return all;
}

// Clearly-labelled sample rows, so the inbox demo works before anyone chats.
export function sampleEnquiries(): Enquiry[] {
  const now = Date.now();
  return [
    {
      id: "sample-1",
      createdAt: new Date(now - 1000 * 60 * 42).toISOString(),
      name: "Sample — Ama K.",
      need: "Buy a house",
      budgetLabel: "GH₵500,000 – 1,000,000",
      location: "Sunrise Gardens",
      property: "4 Bedroom House — Sunrise Gardens",
      day: "Saturday",
      time: "10:00 AM",
      status: "viewing",
    },
    {
      id: "sample-2",
      createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
      name: "Sample — Kwame O.",
      need: "Buy land",
      budgetLabel: "Under GH₵200,000",
      location: "Lakeview Estate",
      property: "Land — Lakeview Estate",
      day: "Sunday",
      time: "2:00 PM",
      status: "contacted",
    },
    {
      id: "sample-3",
      createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
      name: "Sample — Efua M.",
      need: "Buy a house",
      budgetLabel: "GH₵200,000 – 500,000",
      location: "Riverside Court",
      property: "Uncompleted 5 Bedroom — Riverside Court",
      day: "Tomorrow",
      time: "4:00 PM",
      status: "new",
    },
  ];
}

export function seedSampleEnquiries(): Enquiry[] {
  const samples = sampleEnquiries();
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY, JSON.stringify(samples));
  }
  return samples;
}
