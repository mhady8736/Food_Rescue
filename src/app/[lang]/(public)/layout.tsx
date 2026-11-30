// Public pages (landing, browse, donation details, impact, profiles, login, register):
// the top navbar and the footer.
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function PublicLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <Navbar />
      {/* "Skip to content" in the navbar jumps here. */}
      <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children}
      </div>
      <Footer />
    </>
  );
}
