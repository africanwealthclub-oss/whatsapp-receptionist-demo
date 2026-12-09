import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PrimeHomes Realty — AI WhatsApp Receptionist (Demo)",
  description:
    "See how an AI receptionist answers WhatsApp enquiries for PrimeHomes Realty — a fictional sample estate agency. It qualifies buyers, answers price questions, and books viewings in seconds.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
