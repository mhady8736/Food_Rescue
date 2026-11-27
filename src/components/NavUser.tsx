// Right side of the navbar: login links, or the user's name + Log out.
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function NavUser() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/login"
          className="rounded-lg px-4 py-2 text-sm font-medium text-forest hover:bg-surface"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-primary hover:brightness-95"
        >
          Join now
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm">
        <span className="text-muted">Hi, </span>
        <span className="font-medium">{user.name}</span>
      </span>
      <LogoutButton />
    </div>
  );
}
