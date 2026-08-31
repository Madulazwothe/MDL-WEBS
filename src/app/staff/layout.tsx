import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data";
import { StaffNav } from "@/components/nav/staff-nav";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "staff") redirect("/dashboard");

  return (
    <div className="min-h-screen bg-paper">
      <StaffNav profile={profile} />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
