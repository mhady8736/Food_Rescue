"use client";

// The sign-up form: pick Donor or Receiver, fill the fields, optionally share location.
import { CircleCheck, Crosshair, HandHeart, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  errorBoxClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/form-styles";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/core";

type SignupRole = "donor" | "receiver";

type LocationState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; lat: number; lng: number }
  | { kind: "error"; message: string };

export function RegisterForm() {
  const router = useRouter();
  const { t, errorText, fieldErrors } = useI18n();
  const [role, setRole] = useState<SignupRole>("donor");
  const [location, setLocation] = useState<LocationState>({ kind: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  const roleOptions: { value: SignupRole; title: string; text: string }[] = [
    { value: "donor", title: t.register.donorTitle, text: t.register.donorText },
    { value: "receiver", title: t.register.receiverTitle, text: t.register.receiverText },
  ];

  function shareMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocation({ kind: "error", message: t.register.locationUnsupported });
      return;
    }
    setLocation({ kind: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ kind: "done", lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ kind: "error", message: t.register.locationFailed }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setErrors({});
    setPending(true);

    const form = new FormData(event.currentTarget);
    const optional = (key: string) => {
      const value = String(form.get(key) ?? "").trim();
      return value === "" ? undefined : value;
    };

    const body = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      role,
      phone: optional("phone"),
      address: optional("address"),
      ...(location.kind === "done" ? { lat: location.lat, lng: location.lng } : {}),
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(errorText(data));
        setErrors(fieldErrors(data));
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(t.common.networkError);
    } finally {
      setPending(false);
    }
  }

  const fieldError = (name: string) =>
    errors[name] ? <p className="mt-1.5 text-sm text-danger">{errors[name]}</p> : null;

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <fieldset>
        <legend className={labelClass}>{t.register.joinAs}</legend>
        <div className="grid grid-cols-2 gap-3">
          {roleOptions.map((option) => {
            const selected = role === option.value;
            return (
              <label
                key={option.value}
                className={`relative cursor-pointer rounded-2xl border-2 p-4 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-mint ${
                  selected ? "border-forest bg-mint/40" : "border-line bg-white hover:border-forest/40"
                }`}
              >
                {selected && <CircleCheck className="absolute end-3 top-3 h-5 w-5 text-forest" aria-hidden />}
                <span className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${selected ? "bg-forest text-mint" : "bg-mint/60 text-primary"}`}>
                  {option.value === "donor" ? <HandHeart className="h-5 w-5" aria-hidden /> : <Users className="h-5 w-5" aria-hidden />}
                </span>
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={selected}
                  onChange={() => setRole(option.value)}
                  className="sr-only"
                />
                <span className="block font-heading text-lg font-semibold text-primary">{option.title}</span>
                <span className="mt-1 block text-xs text-muted">{option.text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="name" className={labelClass}>{t.register.fullName}</label>
        <input id="name" name="name" required autoComplete="name" className={inputClass} />
        {fieldError("name")}
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>{t.register.email}</label>
        <input id="email" name="email" type="email" dir="ltr" required autoComplete="email" className={inputClass} />
        {fieldError("email")}
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>{t.register.password}</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder={t.register.passwordHint}
          className={inputClass}
        />
        {fieldError("password")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className={labelClass}>
            {t.register.phone} <span className="font-normal text-muted">{t.common.optional}</span>
          </label>
          <input id="phone" name="phone" type="tel" dir="ltr" autoComplete="tel" className={inputClass} />
          {fieldError("phone")}
        </div>
        <div>
          <label htmlFor="address" className={labelClass}>
            {t.register.address} <span className="font-normal text-muted">{t.common.optional}</span>
          </label>
          <input id="address" name="address" autoComplete="street-address" className={inputClass} />
          {fieldError("address")}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-cream px-4 py-3">
        <button
          type="button"
          onClick={shareMyLocation}
          disabled={location.kind === "loading"}
          className="text-start text-sm font-medium text-forest underline-offset-4 hover:underline disabled:opacity-60"
        >
          <Crosshair className="me-1.5 inline h-4 w-4 align-[-3px]" aria-hidden />
          {location.kind === "loading" ? t.register.gettingLocation : t.register.useLocation}
          <span className="font-normal text-muted"> {t.common.optional}</span>
        </button>
        {location.kind === "done" && (
          <p className="mt-1 text-xs text-forest">
            {fmt(t.register.locationAdded, {
              lat: location.lat.toFixed(4),
              lng: location.lng.toFixed(4),
            })}
          </p>
        )}
        {location.kind === "error" && <p className="mt-1 text-xs text-danger">{location.message}</p>}
      </div>

      {error && <p role="alert" className={errorBoxClass}>{error}</p>}

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? t.register.submitting : t.register.submit}
      </button>

      <p className="text-center text-sm text-muted">
        {t.register.haveAccount}{" "}
        <Link href="/login" className="font-medium text-forest hover:underline">
          {t.register.logIn}
        </Link>
      </p>
    </form>
  );
}
