import { z } from "zod";
import { bookingSchema, dateSchema, emailSchema, type BookingResult } from "./booking-schema";

const API_BASE_URL = (import.meta.env["VITE_API_URL"] ?? "").replace(/\/+$/, "");

async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("content-type")) headers.set("content-type", "application/json");
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...init,
    headers,
  });
  const result = (await response.json()) as T;
  if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
  return result;
}

export async function getAvailability(input: { date: string }) {
  const { date } = z.object({ date: dateSchema }).parse(input);
  try {
    return await requestApi<{
      slots: { slot: string; tablesLeft: number }[];
      error: string | null;
    }>(`/availability?date=${encodeURIComponent(date)}`, { method: "GET" });
  } catch (error) {
    console.error("Could not load reservation availability.", error);
    return {
      slots: [] as { slot: string; tablesLeft: number }[],
      error: "Booking times are unavailable. Please try again later.",
    };
  }
}

export async function createReservation(input: unknown): Promise<BookingResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      status: "invalid",
      message: issue?.message ?? "Check your details.",
      field: String(issue?.path[0] ?? ""),
    };
  }
  try {
    return await requestApi<BookingResult>("/reservations", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch {
    return { status: "error", message: "We couldn't complete your booking. Please try again." };
  }
}

export async function subscribeNewsletter(input: { email: string }) {
  const parsed = emailSchema.safeParse(input.email);
  if (!parsed.success) {
    return { status: "invalid" as const, message: "Please enter a valid email address." };
  }
  try {
    return await requestApi<
      | { status: "subscribed" | "already"; message: string }
      | { status: "invalid" | "error"; message: string }
    >("/newsletter", {
      method: "POST",
      body: JSON.stringify({ email: parsed.data }),
    });
  } catch {
    return { status: "error" as const, message: "Subscription failed. Please try again." };
  }
}
