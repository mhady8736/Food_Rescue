"use client";

// Add / edit donation form. Shows each server validation error (translated) under its field.
// Photo: chosen with <PhotoPicker>. New donation = one multipart request (fields + photo).
// Edit = PATCH the fields, then upload / remove the photo (PUT / DELETE …/photo).
import { Camera, Clock, Crosshair, MapPin, Utensils } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  errorBoxClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/form-styles";
import { LocationPickerLazy } from "@/components/map/MapLoaders";
import { type PhotoChoice, PhotoPicker } from "@/components/PhotoPicker";
import { card } from "@/components/ui/styles";
import { useIsClient } from "@/components/useIsClient";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/core";
import { FOOD_TYPES, UNITS } from "@/lib/donation-rules";

export type DonationFormValues = {
  foodType: string;
  description: string;
  quantity: number;
  unit: string;
  imageFile: string | null; // the saved photo, if any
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
  const { t, f, errorText, fieldErrors } = useI18n();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [coords, setCoords] = useState({
    lat: initial ? String(initial.lat) : "",
    lng: initial ? String(initial.lng) : "",
  });
  const [photo, setPhoto] = useState<PhotoChoice>({ kind: "keep" });
  const [foodType, setFoodType] = useState(initial?.foodType ?? "");
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);

  function shareMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocationMessage(t.donationForm.locationUnsupported);
      return;
    }
    setLocating(true);
    setLocationMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) });
        setLocating(false);
        setLocationMessage(t.donationForm.locationAdded);
      },
      () => {
        setLocating(false);
        setLocationMessage(t.donationForm.locationFailed);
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
      pickupStart: fromLocalInput(text("pickupStart")),
      pickupEnd: fromLocalInput(text("pickupEnd")),
      expiryTime: fromLocalInput(text("expiryTime")),
      address: text("address"),
      lat: number(coords.lat),
      lng: number(coords.lng),
      notes: text("notes"),
    };

    try {
      let res: Response;
      if (mode === "create" && photo.kind === "file") {
        // One request: the fields (as JSON) and the photo together.
        const multipart = new FormData();
        multipart.append("data", JSON.stringify(body));
        multipart.append("photo", photo.file);
        res = await fetch("/api/donations", { method: "POST", body: multipart });
      } else {
        res = await fetch(mode === "create" ? "/api/donations" : `/api/donations/${donationId}`, {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(fieldErrors(data));
        setFormError(data.fields ? t.donationForm.fixFields : errorText(data));
        return;
      }

      // Edit: now apply the photo change.
      if (mode === "edit" && photo.kind !== "keep") {
        let photoRes: Response;
        if (photo.kind === "file") {
          const multipart = new FormData();
          multipart.append("photo", photo.file);
          photoRes = await fetch(`/api/donations/${donationId}/photo`, { method: "PUT", body: multipart });
        } else {
          photoRes = await fetch(`/api/donations/${donationId}/photo`, { method: "DELETE" });
        }
        if (!photoRes.ok) {
          const photoData = await photoRes.json().catch(() => ({}));
          setErrors(fieldErrors(photoData));
          setFormError(fmt(t.donationForm.photoNotSaved, { error: errorText(photoData) }));
          router.refresh();
          return;
        }
      }
      // New donation: success screen. Edit: back to the donation.
      router.push(
        mode === "create" ? `/success?type=donation&id=${data.donation.id}` : `/donations/${data.donation.id}`,
      );
      router.refresh();
    } catch {
      setFormError(t.common.networkError);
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
  // The map pin follows the two coordinate fields (when they hold valid numbers).
  const pinLat = Number(coords.lat);
  const pinLng = Number(coords.lng);
  const pin =
    coords.lat.trim() !== "" && coords.lng.trim() !== "" && Number.isFinite(pinLat) && Number.isFinite(pinLng) &&
    Math.abs(pinLat) <= 90 && Math.abs(pinLng) <= 180
      ? { lat: pinLat, lng: pinLng }
      : null;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {formError && <p role="alert" className={errorBoxClass}>{formError}</p>}

      <section className={`${card} space-y-5 p-5 sm:p-6`}>
        <h2 className="flex items-center gap-3 text-lg font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/60 text-primary">
            <Utensils className="h-5 w-5" aria-hidden />
          </span>
          {t.donationForm.sectionFood}
        </h2>

        <div>
          <label htmlFor="foodType" className={labelClass}>{t.donationForm.foodType}</label>
          <select
            id="foodType"
            name="foodType"
            defaultValue={initial?.foodType ?? ""}
            onChange={(e) => setFoodType(e.target.value)}
            className={`${inputClass} ${err("foodType")}`}
          >
            <option value="" disabled>{t.donationForm.chooseFoodType}</option>
            {FOOD_TYPES.map((type) => (
              <option key={type} value={type}>{f.food(type)}</option>
            ))}
          </select>
          <FieldError message={errors.foodType} />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>{t.donationForm.description}</label>
          <textarea
            id="description"
            dir="auto"
            name="description"
            rows={3}
            defaultValue={initial?.description ?? ""}
            placeholder={t.donationForm.descriptionPlaceholder}
            className={`${inputClass} ${err("description")}`}
          />
          <FieldError message={errors.description} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="quantity" className={labelClass}>{t.donationForm.quantity}</label>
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
            <label htmlFor="unit" className={labelClass}>{t.donationForm.unit}</label>
            <select
              id="unit"
              name="unit"
              defaultValue={initial?.unit ?? ""}
              className={`${inputClass} ${err("unit")}`}
            >
              <option value="" disabled>{t.donationForm.chooseUnit}</option>
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>{f.unitName(unit)}</option>
              ))}
            </select>
            <FieldError message={errors.unit} />
          </div>
        </div>
      </section>

      <section className={`${card} space-y-5 p-5 sm:p-6`}>
        <h2 className="flex items-center gap-3 text-lg font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/60 text-primary">
            <Clock className="h-5 w-5" aria-hidden />
          </span>
          {t.donationForm.sectionWhen}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pickupStart" className={labelClass}>{t.donationForm.pickupFrom}</label>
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
            <label htmlFor="pickupEnd" className={labelClass}>{t.donationForm.pickupUntil}</label>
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
          <label htmlFor="expiryTime" className={labelClass}>{t.donationForm.expiresAt}</label>
          <input
            id="expiryTime"
            name="expiryTime"
            type="datetime-local"
            defaultValue={toLocalInput(initial?.expiryTime)}
            className={`${inputClass} ${err("expiryTime")}`}
          />
          <p className="mt-1.5 text-xs text-muted">{t.donationForm.timeHint}</p>
          <FieldError message={errors.expiryTime} />
        </div>
      </section>

      <section className={`${card} space-y-5 p-5 sm:p-6`}>
        <h2 className="flex items-center gap-3 text-lg font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/60 text-primary">
            <MapPin className="h-5 w-5" aria-hidden />
          </span>
          {t.donationForm.sectionWhere}
        </h2>
        <div>
          <label htmlFor="address" className={labelClass}>{t.donationForm.pickupAddress}</label>
          <input
            id="address"
            name="address"
            autoComplete="street-address"
            defaultValue={initial?.address ?? ""}
            className={`${inputClass} ${err("address")}`}
          />
          <FieldError message={errors.address} />
        </div>

        <div className={`rounded-xl border border-line bg-cream p-4 ${locationError ? "ring-2 ring-danger/40" : ""}`}>
          <button
            type="button"
            onClick={shareMyLocation}
            disabled={locating}
            className="text-start text-sm font-medium text-forest underline-offset-4 hover:underline disabled:opacity-60"
          >
            <Crosshair className="me-1.5 inline h-4 w-4 align-[-3px]" aria-hidden />
            {locating ? t.donationForm.gettingLocation : t.donationForm.useLocation}
          </button>
          {locationMessage && <p className="mt-1 text-xs text-muted">{locationMessage}</p>}

          <p className="mt-3 text-xs text-muted">{t.map.pickHint}</p>
          <div className="mt-2 h-60 overflow-hidden rounded-lg border border-ink/10 sm:h-72">
            <LocationPickerLazy
              value={pin}
              onChange={(p) => {
                setCoords({ lat: String(p.lat), lng: String(p.lng) });
                setLocationMessage(null);
              }}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lat" className="mb-1 block text-xs text-muted">{t.donationForm.latitude}</label>
              <input
                id="lat"
                dir="ltr"
                inputMode="decimal"
                value={coords.lat}
                onChange={(e) => setCoords((c) => ({ ...c, lat: e.target.value }))}
                placeholder="30.0444"
                className={`${inputClass} py-2 text-sm`}
              />
            </div>
            <div>
              <label htmlFor="lng" className="mb-1 block text-xs text-muted">{t.donationForm.longitude}</label>
              <input
                id="lng"
                dir="ltr"
                inputMode="decimal"
                value={coords.lng}
                onChange={(e) => setCoords((c) => ({ ...c, lng: e.target.value }))}
                placeholder="31.2357"
                className={`${inputClass} py-2 text-sm`}
              />
            </div>
          </div>
          {locationError && <FieldError message={t.donationForm.locationRequired} />}
        </div>
      </section>

      <section className={`${card} space-y-5 p-5 sm:p-6`}>
        <h2 className="flex items-center gap-3 text-lg font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/60 text-primary">
            <Camera className="h-5 w-5" aria-hidden />
          </span>
          {t.donationForm.sectionExtras} <span className="text-sm font-normal text-muted">{t.common.optional}</span>
        </h2>
        <PhotoPicker
          existing={initial?.imageFile ?? null}
          foodType={foodType}
          value={photo}
          onChange={(choice) => {
            setPhoto(choice);
            setErrors((e) => ({ ...e, photo: "" }));
          }}
          serverError={errors.photo || undefined}
        />
        <div>
          <label htmlFor="notes" className={labelClass}>{t.donationForm.notes}</label>
          <textarea
            id="notes"
            dir="auto"
            name="notes"
            rows={2}
            defaultValue={initial?.notes ?? ""}
            placeholder={t.donationForm.notesPlaceholder}
            className={`${inputClass} ${err("notes")}`}
          />
          <FieldError message={errors.notes} />
        </div>
      </section>

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? t.donationForm.saving : mode === "create" ? t.donationForm.publish : t.donationForm.save}
      </button>
    </form>
  );
}
