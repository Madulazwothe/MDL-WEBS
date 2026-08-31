import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  if (profile.role === "admin") redirect("/admin");
  if (profile.role === "staff") redirect("/staff");
  redirect("/customer");
}
