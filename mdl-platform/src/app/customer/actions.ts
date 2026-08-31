"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function requestQuote(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const serviceId = String(formData.get("service_id") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const preferredDate = String(formData.get("preferred_date") ?? "");

  if (!description || !address) {
    redirect(`/customer/quotes/new?error=${encodeURIComponent("Please fill in the description and address.")}`);
  }

  const { error } = await supabase.from("quote_requests").insert({
    customer_id: user.id,
    service_id: serviceId || null,
    description,
    address,
    preferred_date: preferredDate || null,
  });

  if (error) {
    redirect(`/customer/quotes/new?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/customer");
  revalidatePath("/customer/quotes");
  redirect("/customer/quotes");
}
