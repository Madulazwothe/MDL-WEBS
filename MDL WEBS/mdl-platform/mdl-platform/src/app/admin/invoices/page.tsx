import { redirect } from "next/navigation";
import { markInvoicePaid } from "@/app/admin/actions";
import { getAllInvoices, getCurrentProfile } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { INVOICE_STATUS_LABEL, STATUS_TONE, formatCurrency, formatDate, invoiceDisplayStatus } from "@/lib/utils";

export default async function AdminInvoicesPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const invoices = await getAllInvoices();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Invoices</h1>
        <p className="text-sm text-steel">{invoices.length} total</p>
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
                    <p className="text-sm font-semibold text-ink">{inv.customer?.full_name ?? "Customer"}</p>
                    <p className="text-xs text-steel">
                      {inv.booking?.reference ? `Job ${inv.booking.reference} · ` : ""}
                      {inv.due_date ? `Due ${formatDate(inv.due_date)}` : formatDate(inv.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-display text-lg font-semibold text-ink">{formatCurrency(inv.amount)}</p>
                      <Badge tone={STATUS_TONE[displayStatus]}>{INVOICE_STATUS_LABEL[displayStatus]}</Badge>
                    </div>
                    {inv.status !== "paid" && (
                      <form action={markInvoicePaid}>
                        <input type="hidden" name="invoice_id" value={inv.id} />
                        <input type="hidden" name="payment_method" value="EFT" />
                        <Button type="submit" size="sm" variant="secondary">
                          Mark paid
                        </Button>
                      </form>
                    )}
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
