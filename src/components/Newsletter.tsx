import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { isValidEmail } from "@/lib/cafe-data";
import { subscribeNewsletter } from "@/lib/booking.functions";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const m = useMutation({
    mutationFn: (e: string) => subscribeNewsletter({ email: e }),
    onSuccess: (r) => {
      if (r.status === "subscribed" || r.status === "already") {
        setEmail("");
        toast.success(r.message);
      } else setError(r.message);
    },
    onError: () => setError("Subscription failed. Please try again."),
  });
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!isValidEmail(email)) {
          setError("Please enter a valid email address.");
          return;
        }
        setError("");
        m.mutate(email);
      }}
      className="w-full max-w-md"
    >
      <label htmlFor="newsletter-email" className="text-sm text-ink-foreground/70">
        Email address
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-w-0 flex-1 border border-ink-foreground/30 bg-transparent px-3 py-2 text-ink-foreground placeholder:text-ink-foreground/40 outline-hidden focus:border-gold"
        />
        <button
          type="submit"
          disabled={m.isPending}
          className="disabled:opacity-60 shrink-0 bg-gold px-5 py-2 text-sm font-medium tracking-wide text-ink hover:bg-gold/90"
        >
          {m.isPending ? "…" : "Subscribe"}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-gold" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
