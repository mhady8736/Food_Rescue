"use client";

// Calls the logout API, then refreshes the page so the navbar shows "Log in" again.
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
    setPending(false);
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className="whitespace-nowrap rounded-lg border border-forest/30 px-3 py-2 text-sm font-medium text-forest sm:px-4 hover:bg-surface disabled:opacity-60"
    >
      {pending ? "Logging out…" : "Log out"}
    </button>
  );
}
