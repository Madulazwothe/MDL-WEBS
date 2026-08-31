import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import type { Booking, Invoice, JobUpdate, Profile, QuoteRequest, Service } from "@/lib/types";

/**
 * The signed-in user's profile, deduped per request. A layout's nav and a
 * page's content can both call this and Supabase is only hit once.
 */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return profile ?? null;
});

/**
 * The service catalogue changes rarely. Cached for 5 minutes across every
 * visitor and every request; `revalidateTag("services")` in the admin
 * services action busts it instantly when it does change.
 */
export const getServices = unstable_cache(
  async (): Promise<Service[]> => {
    const supabase = createPublicClient();
    const { data } = await supabase.from("services").select("*").order("display_order");
    return data ?? [];
  },
  ["services-list"],
  { revalidate: 300, tags: ["services"] }
);

export type QuoteWithService = QuoteRequest & { service: Pick<Service, "name" | "icon"> | null };

export const getMyQuoteRequests = cache(async (customerId: string): Promise<QuoteWithService[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("quote_requests")
    .select("*, service:services(name, icon)")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });
  return (data as QuoteWithService[]) ?? [];
});

export type QuoteWithCustomer = QuoteRequest & {
  service: Pick<Service, "name" | "icon"> | null;
  customer: Pick<Profile, "full_name" | "phone"> | null;
};

export const getAllQuoteRequests = cache(async (): Promise<QuoteWithCustomer[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("quote_requests")
    .select("*, service:services(name, icon), customer:profiles(full_name, phone)")
    .order("created_at", { ascending: false });
  return (data as QuoteWithCustomer[]) ?? [];
});

export const getQuoteById = cache(async (id: string): Promise<QuoteWithCustomer | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("quote_requests")
    .select("*, service:services(name, icon), customer:profiles(full_name, phone)")
    .eq("id", id)
    .maybeSingle();
  return (data as QuoteWithCustomer) ?? null;
});

export type BookingWithDetails = Booking & {
  service: Pick<Service, "name" | "icon"> | null;
  staff: Pick<Profile, "full_name"> | null;
  customer: Pick<Profile, "full_name" | "phone"> | null;
};

/** Shared embed string — every "detailed" booking read needs all three joins. */
const BOOKING_DETAIL_SELECT =
  "*, service:services(name, icon), staff:profiles!bookings_assigned_staff_id_fkey(full_name), customer:profiles!bookings_customer_id_fkey(full_name, phone)";

export const getMyBookings = cache(async (customerId: string): Promise<BookingWithDetails[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select("*, service:services(name, icon), staff:profiles!bookings_assigned_staff_id_fkey(full_name)")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });
  return (data as BookingWithDetails[]) ?? [];
});

export const getMyAssignedBookings = cache(async (staffId: string): Promise<BookingWithDetails[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select(BOOKING_DETAIL_SELECT)
    .eq("assigned_staff_id", staffId)
    .order("scheduled_date", { ascending: true, nullsFirst: false });
  return (data as BookingWithDetails[]) ?? [];
});

export const getAllBookings = cache(async (): Promise<BookingWithDetails[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select(BOOKING_DETAIL_SELECT)
    .order("created_at", { ascending: false });
  return (data as BookingWithDetails[]) ?? [];
});

export const getBookingById = cache(async (id: string): Promise<BookingWithDetails | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from("bookings").select(BOOKING_DETAIL_SELECT).eq("id", id).maybeSingle();
  return (data as BookingWithDetails) ?? null;
});

export type InvoiceWithBooking = Invoice & { booking: Pick<Booking, "reference"> | null };

export const getMyInvoices = cache(async (customerId: string): Promise<InvoiceWithBooking[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invoices")
    .select("*, booking:bookings(reference)")
    .eq("customer_id", customerId)
    .neq("status", "draft")
    .order("created_at", { ascending: false });
  return (data as InvoiceWithBooking[]) ?? [];
});

export type InvoiceWithCustomerBooking = Invoice & {
  booking: Pick<Booking, "reference"> | null;
  customer: Pick<Profile, "full_name"> | null;
};

export const getAllInvoices = cache(async (): Promise<InvoiceWithCustomerBooking[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invoices")
    .select("*, booking:bookings(reference), customer:profiles(full_name)")
    .order("created_at", { ascending: false });
  return (data as InvoiceWithCustomerBooking[]) ?? [];
});

export const getInvoiceForBooking = cache(async (bookingId: string): Promise<Invoice | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from("invoices").select("*").eq("booking_id", bookingId).maybeSingle();
  return data ?? null;
});

export type JobUpdateWithAuthor = JobUpdate & { author: Pick<Profile, "full_name" | "role"> | null };

export const getJobUpdates = cache(async (bookingId: string): Promise<JobUpdateWithAuthor[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("job_updates")
    .select("*, author:profiles(full_name, role)")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: true });
  return (data as JobUpdateWithAuthor[]) ?? [];
});

export const getAllCustomers = cache(async (): Promise<Profile[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "customer")
    .order("created_at", { ascending: false });
  return data ?? [];
});

export const getAllStaff = cache(async (): Promise<Profile[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .in("role", ["staff", "admin"])
    .order("created_at", { ascending: false });
  return data ?? [];
});

/**
 * Sidebar badges and the overview stat cards both need these same four
 * numbers — per-request cache means that's one round trip of 4 parallel
 * count queries, not two.
 */
export const getAdminCounts = cache(async () => {
  const supabase = await createClient();
  const [pendingQuotes, activeBookings, unpaidInvoices, totalCustomers] = await Promise.all([
    supabase
      .from("quote_requests")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "reviewed", "quoted"]),
    supabase.from("bookings").select("id", { count: "exact", head: true }).in("status", ["scheduled", "in_progress"]),
    supabase.from("invoices").select("id", { count: "exact", head: true }).eq("status", "sent"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
  ]);

  return {
    pendingQuotes: pendingQuotes.count ?? 0,
    activeBookings: activeBookings.count ?? 0,
    unpaidInvoices: unpaidInvoices.count ?? 0,
    totalCustomers: totalCustomers.count ?? 0,
  };
});
