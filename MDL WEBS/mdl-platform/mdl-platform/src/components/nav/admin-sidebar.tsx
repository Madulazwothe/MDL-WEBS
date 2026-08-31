"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  HardHat,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
  Users,
  Wrench,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { logout } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/quotes", label: "Quotes", icon: ClipboardList },
  { href: "/admin/bookings", label: "Bookings", icon: Wrench },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/staff", label: "Staff", icon: HardHat },
  { href: "/admin/invoices", label: "Invoices", icon: Receipt },
  { href: "/admin/services", label: "Services", icon: Settings },
] as const;

export function AdminSidebar({ profile, pendingQuotes }: { profile: Profile; pendingQuotes: number }) {
  const pathname = usePathname();

  return (
    <aside className="border-b border-steel-light bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center px-5 lg:h-auto lg:py-6">
        <Link href="/admin">
          <Logo />
        </Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:pb-0">
        {LINKS.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-brand-blue-light text-brand-blue" : "text-steel hover:bg-paper hover:text-ink"
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
              {link.href === "/admin/quotes" && pendingQuotes > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-copper px-1 text-[10px] font-semibold text-white">
                  {pendingQuotes}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="hidden border-t border-steel-light p-3 lg:block">
        <div className="mb-2 truncate px-2 text-xs text-steel">{profile.full_name}</div>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-steel transition-colors hover:text-danger"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </form>
      </div>
    </aside>
  );
}
