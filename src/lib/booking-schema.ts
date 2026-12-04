import { z } from "zod";

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.");
export const emailSchema = z.string().trim().toLowerCase().max(255).email("Enter a valid email address.");

export const bookingSchema = z.object({
  date: dateSchema,
  time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time."),
  guests: z.coerce.number().int("Guest count must be a whole number.").min(1, "At least 1 guest."),
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: emailSchema,
  phone: z.string().trim().max(30).regex(/^$|^[\d\s()+-]{7,}$/, "Enter a valid phone number.").default(""),
});
export type BookingInput = z.input<typeof bookingSchema>;

export type BookingResult =
  | { status: "confirmed"; date: string; time: string; guests: number; tableNumber: number }
  | { status: "full"; message: string }
  | { status: "invalid"; message: string; field?: string }
  | { status: "error"; message: string };
