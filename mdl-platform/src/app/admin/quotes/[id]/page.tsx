import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Phone } from "lucide-react";
import { acceptQuote, declineQuote, markQuoteReviewed, submitQuotePrice } from "@/app/admin/actions";
import { getCurrentProfile, getQuoteById } from "@/lib/data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { ServiceIcon } from "@/components/service-icon";
import { QUOTE_STATUS_LABEL, STATUS_TONE, formatDate } from "@/lib/utils";

export default async function AdminQuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const quote = await getQuoteById(id);
  if (!quote) notFound();

  const isOpen = !["declined", "converted"].includes(quote.status);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/admin/quotes" className="text-sm font-medium text-brand-blue hover:underline">
        ← All quotes
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
            <ServiceIcon icon={quote.service?.icon ?? "wrench"} className="h-6 w-6" />
          </span>
          <div>
            <p className="font-mono text-xs text-steel">{quote.reference}</p>
            <h1 className="font-display text-xl font-semibold text-ink">{quote.service?.name ?? "Quote request"}</h1>
          </div>
        </div>
        <Badge tone={STATUS_TONE[quote.status]}>{QUOTE_STATUS_LABEL[quote.status]}</Badge>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-semibold text-ink">Customer</h2>
        </CardHeader>
        <CardBody className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-steel">Name</span>
            <span className="text-ink">{quote.customer?.full_name ?? "—"}</span>
          </div>
          {quote.customer?.phone && (
            <div className="flex justify-between">
              <span className="text-steel">Phone</span>
              <a href={`tel:${quote.customer.phone}`} className="flex items-center gap-1 text-brand-blue hover:underline">
                <Phone className="h-3.5 w-3.5" />
                {quote.customer.phone}
              </a>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="shrink-0 text-steel">Address</span>
            <span className="text-right text-ink">{quote.address}</span>
          </div>
          {quote.preferred_date && (
            <div className="flex justify-between">
              <span className="text-steel">Preferred date</span>
              <span className="text-ink">{formatDate(quote.preferred_date)}</span>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-semibold text-ink">What they need</h2>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-ink">{quote.description}</p>
        </CardBody>
      </Card>

      {isOpen && (
        <Card>
          <CardHeader>
            <h2 className="font-display text-sm font-semibold text-ink">Set price &amp; respond</h2>
          </CardHeader>
          <CardBody className="space-y-5">
            <form action={submitQuotePrice} className="space-y-3">
              <input type="hidden" name="quote_id" value={quote.id} />
              <div>
                <Label htmlFor="quoted_amount">Quoted amount (ZAR)</Label>
                <Input
                  id="quoted_amount"
                  name="quoted_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={quote.quoted_amount ?? ""}
                  required
                />
              </div>
              <div>
                <Label htmlFor="admin_notes">Internal notes (optional)</Label>
                <Textarea id="admin_notes" name="admin_notes" defaultValue={quote.admin_notes ?? ""} />
              </div>
              <Button type="submit">Send quote</Button>
            </form>

            <div className="flex flex-wrap gap-3 border-t border-steel-light pt-4">
              <form action={acceptQuote}>
                <input type="hidden" name="quote_id" value={quote.id} />
                <Button type="submit" variant="secondary">
                  Accept &amp; create job
                </Button>
              </form>
              <form action={declineQuote}>
                <input type="hidden" name="quote_id" value={quote.id} />
                <Button type="submit" variant="danger">
                  Decline
                </Button>
              </form>
              {quote.status === "pending" && (
                <form action={markQuoteReviewed}>
                  <input type="hidden" name="quote_id" value={quote.id} />
                  <Button type="submit" variant="ghost">
                    Mark reviewed
                  </Button>
                </form>
              )}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
