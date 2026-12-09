"use client";

import { useRouter } from "next/navigation";
import { ADMIN_AUTH_KEY } from "../lib/auth";

// One-click owner sign-in from the homepage login card: sets the auth
// flag for this browser session and opens /admin, which auto-enters
// when the flag is present. The normal email + password sign-in on
// /admin still works on its own.
export default function DemoLoginButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        try {
          window.sessionStorage.setItem(ADMIN_AUTH_KEY, "1");
        } catch {
          // storage unavailable — /admin still offers the email + password sign-in
        }
        router.push("/admin");
      }}
      className="w-full rounded-full bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-deep"
    >
      Sign in as James (owner) →
    </button>
  );
}
