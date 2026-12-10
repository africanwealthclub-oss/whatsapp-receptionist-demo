import type { Metadata } from "next";

// The customer portal's own title (iteration 9): short — just the
// client brand's name. No long title, no "Receptionist". The shared
// shell title stays on the marketing homepage only.
export const metadata: Metadata = {
  title: "Crown Roofing Co.",
  description:
    "Check your Crown Roofing Co enquiry — inspection time, status, and what happens next.",
};

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
