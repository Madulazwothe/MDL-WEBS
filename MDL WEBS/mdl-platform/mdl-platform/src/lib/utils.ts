import type { BookingStatus, InvoiceStatus, QuoteStatus } from "@/lib/types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number | null | undefined) {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export const QUOTE_STAGES: { key: QuoteStatus; label: string }[] = [
  { key: "pending", label: "Submitted" },
  { key: "reviewed", label: "Reviewed" },
  { key: "quoted", label: "Quoted" },
  { key: "accepted", label: "Accepted" },
];

export const BOOKING_STAGES: { key: BookingStatus; label: string }[] = [
  { key: "scheduled", label: "Scheduled" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Completed" },
];

export const QUOTE_STATUS_LABEL: Record<QuoteStatus, string> = {
  pending: "Submitted",
  reviewed: "Reviewed",
  quoted: "Quoted",
  accepted: "Accepted",
  declined: "Declined",
  converted: "Converted to job",
};

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  scheduled: "Scheduled",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
};

export function invoiceDisplayStatus(status: InvoiceStatus, dueDate: string | null): InvoiceStatus {
  if (status === "sent" && dueDate && new Date(dueDate) < new Date()) return "overdue";
  return status;
}

export const STATUS_TONE: Record<string, "neutral" | "info" | "success" | "warning" | "danger"> = {
  pending: "neutral",
  reviewed: "info",
  quoted: "info",
  accepted: "success",
  declined: "danger",
  converted: "success",
  scheduled: "info",
  in_progress: "warning",
  completed: "success",
  cancelled: "danger",
  draft: "neutral",
  sent: "info",
  paid: "success",
  overdue: "danger",
};

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
