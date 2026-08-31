import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile, getMyQuoteRequests } from "@/lib/data";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PipeStepper } from "@/components/ui/stepper";
import { ServiceIcon } from "@/components/service-icon";
import { QUOTE_STAGES, formatCurrency, formatDate } from "@/lib/utils";
import type { QuoteStatus } from "@/lib/types";

export default async function QuotesPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const quotes = await getMyQuoteRequests(profile.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Your quotes</h1>
          <p className="text-sm text-steel">Track every request from submission to acceptance.</p>
        </div>
        <Link href="/customer/quotes/new">
          <Button>Request a quote</Button>
        </Link>
      </div>

      {quotes.length === 0 ? (
        <Card>
          <CardBody className="py-10 text-center text-sm text-steel">No quote requests yet.</CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {quotes.map((q) => {
            const closed = q.status === "declined";
            const stepperKey: QuoteStatus = q.status === "converted" ? "accepted" : q.status;
            return (
              <Card key={q.id}>
                <CardBody>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                        <ServiceIcon icon={q.service?.icon ?? "wrench"} className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-mono text-xs text-steel">{q.reference}</p>
                        <p className="text-sm font-semibold text-ink">{q.service?.name ?? "Quote request"}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {q.status === "quoted" && q.quoted_amount != null && (
                        <p className="font-display text-lg font-semibold text-ink">
                          {formatCurrency(q.quoted_amount)}
                        </p>
                      )}
                      <p className="text-xs text-steel">{formatDate(q.created_at)}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-steel">{q.description}</p>

                  <div className="mt-5">
                    {closed ? (
                      <Badge tone="danger">Declined</Badge>
                    ) : (
                      <PipeStepper stages={QUOTE_STAGES} currentKey={stepperKey} />
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
