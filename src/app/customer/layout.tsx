import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data";
import { CustomerNav } from "@/components/nav/customer-nav";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "customer") redirect("/dashboard");

  return (
    <div className="min-h-screen bg-paper">
      <CustomerNav profile={profile} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
