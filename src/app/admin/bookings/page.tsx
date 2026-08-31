import Link from "next/link";
import { redirect } from "next/navigation";
import { getAllBookings, getCurrentProfile } from "@/lib/data";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/service-icon";
import { BOOKING_STATUS_LABEL, STATUS_TONE, cn, formatDate } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

const FILTERS: { key: BookingStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "scheduled", label: "Scheduled" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const { status } = await searchParams;
  const bookings = await getAllBookings();
  const filtered = status && status !== "all" ? bookings.filter((b) => b.status === status) : bookings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Bookings</h1>
        <p className="text-sm text-steel">{bookings.length} total</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/bookings" : `/admin/bookings?status=${f.key}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              (status ?? "all") === f.key
                ? "border-brand-blue bg-brand-blue text-white"
                : "border-steel-light bg-white text-steel hover:border-brand-blue"
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardBody className="py-10 text-center text-sm text-steel">No bookings here.</CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <Link key={b.id} href={`/admin/bookings/${b.id}`}>
              <Card className="transition-colors hover:border-brand-blue">
                <CardBody className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                      <ServiceIcon icon={b.service?.icon ?? "wrench"} className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-steel">{b.reference}</p>
                      <p className="text-sm font-semibold text-ink">{b.customer?.full_name ?? "Customer"}</p>
                      <p className="text-xs text-steel">
                        {b.staff?.full_name ? `with ${b.staff.full_name}` : "Unassigned"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge tone={STATUS_TONE[b.status]}>{BOOKING_STATUS_LABEL[b.status]}</Badge>
                    {b.scheduled_date && <p className="mt-1 text-xs text-steel">{formatDate(b.scheduled_date)}</p>}
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
