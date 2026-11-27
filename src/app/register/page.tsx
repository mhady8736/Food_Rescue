// /register: split layout. Left: the pitch. Right: the sign-up form.
import type { Metadata } from "next";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = {
  title: "Join the Movement · Food Rescue",
};

const points = [
  "Donors share surplus food in a few taps.",
  "Receivers reserve it and pick it up nearby.",
  "Less waste, more people fed.",
];

export default function RegisterPage() {
  return (
    <main className="flex flex-1 flex-col lg:flex-row">
      <section className="bg-primary px-8 py-12 text-cream lg:flex lg:w-5/12 lg:flex-col lg:justify-center lg:px-14">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">Food Rescue</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight lg:text-5xl">
          Join the Movement
        </h1>
        <p className="mt-4 max-w-md text-cream/80">
          Good food should feed people, not landfills. Create your account and start rescuing
          food in your neighborhood today.
        </p>
        <ul className="mt-8 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-mint" aria-hidden />
              <span className="text-cream/90">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          <h2 className="text-3xl font-bold text-primary">Create your account</h2>
          <p className="mt-2 mb-8 text-muted">It only takes a minute.</p>
          <RegisterForm />
        </div>
      </section>
    </main>
  );
}
