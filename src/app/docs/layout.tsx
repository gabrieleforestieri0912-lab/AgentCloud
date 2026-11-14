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
 <div className="relative min-h-dvh flex flex-col surface-base text-[var(--ink)] overflow-x-hidden">
 {/* Background visual atmosphere */}
 <div className="pointer-events-none fixed inset-0">
 <div className="absolute inset-0 dark-gradient-main" />
 <div className="absolute inset-0 opacity-[0.35] page-aurora" />
 </div>

 <Navbar />

 {/* Main container with left sidebar */}
 <div className="relative z-content mx-auto flex w-full max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] flex-1 pt-16 sm:pt-20">
 <DocSidebar sections={DOC_SECTIONS} pages={DOC_PAGES} />
 <main id="docs-content" className="flex-1 min-w-0">
 {children}
 </main>
 </div>

 <Footer />
 </div>
 );
}

