"use client";

// Past tab, completed reservation, receiver side: "Rate donor" opens 1-5 stars + an optional
// comment. After saving (or if already rated) it shows "You rated X stars".
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Stars } from "@/components/Stars";
import { useI18n } from "@/i18n/client";
import { fmt, plural } from "@/i18n/core";

export function RateDonor({
  reservationId,
  donorName,
  myRating,
}: {
  reservationId: number;
  donorName: string;
  myRating: number | null;
}) {
  const router = useRouter();
  const { t, locale, errorText } = useI18n();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saved, setSaved] = useState<number | null>(myRating);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (saved !== null) {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-forest">
        <Stars value={saved} />
        {plural(locale, t.reviews.youRated, saved)}
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-primary hover:brightness-95"
      >
        ★ {t.reviews.rateDonor}
      </button>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < 1) {
      setError(t.reviews.chooseStars);
      return;
    }
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reservationId, rating, comment }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(errorText(data));
        return;
      }
      setSaved(rating);
      router.refresh();
    } catch {
      setError(t.common.networkError);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="w-full space-y-3 rounded-xl bg-surface p-4">
      <p className="text-sm font-semibold text-primary">{fmt(t.reviews.rateTitle, { name: donorName })}</p>

      <fieldset>
        <legend className="sr-only">{t.reviews.starsLabel}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer" title={plural(locale, t.reviews.star, n)}>
              <input
                type="radio"
                name={`rating-${reservationId}`}
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`block rounded text-3xl leading-none peer-focus-visible:ring-2 peer-focus-visible:ring-forest ${
                  n <= rating ? "text-accent" : "text-ink/20 hover:text-accent/60"
                }`}
              >
                ★
              </span>
              <span className="sr-only">{plural(locale, t.reviews.star, n)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`comment-${reservationId}`} className="mb-1 block text-sm font-medium">
          {t.reviews.comment} <span className="font-normal text-muted">{t.common.optional}</span>
        </label>
        <textarea
          id={`comment-${reservationId}`}
          dir="auto"
          rows={3}
          maxLength={300}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t.reviews.commentPlaceholder}
          className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm focus:border-forest focus:outline-none focus:ring-2 focus:ring-mint"
        />
        <p className="text-end text-xs text-muted">{fmt(t.reviews.commentCount, { count: comment.length })}</p>
      </div>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-cream hover:bg-forest disabled:opacity-60"
        >
          {pending ? t.reviews.submitting : t.reviews.submit}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-white"
        >
          {t.reviews.cancel}
        </button>
      </div>
    </form>
  );
}
