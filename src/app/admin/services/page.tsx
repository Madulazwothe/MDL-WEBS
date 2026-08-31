import { redirect } from "next/navigation";
import { upsertService } from "@/app/admin/actions";
import { getCurrentProfile, getServices } from "@/lib/data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { ServiceIcon } from "@/components/service-icon";

const ICONS = ["wrench", "waves", "toilet", "flame", "droplet", "zap", "hammer", "sparkles", "leaf"];

export default async function AdminServicesPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const services = await getServices();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Services</h1>
        <p className="text-sm text-steel">What shows up in the customer quote form.</p>
      </div>

      <div className="space-y-3">
        {services.map((s) => (
          <Card key={s.id}>
            <CardBody>
              <details>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                      <ServiceIcon icon={s.icon} className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-semibold text-ink">{s.name}</span>
                    {s.is_new && <Badge tone="warning">New</Badge>}
                  </div>
                  <span className="text-xs font-medium text-brand-blue">Edit</span>
                </summary>
                <form action={upsertService} className="mt-4 grid gap-3 border-t border-steel-light pt-4 sm:grid-cols-2">
                  <input type="hidden" name="id" value={s.id} />
                  <div>
                    <Label htmlFor={`name-${s.id}`}>Name</Label>
                    <Input id={`name-${s.id}`} name="name" defaultValue={s.name} required />
                  </div>
                  <div>
                    <Label htmlFor={`slug-${s.id}`}>Slug</Label>
                    <Input id={`slug-${s.id}`} name="slug" defaultValue={s.slug} required />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor={`description-${s.id}`}>Description</Label>
                    <Textarea id={`description-${s.id}`} name="description" defaultValue={s.description} />
                  </div>
                  <div>
                    <Label htmlFor={`icon-${s.id}`}>Icon</Label>
                    <Select id={`icon-${s.id}`} name="icon" defaultValue={s.icon}>
                      {ICONS.map((i) => (
                        <option key={i} value={i}>
                          {i}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor={`display_order-${s.id}`}>Order</Label>
                    <Input id={`display_order-${s.id}`} name="display_order" type="number" defaultValue={s.display_order} />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
                    <input
                      type="checkbox"
                      name="is_new"
                      defaultChecked={s.is_new}
                      className="h-4 w-4 rounded border-steel-light text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
                    />
                    Show &quot;New&quot; badge
                  </label>
                  <div className="sm:col-span-2">
                    <Button type="submit" size="sm">
                      Save changes
                    </Button>
                  </div>
                </form>
              </details>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-semibold text-ink">Add a new service</h2>
        </CardHeader>
        <CardBody>
          <form action={upsertService} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="new-name">Name</Label>
              <Input id="new-name" name="name" required />
            </div>
            <div>
              <Label htmlFor="new-slug">Slug</Label>
              <Input id="new-slug" name="slug" required placeholder="e.g. pool-maintenance" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="new-description">Description</Label>
              <Textarea id="new-description" name="description" />
            </div>
            <div>
              <Label htmlFor="new-icon">Icon</Label>
              <Select id="new-icon" name="icon" defaultValue="wrench">
                {ICONS.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="new-display_order">Order</Label>
              <Input id="new-display_order" name="display_order" type="number" defaultValue={services.length + 1} />
            </div>
            <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
              <input
                type="checkbox"
                name="is_new"
                className="h-4 w-4 rounded border-steel-light text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
              />
              Show &quot;New&quot; badge
            </label>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full sm:w-auto">
                Add service
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
