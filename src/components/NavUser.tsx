// Right side of the navbar: login links, or the user's name + Log out.
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function NavUser() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-1 sm:gap-3">
        <Link
          href="/login"
          className="rounded-lg px-2 py-2 text-sm font-medium text-forest hover:bg-surface sm:px-4"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="whitespace-nowrap rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-primary hover:brightness-95 sm:px-4"
        >
          Join now
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {user.role === "donor" && (
        <Link
          href="/donations/new"
          className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-primary hover:brightness-95 sm:px-4"
        >
          <span aria-hidden>+ </span>
          <span className="hidden sm:inline">Add donation</span>
          <span className="sm:hidden">Add</span>
        </Link>
      )}
      <span className="hidden text-sm md:inline">
        <span className="text-muted">Hi, </span>
        <span className="font-medium">{user.name}</span>
      </span>
      <LogoutButton />
    </div>
  );
}
