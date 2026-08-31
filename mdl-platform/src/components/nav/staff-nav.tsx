"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { logout } from "@/app/(auth)/actions";
import { cn, initials } from "@/lib/utils";
import type { Profile } from "@/lib/types";

export function StaffNav({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const active = pathname === "/staff" || pathname.startsWith("/staff/jobs");

  return (
    <header className="sticky top-0 z-20 border-b border-steel-light bg-white">
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
        <Link href="/staff">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="/staff"
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-brand-blue-light text-brand-blue" : "text-steel hover:text-ink"
            )}
          >
            My jobs
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-copper-pale font-mono text-xs font-semibold text-copper sm:flex">
            {initials(profile.full_name || "You")}
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-md px-2 py-2 text-sm text-steel transition-colors hover:text-danger"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
