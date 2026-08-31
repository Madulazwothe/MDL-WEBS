import { redirect } from "next/navigation";
import { createStaffAccount } from "@/app/admin/actions";
import { getAllStaff, getCurrentProfile } from "@/lib/data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/field";
import { initials } from "@/lib/utils";

export default async function AdminStaffPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const params = await searchParams;
  const staff = await getAllStaff();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Staff</h1>
        <p className="text-sm text-steel">{staff.length} team accounts</p>
      </div>

      <Card>
        <div className="divide-y divide-steel-light">
          {staff.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-light font-mono text-xs font-semibold text-brand-blue">
                  {initials(s.full_name || "?")}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{s.full_name || "Unnamed"}</p>
                  <p className="text-xs text-steel">{s.phone ?? "No phone on file"}</p>
                </div>
              </div>
              <Badge tone={s.role === "admin" ? "info" : "neutral"}>{s.role}</Badge>
            </div>
          ))}
          {staff.length === 0 && <div className="p-8 text-center text-sm text-steel">No staff accounts yet.</div>}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-semibold text-ink">Add a team member</h2>
        </CardHeader>
        <CardBody>
          {params.error && (
            <div className="mb-4 rounded-md bg-danger-pale px-3 py-2 text-sm text-danger">{params.error}</div>
          )}
          <form action={createStaffAccount} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" name="full_name" required />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" type="tel" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div>
              <Label htmlFor="password">Temporary password</Label>
              <Input id="password" name="password" type="password" minLength={6} required />
            </div>
            <div>
              <Label htmlFor="role">Role</Label>
              <Select id="role" name="role" defaultValue="staff">
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
            <div className="flex items-end sm:col-span-2">
              <Button type="submit" className="w-full sm:w-auto">
                Create account
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
