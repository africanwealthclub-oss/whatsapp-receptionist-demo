import type { Metadata } from "next";

// The customer portal's own title (iteration 8): the client brand's
// name, never the product name — the shared shell title stays on the
// marketing homepage only.
export const metadata: Metadata = {
  title: "Crown Roofing Receptionist — My enquiry",
  description:
    "Check your Crown Roofing Co enquiry — inspection time, status, and what happens next.",
};

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
