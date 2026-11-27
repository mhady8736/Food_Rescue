// /login: a simple centered card with the login form.
import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Log in · Food Rescue",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl bg-surface p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-bold text-primary">Welcome back</h1>
        <p className="mt-2 mb-8 text-muted">Log in to keep rescuing food.</p>
        <LoginForm />
      </div>
    </main>
  );
}
