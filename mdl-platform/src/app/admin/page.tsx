import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminCounts, getAllBookings, getAllQuoteRequests, getCurrentProfile } from "@/lib/data";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/service-icon";
import { BOOKING_STATUS_LABEL, QUOTE_STATUS_LABEL, STATUS_TONE, cn, formatDate } from "@/lib/utils";

function StatCard({ label, value, href, warn }: { label: string; value: number; href: string; warn?: boolean }) {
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

export default async function AdminOverviewPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const [counts, quotes, bookings] = await Promise.all([getAdminCounts(), getAllQuoteRequests(), getAllBookings()]);
  const newQuotes = quotes.filter((q) => q.status === "pending").slice(0, 5);
  const activeJobs = bookings.filter((b) => b.status === "scheduled" || b.status === "in_progress").slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Overview</h1>
        <p className="text-sm text-steel">MDL Plumbing and Projects — operations at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pending quotes"
          value={counts.pendingQuotes}
          href="/admin/quotes"
          warn={counts.pendingQuotes > 0}
        />
        <StatCard label="Active jobs" value={counts.activeBookings} href="/admin/bookings" />
        <StatCard
          label="Unpaid invoices"
          value={counts.unpaidInvoices}
          href="/admin/invoices"
          warn={counts.unpaidInvoices > 0}
        />
        <StatCard label="Customers" value={counts.totalCustomers} href="/admin/customers" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">New quote requests</h2>
            <Link href="/admin/quotes" className="text-sm font-medium text-brand-blue hover:underline">
              View all →
            </Link>
          </div>
          {newQuotes.length === 0 ? (
            <Card>
              <CardBody className="py-8 text-center text-sm text-steel">Nothing pending.</CardBody>
            </Card>
          ) : (
            <div className="space-y-3">
              {newQuotes.map((q) => (
                <Link key={q.id} href={`/admin/quotes/${q.id}`}>
                  <Card className="transition-colors hover:border-brand-blue">
                    <CardBody className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                          <ServiceIcon icon={q.service?.icon ?? "wrench"} className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{q.customer?.full_name ?? "Customer"}</p>
                          <p className="text-xs text-steel">
                            {q.service?.name ?? "General"} · {formatDate(q.created_at)}
                          </p>
                        </div>
                      </div>
                      <Badge tone={STATUS_TONE[q.status]}>{QUOTE_STATUS_LABEL[q.status]}</Badge>
                    </CardBody>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">Active jobs</h2>
            <Link href="/admin/bookings" className="text-sm font-medium text-brand-blue hover:underline">
              View all →
            </Link>
          </div>
          {activeJobs.length === 0 ? (
            <Card>
              <CardBody className="py-8 text-center text-sm text-steel">No active jobs.</CardBody>
            </Card>
          ) : (
            <div className="space-y-3">
              {activeJobs.map((b) => (
                <Link key={b.id} href={`/admin/bookings/${b.id}`}>
                  <Card className="transition-colors hover:border-brand-blue">
                    <CardBody className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                          <ServiceIcon icon={b.service?.icon ?? "wrench"} className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{b.customer?.full_name ?? "Customer"}</p>
                          <p className="text-xs text-steel">
                            {b.staff?.full_name ? `with ${b.staff.full_name}` : "Unassigned"}
                          </p>
                        </div>
                      </div>
                      <Badge tone={STATUS_TONE[b.status]}>{BOOKING_STATUS_LABEL[b.status]}</Badge>
                    </CardBody>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
