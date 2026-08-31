import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile, getMyAssignedBookings, type BookingWithDetails } from "@/lib/data";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/service-icon";
import { BOOKING_STATUS_LABEL, STATUS_TONE, formatDate } from "@/lib/utils";

function JobRow({ booking }: { booking: BookingWithDetails }) {
  return (
    <Link href={`/staff/jobs/${booking.id}`}>
      <Card className="transition-colors hover:border-brand-blue">
        <CardBody className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
              <ServiceIcon icon={booking.service?.icon ?? "wrench"} className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono text-xs text-steel">{booking.reference}</p>
              <p className="text-sm font-semibold text-ink">{booking.customer?.full_name ?? "Customer"}</p>
              <p className="text-xs text-steel">{booking.address}</p>
            </div>
          </div>
          <div className="text-right">
            <Badge tone={STATUS_TONE[booking.status]}>{BOOKING_STATUS_LABEL[booking.status]}</Badge>
            {booking.scheduled_date && <p className="mt-1 text-xs text-steel">{formatDate(booking.scheduled_date)}</p>}
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}

export default async function StaffHomePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "staff") redirect("/dashboard");

  const bookings = await getMyAssignedBookings(profile.id);
  const active = bookings.filter((b) => b.status === "scheduled" || b.status === "in_progress");
  const done = bookings.filter((b) => b.status === "completed" || b.status === "cancelled");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">My jobs</h1>
        <p className="text-sm text-steel">
          {active.length} active · {done.length} completed
        </p>
      </div>

      {active.length === 0 ? (
        <Card>
          <CardBody className="py-10 text-center text-sm text-steel">No jobs assigned right now.</CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {active.map((b) => (
            <JobRow key={b.id} booking={b} />
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div>
          <h2 className="mb-3 font-display text-sm font-semibold text-steel">Completed</h2>
          <div className="space-y-3">
            {done.slice(0, 10).map((b) => (
              <JobRow key={b.id} booking={b} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
