import { redirect } from "next/navigation";
import { getAdminCounts, getCurrentProfile } from "@/lib/data";
import { AdminSidebar } from "@/components/nav/admin-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");

  const counts = await getAdminCounts();

  return (
    <div className="min-h-screen bg-paper lg:flex">
      <AdminSidebar profile={profile} pendingQuotes={counts.pendingQuotes} />
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
