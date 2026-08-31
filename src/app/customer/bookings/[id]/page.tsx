import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getBookingById, getCurrentProfile, getInvoiceForBooking, getJobUpdates } from "@/lib/data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PipeStepper } from "@/components/ui/stepper";
import { ServiceIcon } from "@/components/service-icon";
import {
  BOOKING_STAGES,
  INVOICE_STATUS_LABEL,
  STATUS_TONE,
  formatCurrency,
  formatDate,
  formatDateTime,
  invoiceDisplayStatus,
} from "@/lib/utils";

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const booking = await getBookingById(id);
  if (!booking || booking.customer_id !== profile.id) notFound();

  const [updates, invoice] = await Promise.all([getJobUpdates(id), getInvoiceForBooking(id)]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/customer/bookings" className="text-sm font-medium text-brand-blue hover:underline">
        ← All bookings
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
          <h2 className="font-display text-sm font-semibold text-ink">Details</h2>
        </CardHeader>
        <CardBody className="space-y-3 text-sm">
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
          {booking.staff?.full_name && (
            <div className="flex justify-between">
              <span className="text-steel">Assigned to</span>
              <span className="text-ink">{booking.staff.full_name}</span>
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

      {invoice && (
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Invoice {invoice.reference}</h2>
            <Badge tone={STATUS_TONE[invoiceDisplayStatus(invoice.status, invoice.due_date)]}>
              {INVOICE_STATUS_LABEL[invoiceDisplayStatus(invoice.status, invoice.due_date)]}
            </Badge>
          </CardHeader>
          <CardBody className="flex items-center justify-between">
            <span className="text-sm text-steel">
              {invoice.due_date ? `Due ${formatDate(invoice.due_date)}` : "No due date set"}
            </span>
            <span className="font-display text-xl font-semibold text-ink">{formatCurrency(invoice.amount)}</span>
          </CardBody>
        </Card>
      )}

      {updates.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="font-display text-sm font-semibold text-ink">Job timeline</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            {updates.map((u) => (
              <div key={u.id} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-copper" />
                <div>
                  <p className="text-ink">{u.note}</p>
                  <p className="text-xs text-steel">
                    {u.author?.full_name ?? "MDL team"} · {formatDateTime(u.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
