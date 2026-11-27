"use client";

// The sign-up form: pick Donor or Receiver, fill the fields, optionally share location.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  errorBoxClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/form-styles";

type SignupRole = "donor" | "receiver";

const roleOptions: { value: SignupRole; title: string; text: string }[] = [
  { value: "donor", title: "Donor", text: "I have surplus food to share" },
  { value: "receiver", title: "Receiver", text: "I collect food for people in need" },
];

type LocationState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; lat: number; lng: number }
  | { kind: "error"; message: string };

export function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState<SignupRole>("donor");
  const [location, setLocation] = useState<LocationState>({ kind: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function shareMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocation({ kind: "error", message: "Your browser doesn't support location." });
      return;
    }
    setLocation({ kind: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setLocation({ kind: "done", lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ kind: "error", message: "Couldn't get your location. You can skip this." }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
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
        setError(data.error ?? "Something went wrong.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <fieldset>
        <legend className={labelClass}>I want to join as</legend>
        <div className="grid grid-cols-2 gap-3">
          {roleOptions.map((option) => {
            const selected = role === option.value;
            return (
              <label
                key={option.value}
                className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                  selected
                    ? "border-forest bg-mint/40"
                    : "border-ink/10 bg-white hover:border-forest/40"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={selected}
                  onChange={() => setRole(option.value)}
                  className="sr-only"
                />
                <span className="block font-heading text-lg font-semibold text-primary">
                  {option.title}
                </span>
                <span className="mt-1 block text-xs text-muted">{option.text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="name" className={labelClass}>Full name</label>
        <input id="name" name="name" required autoComplete="name" className={inputClass} />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className={inputClass}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputClass} />
        </div>
        <div>
          <label htmlFor="address" className={labelClass}>
            Address <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="address" name="address" autoComplete="street-address" className={inputClass} />
        </div>
      </div>

      <div className="rounded-lg bg-surface px-4 py-3">
        <button
          type="button"
          onClick={shareMyLocation}
          disabled={location.kind === "loading"}
          className="text-sm font-medium text-forest underline-offset-4 hover:underline disabled:opacity-60"
        >
          {location.kind === "loading" ? "Getting your location…" : "📍 Use my current location"}
          <span className="font-normal text-muted"> (optional)</span>
        </button>
        {location.kind === "done" && (
          <p className="mt-1 text-xs text-forest">
            Location added ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
          </p>
        )}
        {location.kind === "error" && (
          <p className="mt-1 text-xs text-danger">{location.message}</p>
        )}
      </div>

      {error && <p role="alert" className={errorBoxClass}>{error}</p>}

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Creating your account…" : "Create account"}
      </button>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
