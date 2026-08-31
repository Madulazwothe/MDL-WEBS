import { redirect } from "next/navigation";
import { getAllCustomers, getCurrentProfile } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { initials } from "@/lib/utils";

export default async function AdminCustomersPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const customers = await getAllCustomers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Customers</h1>
        <p className="text-sm text-steel">{customers.length} registered</p>
      </div>

      <Card>
        <div className="divide-y divide-steel-light">
          {customers.map((c) => (
            <div key={c.id} className="flex items-center gap-3 p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-copper-pale font-mono text-xs font-semibold text-copper">
                {initials(c.full_name || "?")}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{c.full_name || "Unnamed"}</p>
                <p className="text-xs text-steel">{c.phone ?? "No phone on file"}</p>
              </div>
            </div>
          ))}
          {customers.length === 0 && (
            <div className="p-8 text-center text-sm text-steel">No customers yet.</div>
          )}
        </div>
      </Card>
    </div>
  );
}
