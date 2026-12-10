import type { Metadata } from "next";

// The dashboard's own title (iteration 8): the client brand's name,
// never the product name — the shared shell title stays on the
// marketing homepage only.
export const metadata: Metadata = {
  title: "Crown Roofing Receptionist — Owner dashboard",
  description:
    "The owner inbox for Crown Roofing Co — enquiries, bookings, reply audit, waiting list, quotes and follow-ups.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
