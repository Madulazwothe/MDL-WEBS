import { redirect } from "next/navigation";
import { getCurrentProfile, getMyInvoices } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { INVOICE_STATUS_LABEL, STATUS_TONE, formatCurrency, formatDate, invoiceDisplayStatus } from "@/lib/utils";

export default async function InvoicesPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const invoices = await getMyInvoices(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Your invoices</h1>
        <p className="text-sm text-steel">Everything billed for completed work.</p>
      </div>

      {invoices.length === 0 ? (
        <Card>
          <div className="py-10 text-center text-sm text-steel">No invoices yet.</div>
        </Card>
      ) : (
        <Card>
          <div className="divide-y divide-steel-light">
            {invoices.map((inv) => {
              const displayStatus = invoiceDisplayStatus(inv.status, inv.due_date);
              return (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-mono text-xs text-steel">{inv.reference}</p>
                    <p className="text-sm text-ink">{inv.booking?.reference ? `Job ${inv.booking.reference}` : "Invoice"}</p>
                    <p className="text-xs text-steel">
                      {inv.due_date ? `Due ${formatDate(inv.due_date)}` : formatDate(inv.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-semibold text-ink">{formatCurrency(inv.amount)}</p>
                    <Badge tone={STATUS_TONE[displayStatus]}>{INVOICE_STATUS_LABEL[displayStatus]}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
