"use client";

// Edit name, phone, address and location. Sends PATCH /api/profile.
// Empty phone/address = remove them. Location: click the map, use the browser location, or remove it.
import { Crosshair, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { button } from "@/components/ui/button";
import { useState } from "react";
import { errorBoxClass, inputClass, labelClass } from "@/components/form-styles";
import { LocationPickerLazy } from "@/components/map/MapLoaders";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/core";

type Coords = { lat: number; lng: number } | null;

export function ProfileForm({
  user,
}: {
  user: { name: string; phone: string | null; address: string | null; lat: number | null; lng: number | null };
}) {
  const router = useRouter();
  const { t, errorText, fieldErrors } = useI18n();
  const [coords, setCoords] = useState<Coords>(
    user.lat !== null && user.lng !== null ? { lat: user.lat, lng: user.lng } : null,
  );
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  function shareLocation() {
    if (!("geolocation" in navigator)) {
      setLocationError(t.profile.locationUnsupported);
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setDone(false);
        setCoords({
          lat: Math.round(pos.coords.latitude * 1e5) / 1e5,
          lng: Math.round(pos.coords.longitude * 1e5) / 1e5,
        });
      },
      () => {
        setLocating(false);
        setLocationError(t.profile.locationFailed);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setError(null);
    setDone(false);
    setPending(true);
    const form = new FormData(event.currentTarget);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") ?? ""),
          phone: String(form.get("phone") ?? ""),
          address: String(form.get("address") ?? ""),
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(errorText(data));
        setErrors(fieldErrors(data));
        return;
      }
      setDone(true);
      router.refresh(); // the navbar and pages show the new name
    } catch {
      setError(t.common.networkError);
    } finally {
      setPending(false);
    }
  }

  const fieldError = (name: string) =>
    errors[name] ? <p className="mt-1.5 text-sm text-danger">{errors[name]}</p> : null;

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-5" noValidate onChange={() => setDone(false)}>
      <div>
        <label htmlFor="name" className={labelClass}>{t.profile.name}</label>
        <input id="name" name="name" defaultValue={user.name} required autoComplete="name" className={inputClass} />
        {fieldError("name")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className={labelClass}>
            {t.profile.phone} <span className="font-normal text-muted">{t.common.optional}</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            dir="ltr"
            defaultValue={user.phone ?? ""}
            autoComplete="tel"
            className={inputClass}
          />
          {fieldError("phone")}
        </div>
        <div>
          <label htmlFor="address" className={labelClass}>
            {t.profile.address} <span className="font-normal text-muted">{t.common.optional}</span>
          </label>
          <input
            id="address"
            name="address"
            dir="auto"
            defaultValue={user.address ?? ""}
            autoComplete="street-address"
            className={inputClass}
          />
          {fieldError("address")}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-cream px-4 py-3">
        <p className="text-sm font-medium">{t.profile.location}</p>
        <p className="mt-1 text-sm text-muted">
          {coords
            ? fmt(t.profile.locationSet, { lat: coords.lat.toFixed(4), lng: coords.lng.toFixed(4) })
            : t.profile.locationNone}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <button
            type="button"
            onClick={shareLocation}
            disabled={locating}
            className="font-medium text-forest underline-offset-4 hover:underline disabled:opacity-60"
          >
            <Crosshair className="me-1.5 inline h-4 w-4 align-[-3px]" aria-hidden />
            {locating ? t.profile.gettingLocation : t.profile.useLocation}
          </button>
          {coords && (
            <button
              type="button"
              onClick={() => {
                setCoords(null);
                setDone(false);
              }}
              className="inline-flex items-center gap-1 text-muted underline-offset-4 hover:text-primary hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
              {t.profile.clearLocation}
            </button>
          )}
        </div>
        {locationError && <p className="mt-1 text-xs text-danger">{locationError}</p>}
        <p className="mt-3 text-xs text-muted">{t.map.pickHint}</p>
        <div className="mt-2 h-60 overflow-hidden rounded-lg border border-ink/10">
          <LocationPickerLazy
            value={coords}
            onChange={(p) => {
              setCoords(p);
              setDone(false);
              setLocationError(null);
            }}
          />
        </div>
        <p className="mt-1 text-xs text-muted">{t.profile.locationHint}</p>
        {fieldError("lat")}
      </div>

      {error && <p role="alert" className={errorBoxClass}>{error}</p>}
      {done && <p role="status" className="rounded-xl border border-forest/15 bg-mint/50 px-4 py-3 text-sm text-primary">{t.profile.saved}</p>}

      <button
        type="submit"
        disabled={pending}
        className={button("primary", "md")}
      >
        {pending ? t.profile.saving : t.profile.save}
      </button>
    </form>
  );
}
