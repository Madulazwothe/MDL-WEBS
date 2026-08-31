import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Phone } from "lucide-react";
import { addJobUpdate, updateJobStatus } from "@/app/staff/actions";
import { getBookingById, getCurrentProfile, getJobUpdates } from "@/lib/data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { PipeStepper } from "@/components/ui/stepper";
import { ServiceIcon } from "@/components/service-icon";
import { BOOKING_STAGES, formatDate, formatDateTime } from "@/lib/utils";

export default async function StaffJobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const booking = await getBookingById(id);
  if (!booking || booking.assigned_staff_id !== profile.id) notFound();

  const updates = await getJobUpdates(id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/staff" className="text-sm font-medium text-brand-blue hover:underline">
        ← My jobs
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
            <ServiceIcon icon={booking.service?.icon ?? "wrench"} className="h-6 w-6" />
          </span>
          <div>
            <p className="font-mono text-xs text-steel">{booking.reference}</p>
            <h1 className="font-display text-xl font-semibold text-ink">{booking.service?.name ?? "Job"}</h1>
          </div>
        </div>
        {booking.status === "cancelled" && <Badge tone="danger">Cancelled</Badge>}
      </div>

      {booking.status !== "cancelled" && (
        <Card>
          <CardBody>
            <PipeStepper stages={BOOKING_STAGES} currentKey={booking.status} />
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-semibold text-ink">Customer &amp; site</h2>
        </CardHeader>
        <CardBody className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-steel">Customer</span>
            <span className="text-ink">{booking.customer?.full_name ?? "—"}</span>
          </div>
          {booking.customer?.phone && (
            <div className="flex justify-between">
              <span className="text-steel">Phone</span>
              <a
                href={`tel:${booking.customer.phone}`}
                className="flex items-center gap-1 text-brand-blue hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                {booking.customer.phone}
              </a>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="shrink-0 text-steel">Address</span>
            <span className="text-right text-ink">{booking.address}</span>
          </div>
          {booking.scheduled_date && (
            <div className="flex justify-between">
              <span className="text-steel">Scheduled</span>
              <span className="text-ink">{formatDate(booking.scheduled_date)}</span>
            </div>
          )}
          {booking.notes && (
            <div className="flex justify-between gap-4">
              <span className="shrink-0 text-steel">Notes</span>
              <span className="text-right text-ink">{booking.notes}</span>
            </div>
          )}
        </CardBody>
      </Card>

      {(booking.status === "scheduled" || booking.status === "in_progress") && (
        <Card>
          <CardBody className="flex flex-wrap gap-3">
            {booking.status === "scheduled" && (
              <form action={updateJobStatus}>
                <input type="hidden" name="booking_id" value={booking.id} />
                <input type="hidden" name="status" value="in_progress" />
                <Button type="submit">Start job</Button>
              </form>
            )}
            {booking.status === "in_progress" && (
              <form action={updateJobStatus}>
                <input type="hidden" name="booking_id" value={booking.id} />
                <input type="hidden" name="status" value="completed" />
                <Button type="submit">Mark complete</Button>
              </form>
            )}
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-semibold text-ink">Job timeline</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          {updates.length === 0 && <p className="text-sm text-steel">No notes yet.</p>}
          {updates.map((u) => (
            <div key={u.id} className="flex gap-3 text-sm">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-copper" />
              <div>
                <p className="text-ink">{u.note}</p>
                <p className="text-xs text-steel">
                  {u.author?.full_name ?? "Team"} · {formatDateTime(u.created_at)}
                </p>
              </div>
            </div>
          ))}
          <form action={addJobUpdate} className="space-y-2 pt-2">
            <input type="hidden" name="booking_id" value={booking.id} />
            <Textarea name="note" placeholder="Add a note about this job..." required />
            <Button type="submit" size="sm" variant="secondary">
              Add note
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
