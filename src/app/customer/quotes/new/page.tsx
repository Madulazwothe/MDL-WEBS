import Link from "next/link";
import { getServices } from "@/lib/data";
import { requestQuote } from "@/app/customer/actions";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";

export default async function NewQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; error?: string }>;
}) {
  const params = await searchParams;
  const services = await getServices();
  const preselected = services.find((s) => s.slug === params.service);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link href="/customer" className="text-sm font-medium text-brand-blue hover:underline">
          ← Back
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink">Request a quote</h1>
        <p className="text-sm text-steel">Tell us what&apos;s going on — we&apos;ll come back with pricing.</p>
      </div>

      <Card>
        <CardBody>
          {params.error && (
            <div className="mb-4 rounded-md bg-danger-pale px-3 py-2 text-sm text-danger">{params.error}</div>
          )}
          <form action={requestQuote} className="space-y-4">
            <div>
              <Label htmlFor="service_id">Service</Label>
              <Select id="service_id" name="service_id" defaultValue={preselected?.id ?? ""} required>
                <option value="" disabled>
                  Choose a service
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="description">What&apos;s the issue?</Label>
              <Textarea id="description" name="description" required placeholder="Describe what's going on..." />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" required placeholder="Street, suburb, Thohoyandou" />
            </div>
            <div>
              <Label htmlFor="preferred_date">Preferred date (optional)</Label>
              <Input id="preferred_date" name="preferred_date" type="date" />
            </div>
            <Button type="submit" className="w-full">
              Submit request
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
