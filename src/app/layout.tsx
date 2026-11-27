import type { Metadata } from "next";
import "@fontsource-variable/outfit";
import "@fontsource-variable/lexend";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Food Rescue",
  description:
    "Connecting surplus food with people who need it, so less food goes to waste.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-cream font-sans text-ink">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
