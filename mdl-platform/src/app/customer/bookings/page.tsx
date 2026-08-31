import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile, getMyBookings } from "@/lib/data";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PipeStepper } from "@/components/ui/stepper";
import { ServiceIcon } from "@/components/service-icon";
import { BOOKING_STAGES, formatDate } from "@/lib/utils";

export default async function BookingsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const bookings = await getMyBookings(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Your bookings</h1>
        <p className="text-sm text-steel">Every job, from scheduled to complete.</p>
      </div>

      {bookings.length === 0 ? (
        <Card>
          <CardBody className="py-10 text-center text-sm text-steel">
            No bookings yet — accepted quotes turn into bookings here.
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Link key={b.id} href={`/customer/bookings/${b.id}`} className="block">
              <Card className="transition-colors hover:border-brand-blue">
                <CardBody>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                        <ServiceIcon icon={b.service?.icon ?? "wrench"} className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-mono text-xs text-steel">{b.reference}</p>
                        <p className="text-sm font-semibold text-ink">{b.service?.name ?? "Job"}</p>
                      </div>
                    </div>
                    <div className="text-right text-xs text-steel">
                      {b.scheduled_date && <p>Scheduled {formatDate(b.scheduled_date)}</p>}
                      {b.staff?.full_name && <p>with {b.staff.full_name}</p>}
                    </div>
                  </div>
                  <div className="mt-5">
                    {b.status === "cancelled" ? (
                      <Badge tone="danger">Cancelled</Badge>
                    ) : (
                      <PipeStepper stages={BOOKING_STAGES} currentKey={b.status} />
                    )}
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
