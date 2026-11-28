"use client";

// Change password: current + new. Sends POST /api/profile/password.
import { useState } from "react";
import { errorBoxClass, inputClass, labelClass } from "@/components/form-styles";
import { useI18n } from "@/i18n/client";

export function PasswordForm() {
  const { t, errorText, fieldErrors } = useI18n();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    setErrors({});
    setError(null);
    setDone(false);
    setPending(true);
    const form = new FormData(formEl);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: String(form.get("currentPassword") ?? ""),
          newPassword: String(form.get("newPassword") ?? ""),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fields = fieldErrors(data);
        setErrors(fields);
        if (Object.keys(fields).length === 0) setError(errorText(data));
        return;
      }
      formEl.reset();
      setDone(true);
    } catch {
      setError(t.common.networkError);
    } finally {
      setPending(false);
    }
  }

  const fieldError = (name: string) =>
    errors[name] ? <p className="mt-1.5 text-sm text-danger">{errors[name]}</p> : null;

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="currentPassword" className={labelClass}>{t.profile.currentPassword}</label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            className={inputClass}
          />
          {fieldError("currentPassword")}
        </div>
        <div>
          <label htmlFor="newPassword" className={labelClass}>{t.profile.newPassword}</label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder={t.profile.newPasswordHint}
            className={inputClass}
          />
          {fieldError("newPassword")}
        </div>
      </div>

      {error && <p role="alert" className={errorBoxClass}>{error}</p>}
      {done && <p role="status" className="rounded-lg bg-mint/50 px-4 py-3 text-sm text-primary">{t.profile.passwordChanged}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-forest/30 px-5 py-2.5 font-semibold text-forest hover:bg-surface disabled:opacity-60"
      >
        {pending ? t.profile.changing : t.profile.changePassword}
      </button>
    </form>
  );
}
