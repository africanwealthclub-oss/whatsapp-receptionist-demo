import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-base px-4">
      <div className="text-center">
        <p className="font-display text-6xl font-bold text-navy">404</p>
        <p className="mt-3 text-lg font-bold text-ink">This page could not be found.</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The link may have moved — head back to the home page to try the live chat.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-deep"
        >
          Back to Nosyra Receptionist
        </Link>
      </div>
    </main>
  );
}
