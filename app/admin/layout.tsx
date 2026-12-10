import type { Metadata } from "next";

// The dashboard's own title (iteration 9): short — just the client
// brand's name. No long title, no "Receptionist". The shared shell title
// stays on the marketing homepage only.
export const metadata: Metadata = {
  title: "Crown Roofing Co.",
  description:
    "The owner inbox for Crown Roofing Co — enquiries, bookings, reply audit, waiting list, quotes and follow-ups.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
