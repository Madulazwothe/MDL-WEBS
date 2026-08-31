"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { logout } from "@/app/(auth)/actions";
import { cn, initials } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const LINKS = [
  { href: "/customer", label: "Home" },
  { href: "/customer/quotes", label: "Quotes" },
  { href: "/customer/bookings", label: "Bookings" },
  { href: "/customer/invoices", label: "Invoices" },
];

export function CustomerNav({ profile }: { profile: Profile }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-steel-light bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/customer">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-brand-blue-light text-brand-blue" : "text-steel hover:text-ink"
                )}
              >
                {link.label}
              </Link>
            );
          })}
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
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-steel-light px-4 py-2 sm:hidden">
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium",
                active ? "bg-brand-blue-light text-brand-blue" : "text-steel"
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
