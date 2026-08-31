import Link from "next/link";
import { redirect } from "next/navigation";
import { getAllQuoteRequests, getCurrentProfile } from "@/lib/data";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/service-icon";
import { QUOTE_STATUS_LABEL, STATUS_TONE, cn, formatCurrency, formatDate } from "@/lib/utils";
import type { QuoteStatus } from "@/lib/types";

const FILTERS: { key: QuoteStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "reviewed", label: "Reviewed" },
  { key: "quoted", label: "Quoted" },
  { key: "converted", label: "Converted" },
  { key: "declined", label: "Declined" },
];

export default async function AdminQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const { status } = await searchParams;
  const quotes = await getAllQuoteRequests();
  const filtered = status && status !== "all" ? quotes.filter((q) => q.status === status) : quotes;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Quote requests</h1>
        <p className="text-sm text-steel">{quotes.length} total</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/quotes" : `/admin/quotes?status=${f.key}`}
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
          <CardBody className="py-10 text-center text-sm text-steel">No quotes here.</CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <Link key={q.id} href={`/admin/quotes/${q.id}`}>
              <Card className="transition-colors hover:border-brand-blue">
                <CardBody className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                      <ServiceIcon icon={q.service?.icon ?? "wrench"} className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-steel">{q.reference}</p>
                      <p className="text-sm font-semibold text-ink">{q.customer?.full_name ?? "Customer"}</p>
                      <p className="text-xs text-steel">{q.service?.name ?? "General"}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {q.quoted_amount != null && (
                      <p className="font-display text-sm font-semibold text-ink">
                        {formatCurrency(q.quoted_amount)}
                      </p>
                    )}
                    <Badge tone={STATUS_TONE[q.status]}>{QUOTE_STATUS_LABEL[q.status]}</Badge>
                    <p className="mt-1 text-xs text-steel">{formatDate(q.created_at)}</p>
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
