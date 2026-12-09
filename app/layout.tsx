import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nosyra Receptionist — the live-chat receptionist for your website",
  description:
    "Nosyra Receptionist greets every website visitor in seconds, qualifies them, books the appointment, and hands over to you — like a real person. See it working for Crown Roofing Co.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
