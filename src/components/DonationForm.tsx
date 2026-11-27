"use client";

// Add / edit donation form. Shows each server validation error under its field.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FOOD_TYPES, FOOD_TYPE_LABELS, UNITS } from "@/lib/donation-rules";
import {
  errorBoxClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/form-styles";
import { useIsClient } from "@/components/useIsClient";

export type DonationFormValues = {
  foodType: string;
  description: string;
  quantity: number;
  unit: string;
  imageUrl: string | null;
  expiryTime: string; // ISO
  pickupStart: string; // ISO
  pickupEnd: string; // ISO
  address: string;
  lat: number;
  lng: number;
  notes: string | null;
};

type Props =
  | { mode: "create"; donationId?: never; initial?: never }
  | { mode: "edit"; donationId: number; initial: DonationFormValues };

/** ISO date -> "YYYY-MM-DDTHH:mm" in the visitor's local time (what datetime-local expects). */
function toLocalInput(iso: string | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "YYYY-MM-DDTHH:mm" (local) -> ISO string, or undefined if empty/invalid. */
function fromLocalInput(value: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-sm text-danger">{message}</p>;
}

export function DonationForm({ mode, donationId, initial }: Props) {
  const router = useRouter();
  const isClient = useIsClient();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [coords, setCoords] = useState({
    lat: initial ? String(initial.lat) : "",
    lng: initial ? String(initial.lng) : "",
  });
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);

  function shareMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocationMessage("Your browser doesn't support location. Enter it manually below.");
      return;
    }
    setLocating(true);
    setLocationMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        });
        setLocating(false);
        setLocationMessage("Location added.");
      },
      () => {
        setLocating(false);
        setLocationMessage("Couldn't get your location. Enter it manually below.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError(null);
    setPending(true);

    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "");
    const number = (value: string) => (value.trim() === "" ? undefined : Number(value));

    const body = {
      foodType: text("foodType"),
      description: text("description"),
      quantity: number(text("quantity")),
      unit: text("unit"),
      imageUrl: text("imageUrl"),
      pickupStart: fromLocalInput(text("pickupStart")),
      pickupEnd: fromLocalInput(text("pickupEnd")),
      expiryTime: fromLocalInput(text("expiryTime")),
      address: text("address"),
      lat: number(coords.lat),
      lng: number(coords.lng),
      notes: text("notes"),
    };

    try {
      const res = await fetch(mode === "create" ? "/api/donations" : `/api/donations/${donationId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.fields ?? {});
        setFormError(
          data.fields ? "Please fix the highlighted fields." : (data.error ?? "Something went wrong."),
        );
        return;
      }
      router.push(`/donations/${data.donation.id}`);
      router.refresh();
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  // The date fields depend on the visitor's time zone, so the form renders in the browser only.
  if (!isClient) {
    return <div className="h-[56rem] animate-pulse rounded-2xl bg-surface" aria-hidden />;
  }

  const err = (field: string) => (errors[field] ? "border-danger focus:border-danger" : "");
  const locationError = errors.lat ?? errors.lng;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {formError && <p role="alert" className={errorBoxClass}>{formError}</p>}

      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-forest">The food</h2>

        <div>
          <label htmlFor="foodType" className={labelClass}>Food type</label>
          <select
            id="foodType"
            name="foodType"
            defaultValue={initial?.foodType ?? ""}
            className={`${inputClass} ${err("foodType")}`}
          >
            <option value="" disabled>Choose a food type…</option>
            {FOOD_TYPES.map((type) => (
              <option key={type} value={type}>{FOOD_TYPE_LABELS[type]}</option>
            ))}
          </select>
          <FieldError message={errors.foodType} />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>Description</label>
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={initial?.description ?? ""}
            placeholder="What is it, how is it packed, anything receivers should know?"
            className={`${inputClass} ${err("description")}`}
          />
          <FieldError message={errors.description} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="quantity" className={labelClass}>Quantity</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              defaultValue={initial?.quantity ?? ""}
              className={`${inputClass} ${err("quantity")}`}
            />
            <FieldError message={errors.quantity} />
          </div>
          <div>
            <label htmlFor="unit" className={labelClass}>Unit</label>
            <select
              id="unit"
              name="unit"
              defaultValue={initial?.unit ?? ""}
              className={`${inputClass} ${err("unit")}`}
            >
              <option value="" disabled>Unit…</option>
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
            <FieldError message={errors.unit} />
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-forest">When</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pickupStart" className={labelClass}>Pickup from</label>
            <input
              id="pickupStart"
              name="pickupStart"
              type="datetime-local"
              defaultValue={toLocalInput(initial?.pickupStart)}
              className={`${inputClass} ${err("pickupStart")}`}
            />
            <FieldError message={errors.pickupStart} />
          </div>
          <div>
            <label htmlFor="pickupEnd" className={labelClass}>Pickup until</label>
            <input
              id="pickupEnd"
              name="pickupEnd"
              type="datetime-local"
              defaultValue={toLocalInput(initial?.pickupEnd)}
              className={`${inputClass} ${err("pickupEnd")}`}
            />
            <FieldError message={errors.pickupEnd} />
          </div>
        </div>
        <div>
          <label htmlFor="expiryTime" className={labelClass}>Food expires at</label>
          <input
            id="expiryTime"
            name="expiryTime"
            type="datetime-local"
            defaultValue={toLocalInput(initial?.expiryTime)}
            className={`${inputClass} ${err("expiryTime")}`}
          />
          <p className="mt-1.5 text-xs text-muted">Pickup must end before (or when) the food expires.</p>
          <FieldError message={errors.expiryTime} />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-forest">Where</h2>
        <div>
          <label htmlFor="address" className={labelClass}>Pickup address</label>
          <input
            id="address"
            name="address"
            autoComplete="street-address"
            defaultValue={initial?.address ?? ""}
            className={`${inputClass} ${err("address")}`}
          />
          <FieldError message={errors.address} />
        </div>

        <div className={`rounded-lg bg-surface p-4 ${locationError ? "ring-2 ring-danger/40" : ""}`}>
          <button
            type="button"
            onClick={shareMyLocation}
            disabled={locating}
            className="text-sm font-medium text-forest underline-offset-4 hover:underline disabled:opacity-60"
          >
            {locating ? "Getting your location…" : "📍 Use my current location"}
          </button>
          {locationMessage && <p className="mt-1 text-xs text-muted">{locationMessage}</p>}

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lat" className="mb-1 block text-xs text-muted">Latitude</label>
              <input
                id="lat"
                inputMode="decimal"
                value={coords.lat}
                onChange={(e) => setCoords((c) => ({ ...c, lat: e.target.value }))}
                placeholder="30.0444"
                className={`${inputClass} py-2 text-sm`}
              />
            </div>
            <div>
              <label htmlFor="lng" className="mb-1 block text-xs text-muted">Longitude</label>
              <input
                id="lng"
                inputMode="decimal"
                value={coords.lng}
                onChange={(e) => setCoords((c) => ({ ...c, lng: e.target.value }))}
                placeholder="31.2357"
                className={`${inputClass} py-2 text-sm`}
              />
            </div>
          </div>
          {locationError && (
            <FieldError message="Add the pickup location: use the button or type the coordinates." />
          )}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-forest">Extras <span className="text-sm font-normal text-muted">(optional)</span></h2>
        <div>
          <label htmlFor="imageUrl" className={labelClass}>Image URL</label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            defaultValue={initial?.imageUrl ?? ""}
            placeholder="https://…"
            className={`${inputClass} ${err("imageUrl")}`}
          />
          <FieldError message={errors.imageUrl} />
        </div>
        <div>
          <label htmlFor="notes" className={labelClass}>Notes for the receiver</label>
          <textarea
            id="notes"
            name="notes"
            rows={2}
            defaultValue={initial?.notes ?? ""}
            placeholder="e.g. Ask for Ahmed at the back door."
            className={`${inputClass} ${err("notes")}`}
          />
          <FieldError message={errors.notes} />
        </div>
      </section>

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending
          ? "Saving…"
          : mode === "create"
            ? "Publish donation"
            : "Save changes"}
      </button>
    </form>
  );
}
