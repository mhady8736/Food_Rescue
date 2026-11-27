"use client";

// Filter bar for /donations. Filters live in the URL (?foodType=…&q=…&maxKm=…&lat=…&lng=…),
// so a filtered list can be shared or bookmarked.
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FOOD_TYPES, FOOD_TYPE_LABELS } from "@/lib/donation-rules";
import { inputClass } from "@/components/form-styles";

const DISTANCES = ["2", "5", "10", "25"];

export function DonationFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const lat = params.get("lat");
  const lng = params.get("lng");
  const hasLocation = Boolean(lat && lng);

  function go(next: URLSearchParams) {
    const query = next.toString();
    router.push(query ? `/donations?${query}` : "/donations");
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    for (const key of ["foodType", "q", "maxKm"]) {
      const value = String(form.get(key) ?? "").trim();
      if (value) next.set(key, value);
    }
    if (hasLocation) {
      next.set("lat", lat!);
      next.set("lng", lng!);
    } else {
      next.delete("maxKm"); // distance only makes sense with a location
    }
    go(next);
  }

  function shareMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocationError("Your browser doesn't support location.");
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const next = new URLSearchParams(params.toString());
        next.set("lat", pos.coords.latitude.toFixed(5));
        next.set("lng", pos.coords.longitude.toFixed(5));
        go(next);
      },
      () => {
        setLocating(false);
        setLocationError("Couldn't get your location.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function clearLocation() {
    const next = new URLSearchParams(params.toString());
    next.delete("lat");
    next.delete("lng");
    next.delete("maxKm");
    go(next);
  }

  return (
    <form
      onSubmit={onSubmit}
      // Re-create the form when the URL changes so the fields show the current filters.
      key={params.toString()}
      className="space-y-3 rounded-2xl bg-surface p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1.3fr_1fr_auto]">
        <input
          name="q"
          type="search"
          defaultValue={params.get("q") ?? ""}
          placeholder="Search food, description or area…"
          aria-label="Search"
          className={inputClass}
        />
        <select
          name="foodType"
          defaultValue={params.get("foodType") ?? ""}
          aria-label="Food type"
          className={inputClass}
        >
          <option value="">All food types</option>
          {FOOD_TYPES.map((type) => (
            <option key={type} value={type}>{FOOD_TYPE_LABELS[type]}</option>
          ))}
        </select>
        <select
          name="maxKm"
          defaultValue={params.get("maxKm") ?? ""}
          aria-label="Maximum distance"
          disabled={!hasLocation}
          title={hasLocation ? undefined : "Use your location first"}
          className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <option value="">Any distance</option>
          {DISTANCES.map((km) => (
            <option key={km} value={km}>Within {km} km</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-cream hover:bg-forest"
        >
          Search
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        {hasLocation ? (
          <>
            <span className="text-forest">📍 Sorted by distance from you</span>
            <button type="button" onClick={clearLocation} className="text-muted underline-offset-4 hover:underline">
              Clear location
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={shareMyLocation}
            disabled={locating}
            className="font-medium text-forest underline-offset-4 hover:underline disabled:opacity-60"
          >
            {locating ? "Getting your location…" : "📍 Use my location"}
          </button>
        )}
        {locationError && <span className="text-danger">{locationError}</span>}
      </div>
    </form>
  );
}
