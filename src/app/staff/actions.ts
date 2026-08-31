"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Booking, BookingStatus } from "@/lib/types";

export async function updateJobStatus(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const bookingId = String(formData.get("booking_id") ?? "");
  const status = String(formData.get("status") ?? "") as BookingStatus;

  const patch: Partial<Booking> = { status };
  if (status === "completed") patch.completed_at = new Date().toISOString();

  const { error } = await supabase.from("bookings").update(patch).eq("id", bookingId);

  if (!error) {
    await supabase.from("job_updates").insert({
      booking_id: bookingId,
      author_id: user.id,
      note: `Status changed to ${status.replace("_", " ")}.`,
    });
  }

  revalidatePath(`/staff/jobs/${bookingId}`);
  revalidatePath("/staff");
  redirect(`/staff/jobs/${bookingId}`);
}

export async function addJobUpdate(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const bookingId = String(formData.get("booking_id") ?? "");
  const note = String(formData.get("note") ?? "").trim();

  if (note) {
    await supabase.from("job_updates").insert({ booking_id: bookingId, author_id: user.id, note });
  }

  revalidatePath(`/staff/jobs/${bookingId}`);
  redirect(`/staff/jobs/${bookingId}`);
}
