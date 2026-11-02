import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DocSidebar from "@/components/docs/DocSidebar";
import { DOC_SECTIONS, DOC_PAGES } from "@/content/docs";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-dvh flex flex-col bg-neutral-950 text-white overflow-x-hidden">
      {/* Background visual atmosphere */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 dark-gradient-main" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 10% 10%, rgba(3,139,254,.15), transparent 30%), radial-gradient(circle at 90% 15%, rgba(168,85,247,.10), transparent 28%), radial-gradient(circle at 50% 85%, rgba(3,139,254,.08), transparent 40%)",
          }}
        />
      </div>

      <Navbar />

      {/* Main container with left sidebar */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl 3xl:max-w-[1720px] flex-1 pt-16 sm:pt-20">
        <DocSidebar sections={DOC_SECTIONS} pages={DOC_PAGES} />
        <main id="docs-content" className="flex-1 min-w-0">
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}

