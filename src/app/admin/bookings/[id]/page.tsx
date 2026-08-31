import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Phone } from "lucide-react";
import { adminAddJobUpdate, adminUpdateBookingStatus, assignStaff, createInvoice } from "@/app/admin/actions";
import { getAllStaff, getBookingById, getCurrentProfile, getInvoiceForBooking, getJobUpdates } from "@/lib/data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { PipeStepper } from "@/components/ui/stepper";
import { ServiceIcon } from "@/components/service-icon";
import {
  BOOKING_STAGES,
  BOOKING_STATUS_LABEL,
  INVOICE_STATUS_LABEL,
  STATUS_TONE,
  formatCurrency,
  formatDate,
  formatDateTime,
  invoiceDisplayStatus,
} from "@/lib/utils";

const STATUS_OPTIONS = ["scheduled", "in_progress", "completed", "cancelled"] as const;

export default async function AdminBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const booking = await getBookingById(id);
  if (!booking) notFound();

  const [updates, invoice, staff] = await Promise.all([getJobUpdates(id), getInvoiceForBooking(id), getAllStaff()]);
  const invStatus = invoice ? invoiceDisplayStatus(invoice.status, invoice.due_date) : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/admin/bookings" className="text-sm font-medium text-brand-blue hover:underline">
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
        <Badge tone={STATUS_TONE[booking.status]}>{BOOKING_STATUS_LABEL[booking.status]}</Badge>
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
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-semibold text-ink">Assign &amp; manage</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <form action={assignStaff} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="booking_id" value={booking.id} />
            <div className="min-w-[10rem] flex-1">
              <Label htmlFor="staff_id">Assigned staff</Label>
              <Select id="staff_id" name="staff_id" defaultValue={booking.assigned_staff_id ?? ""}>
                <option value="">Unassigned</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" variant="secondary">
              Save
            </Button>
          </form>

          <div className="flex flex-wrap gap-2 border-t border-steel-light pt-4">
            {STATUS_OPTIONS.map((s) => (
              <form key={s} action={adminUpdateBookingStatus}>
                <input type="hidden" name="booking_id" value={booking.id} />
                <input type="hidden" name="status" value={s} />
                <Button
                  type="submit"
                  size="sm"
                  variant={booking.status === s ? "primary" : "secondary"}
                  disabled={booking.status === s}
                >
                  {BOOKING_STATUS_LABEL[s]}
                </Button>
              </form>
            ))}
          </div>
        </CardBody>
      </Card>

      {invoice ? (
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Invoice {invoice.reference}</h2>
            <Badge tone={STATUS_TONE[invStatus!]}>{INVOICE_STATUS_LABEL[invStatus!]}</Badge>
          </CardHeader>
          <CardBody className="flex items-center justify-between">
            <span className="text-sm text-steel">
              {invoice.due_date ? `Due ${formatDate(invoice.due_date)}` : "No due date"}
            </span>
            <span className="font-display text-xl font-semibold text-ink">{formatCurrency(invoice.amount)}</span>
          </CardBody>
        </Card>
      ) : booking.status === "completed" ? (
        <Card>
          <CardHeader>
            <h2 className="font-display text-sm font-semibold text-ink">Create invoice</h2>
          </CardHeader>
          <CardBody>
            <form action={createInvoice} className="space-y-3">
              <input type="hidden" name="booking_id" value={booking.id} />
              <input type="hidden" name="customer_id" value={booking.customer_id} />
              <div className="flex gap-3">
                <div className="flex-1">
                  <Label htmlFor="amount">Amount (ZAR)</Label>
                  <Input id="amount" name="amount" type="number" step="0.01" min="0" required />
                </div>
                <div className="flex-1">
                  <Label htmlFor="due_date">Due date</Label>
                  <Input id="due_date" name="due_date" type="date" />
                </div>
              </div>
              <Button type="submit">Create &amp; send invoice</Button>
            </form>
          </CardBody>
        </Card>
      ) : null}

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
          <form action={adminAddJobUpdate} className="space-y-2 pt-2">
            <input type="hidden" name="booking_id" value={booking.id} />
            <Textarea name="note" placeholder="Add an internal note..." required />
            <Button type="submit" size="sm" variant="secondary">
              Add note
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
