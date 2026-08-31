import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile, getMyBookings, getMyQuoteRequests, getServices } from "@/lib/data";
import { FixtureAssembly } from "@/components/fixture-assembly";
import { ServicesShowcase } from "@/components/services-showcase";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import {
  BOOKING_STATUS_LABEL,
  QUOTE_STATUS_LABEL,
  STATUS_TONE,
  cn,
  formatDate,
} from "@/lib/utils";

function StatCard({
  label,
  value,
  href,
  warn,
}: {
  label: string;
  value: number;
  href: string;
  warn?: boolean;
}) {
  return (
    <Link
      href={href}
      className="block rounded-xl border border-steel-light bg-white p-5 transition-colors hover:border-brand-blue"
    >
      <p className="text-sm text-steel">{label}</p>
      <p className={cn("mt-1 font-display text-3xl font-semibold", warn && value > 0 ? "text-copper" : "text-ink")}>
        {value}
      </p>
    </Link>
  );
}

export default async function CustomerHomePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "customer") redirect("/dashboard");

  const [services, quotes, bookings] = await Promise.all([
    getServices(),
    getMyQuoteRequests(profile.id),
    getMyBookings(profile.id),
  ]);

  const openQuotes = quotes.filter((q) => ["pending", "reviewed", "quoted"].includes(q.status)).length;
  const upcomingBookings = bookings.filter((b) => b.status === "scheduled" || b.status === "in_progress").length;
  const firstName = profile.full_name.split(" ")[0] || "there";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Welcome back, {firstName}</h1>
          <p className="text-sm text-steel">Here&apos;s what&apos;s happening with your MDL jobs.</p>
        </div>
        <LinkButton href="/customer/quotes/new">Request a quote</LinkButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Open quotes" value={openQuotes} href="/customer/quotes" />
        <StatCard label="Upcoming jobs" value={upcomingBookings} href="/customer/bookings" />
      </div>

      <FixtureAssembly />

      <div>
        <h3 className="mb-4 font-display text-lg font-semibold text-ink">Recent activity</h3>
        {bookings.length === 0 && quotes.length === 0 ? (
          <Card>
            <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm text-steel">No activity yet — request your first quote to get started.</p>
              <LinkButton href="/customer/quotes/new" size="sm">
                Request a quote
              </LinkButton>
            </CardBody>
          </Card>
        ) : (
          <div className="space-y-3">
            {bookings.length > 0
              ? bookings.slice(0, 3).map((b) => (
                  <Card key={b.id}>
                    <CardBody className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-steel">{b.reference}</span>
                          <Badge tone={STATUS_TONE[b.status]}>{BOOKING_STATUS_LABEL[b.status]}</Badge>
                        </div>
                        <p className="mt-1 truncate text-sm font-medium text-ink">{b.service?.name ?? "Job"}</p>
                        {b.scheduled_date && (
                          <p className="text-xs text-steel">Scheduled {formatDate(b.scheduled_date)}</p>
                        )}
                      </div>
                      <Link
                        href="/customer/bookings"
                        className="shrink-0 text-sm font-medium text-brand-blue hover:underline"
                      >
                        View →
                      </Link>
                    </CardBody>
                  </Card>
                ))
              : quotes.slice(0, 3).map((q) => (
                  <Card key={q.id}>
                    <CardBody className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-steel">{q.reference}</span>
                          <Badge tone={STATUS_TONE[q.status]}>{QUOTE_STATUS_LABEL[q.status]}</Badge>
                        </div>
                        <p className="mt-1 truncate text-sm font-medium text-ink">
                          {q.service?.name ?? "Quote request"}
                        </p>
                      </div>
                      <Link
                        href="/customer/quotes"
                        className="shrink-0 text-sm font-medium text-brand-blue hover:underline"
                      >
                        View →
                      </Link>
                    </CardBody>
                  </Card>
                ))}
          </div>
        )}
      </div>

      <ServicesShowcase
        services={services}
        hrefFor={(s) => `/customer/quotes/new?service=${s.slug}`}
        ctaHref="/customer/quotes/new"
      />
    </div>
  );
}
