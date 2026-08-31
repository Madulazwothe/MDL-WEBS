"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Booking, BookingStatus } from "@/lib/types";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

// ---------------------------------------------------------------- Quotes --

export async function markQuoteReviewed(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("quote_id") ?? "");
  await supabase.from("quote_requests").update({ status: "reviewed" }).eq("id", id);
  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin/quotes");
  revalidatePath("/admin");
}

export async function submitQuotePrice(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("quote_id") ?? "");
  const amount = Number(formData.get("quoted_amount") ?? 0);
  const notes = String(formData.get("admin_notes") ?? "").trim();

  await supabase
    .from("quote_requests")
    .update({ status: "quoted", quoted_amount: amount, admin_notes: notes || null })
    .eq("id", id);

  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin/quotes");
  redirect(`/admin/quotes/${id}`);
}

export async function acceptQuote(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("quote_id") ?? "");

  const { data: quote } = await supabase.from("quote_requests").select("*").eq("id", id).maybeSingle();
  if (!quote) redirect("/admin/quotes");

  await supabase.from("quote_requests").update({ status: "converted" }).eq("id", id);

  const { data: booking } = await supabase
    .from("bookings")
    .insert({
      quote_request_id: quote.id,
      customer_id: quote.customer_id,
      service_id: quote.service_id,
      address: quote.address,
      scheduled_date: quote.preferred_date,
      status: "scheduled",
    })
    .select("id")
    .single();

  revalidatePath("/admin/quotes");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  redirect(booking ? `/admin/bookings/${booking.id}` : "/admin/quotes");
}

export async function declineQuote(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("quote_id") ?? "");
  await supabase.from("quote_requests").update({ status: "declined" }).eq("id", id);
  revalidatePath("/admin/quotes");
  revalidatePath("/admin");
  redirect("/admin/quotes");
}

// -------------------------------------------------------------- Bookings --

export async function assignStaff(formData: FormData) {
  const { supabase } = await requireAdmin();
  const bookingId = String(formData.get("booking_id") ?? "");
  const staffId = String(formData.get("staff_id") ?? "");
  await supabase
    .from("bookings")
    .update({ assigned_staff_id: staffId || null })
    .eq("id", bookingId);
  revalidatePath(`/admin/bookings/${bookingId}`);
  redirect(`/admin/bookings/${bookingId}`);
}

export async function adminUpdateBookingStatus(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const bookingId = String(formData.get("booking_id") ?? "");
  const status = String(formData.get("status") ?? "") as BookingStatus;

  const patch: Partial<Booking> = { status };
  if (status === "completed") patch.completed_at = new Date().toISOString();

  await supabase.from("bookings").update(patch).eq("id", bookingId);
  await supabase.from("job_updates").insert({
    booking_id: bookingId,
    author_id: user.id,
    note: `Status changed to ${status.replace("_", " ")}.`,
  });

  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  redirect(`/admin/bookings/${bookingId}`);
}

export async function adminAddJobUpdate(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const bookingId = String(formData.get("booking_id") ?? "");
  const note = String(formData.get("note") ?? "").trim();

  if (note) {
    await supabase.from("job_updates").insert({ booking_id: bookingId, author_id: user.id, note });
  }

  revalidatePath(`/admin/bookings/${bookingId}`);
  redirect(`/admin/bookings/${bookingId}`);
}

// -------------------------------------------------------------- Invoices --

export async function createInvoice(formData: FormData) {
  const { supabase } = await requireAdmin();
  const bookingId = String(formData.get("booking_id") ?? "");
  const customerId = String(formData.get("customer_id") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const dueDate = String(formData.get("due_date") ?? "");

  await supabase.from("invoices").insert({
    booking_id: bookingId,
    customer_id: customerId,
    amount,
    status: "sent",
    due_date: dueDate || null,
  });

  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/invoices");
  revalidatePath("/admin");
  redirect(`/admin/bookings/${bookingId}`);
}

export async function markInvoicePaid(formData: FormData) {
  const { supabase } = await requireAdmin();
  const invoiceId = String(formData.get("invoice_id") ?? "");
  const method = String(formData.get("payment_method") ?? "EFT");

  await supabase
    .from("invoices")
    .update({ status: "paid", paid_at: new Date().toISOString(), payment_method: method })
    .eq("id", invoiceId);

  revalidatePath("/admin/invoices");
  revalidatePath("/admin");
  redirect("/admin/invoices");
}

// -------------------------------------------------------------- Services --

export async function upsertService(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const icon = String(formData.get("icon") ?? "wrench");
  const isNew = formData.get("is_new") === "on";
  const displayOrder = Number(formData.get("display_order") ?? 0);

  if (id) {
    await supabase
      .from("services")
      .update({ name, slug, description, icon, is_new: isNew, display_order: displayOrder })
      .eq("id", id);
  } else {
    await supabase
      .from("services")
      .insert({ name, slug, description, icon, is_new: isNew, display_order: displayOrder });
  }

  updateTag("services");
  revalidatePath("/admin/services");
  redirect("/admin/services");
}

// ---------------------------------------------------------- Staff accounts --

export async function createStaffAccount(formData: FormData) {
  await requireAdmin();

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = formData.get("role") === "admin" ? "admin" : "staff";

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, phone },
  });

  if (error || !data.user) {
    redirect(`/admin/staff?error=${encodeURIComponent(error?.message ?? "Could not create account.")}`);
  }

  // The signup trigger already created a 'customer' profile row — promote it.
  await admin.from("profiles").update({ role }).eq("id", data.user.id);

  revalidatePath("/admin/staff");
  redirect("/admin/staff");
}
