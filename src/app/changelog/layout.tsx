import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ChangelogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-dvh flex flex-col bg-neutral-950 text-white overflow-x-hidden">
      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 dark-gradient-main" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 15%, rgba(3,139,254,.15), transparent 32%), radial-gradient(circle at 80% 20%, rgba(168,85,247,.12), transparent 30%), radial-gradient(circle at 50% 90%, rgba(3,139,254,.08), transparent 42%)",
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-20">
        {children}
      </main>

      <Footer />
    </div>
  );
}

