import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createReservation, getAvailability } from "@/lib/booking.functions";
import type { BookingResult } from "@/lib/booking-schema";
import dining from "@/assets/gallery-cafe-interior-opt.webp.asset.json";
import { contact, isValidEmail } from "@/lib/cafe-data";

export const Route = createFileRoute("/reservations")({
  head: () => ({
    meta: [
      { title: "Reservations â€” CafÃ© Fausse" },
      { name: "description", content: "Reserve your table at CafÃ© Fausse in Washington, DC." },
      { property: "og:title", content: "Reserve a Table â€” CafÃ© Fausse" },
      { property: "og:description", content: "Book your evening at CafÃ© Fausse." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReservationsPage,
});

type Form = {
  date: string;
  time: string;
  guests: string;
  name: string;
  email: string;
  phone: string;
};
const empty: Form = { date: "", time: "", guests: "2", name: "", email: "", phone: "" };

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  const today = formatDateInputValue(new Date());
  if (!f.date) e.date = "Choose a date.";
  else if (f.date < today) e.date = "Choose a date in the future.";
  if (!f.time) e.time = "Choose a time.";
  const g = Number(f.guests);
  if (!Number.isInteger(g) || g < 1 || g > 12) e.guests = "Between 1 and 12 guests.";
  if (f.name.trim().length < 2) e.name = "Enter your name.";
  if (!isValidEmail(f.email)) e.email = "Enter a valid email address.";
  if (f.phone && !/^[\d\s()+-]{7,}$/.test(f.phone)) e.phone = "Enter a valid phone number.";
  return e;
}

function formatDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const formatDate = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
const formatTime = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const field = "w-full border border-input bg-card px-3 py-2.5 outline-hidden focus:border-accent";

function ReservationsPage() {
  const [form, setForm] = useState<Form>(empty);
  const today = formatDateInputValue(new Date());
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [result, setResult] = useState<BookingResult | null>(null);
  const set = (k: keyof Form) => (ev: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: ev.target.value, ...(k === "date" ? { time: "" } : {}) }));
  const slotsQuery = useQuery({
    queryKey: ["availability", form.date],
    queryFn: () => getAvailability({ date: form.date }),
    enabled: /^\d{4}-\d{2}-\d{2}$/.test(form.date),
  });
  const slots = slotsQuery.data?.slots ?? [];
  const mutation = useMutation({
    mutationFn: (f: Form) => createReservation(f),
    onSuccess: (r) => {
      setResult(r);
      if (r.status === "confirmed") setForm(empty);
      else if (r.status === "full") {
        setForm((f) => ({ ...f, time: "" }));
        void slotsQuery.refetch();
      } else if (r.status === "invalid" && r.field) setErrors({ [r.field]: r.message });
    },
    onError: () =>
      setResult({
        status: "error",
        message: "We couldn't reach the restaurant. Please try again.",
      }),
  });

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    setResult(null);
    if (Object.keys(e).length) return;
    mutation.mutate(form);
  };

  const err = (k: keyof Form) =>
    errors[k] && <p className="mt-1 text-sm text-destructive">{errors[k]}</p>;

  return (
    <>
      <main className="editorial-page reservations-page">
        <header className="reservation-heading">
          <div className="reservation-heading-copy">
            <p className="eyebrow">Join us · Washington, DC</p>
            <h1>
              A table ready
              <br />
              <em>for dinner.</em>
            </h1>
            <p>
              Settle in for an evening at Café Fausse. For parties larger than 12, please call us.
            </p>
          </div>
          <aside className="reservation-note" aria-label="Reservation information">
            <p className="eyebrow">A place at the table</p>
            <h2>
              Come hungry.
              <br />
              <em>Stay awhile.</em>
            </h2>
            <p>Choose the date, time, and party size that suit you. We’ll have your table ready.</p>
            <div className="reservation-note-hours">
              {contact.hours.map((h) => (
                <p key={h.days}>
                  <span>{h.days}</span>
                  <strong>{h.time}</strong>
                </p>
              ))}
            </div>
          </aside>
        </header>
        <div className="reservation-layout">
          <form
            noValidate
            onSubmit={submit}
            className="reservation-form grid grid-self-start gap-6 sm:grid-cols-2"
          >
            <div>
              <label htmlFor="date" className="text-sm font-medium">
                Date
              </label>
              <input
                id="date"
                type="date"
                min={today}
                value={form.date}
                onChange={set("date")}
                className={field}
              />
              {err("date")}
            </div>
            <div>
              <label htmlFor="time" className="text-sm font-medium">
                Time
              </label>
              <select
                id="time"
                value={form.time}
                onChange={set("time")}
                disabled={!form.date || slotsQuery.isLoading}
                className={field}
              >
                <option value="">
                  {!form.date
                    ? "Pick a date first"
                    : slotsQuery.isLoading
                      ? "Loading timesâ€¦"
                      : slotsQuery.data?.error
                        ? "Booking times unavailable"
                        : slots.length
                          ? "Select a time"
                          : "No times left this day"}
                </option>
                {slots.map((s) => (
                  <option key={s.slot} value={s.slot} disabled={s.tablesLeft <= 0}>
                    {s.slot}
                    {s.tablesLeft <= 0 ? " â€” fully booked" : ""}
                  </option>
                ))}
              </select>
              {err("time")}
              {slotsQuery.data?.error && (
                <p className="mt-1 text-sm text-destructive">{slotsQuery.data.error}</p>
              )}
              {form.date &&
                !slotsQuery.data?.error &&
                !slotsQuery.isLoading &&
                slots.length > 0 &&
                slots.every((s) => s.tablesLeft <= 0) && (
                  <p className="mt-1 text-sm text-destructive">
                    This day is fully booked. Please choose another date.
                  </p>
                )}
            </div>
            <div>
              <label htmlFor="guests" className="text-sm font-medium">
                Number of guests
              </label>
              <input
                id="guests"
                type="number"
                min={1}
                max={12}
                value={form.guests}
                onChange={set("guests")}
                className={field}
              />
              {err("guests")}
            </div>
            <div>
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <input id="name" value={form.name} onChange={set("name")} className={field} />
              {err("name")}
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={set("email")}
                className={field}
              />
              {err("email")}
            </div>
            <div>
              <label htmlFor="phone" className="text-sm font-medium">
                Phone number <span className="text-muted-foreground">(optional)</span>
              </label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                className={field}
              />
              {err("phone")}
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="disabled:opacity-60 bg-primary px-8 py-3 text-sm tracking-widest text-primary-foreground uppercase hover:bg-primary/90"
              >
                {mutation.isPending ? "Bookingâ€¦" : "Reserve table"}
              </button>
            </div>
            {result && (
              <div
                role="status"
                className={`sm:col-span-2 border-l-4 p-4 ${result.status === "confirmed" ? "border-primary bg-secondary" : "border-destructive bg-destructive/10"}`}
              >
                {result.status === "confirmed" ? (
                  <>
                    <p className="font-display text-2xl">Your table is booked.</p>
                    <p className="mt-2">
                      {formatDate(result.date)} at {formatTime(result.time)} Â· {result.guests}{" "}
                      {result.guests === 1 ? "guest" : "guests"} Â· Table {result.tableNumber}
                    </p>
                  </>
                ) : (
                  result.message
                )}
              </div>
            )}
          </form>
          <aside className="reservation-image relative min-h-[380px] overflow-hidden bg-ink md:min-h-0">
            <img
              src={dining.url}
              alt="Warmly lit dining room at CafÃ© Fausse"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-ink/90 p-8 text-ink-foreground">
              <p className="text-xs tracking-[0.3em] text-gold uppercase">Hours</p>
              {contact.hours.map((h) => (
                <p key={h.days} className="mt-2 text-sm">
                  {h.days}: <span className="text-ink-foreground/70">{h.time}</span>
                </p>
              ))}
              <p className="mt-5 text-xs tracking-[0.3em] text-gold uppercase">Call us</p>
              <a
                href="tel:+12025554567"
                className="mt-1 block font-display text-2xl hover:text-gold"
              >
                {contact.phone}
              </a>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
