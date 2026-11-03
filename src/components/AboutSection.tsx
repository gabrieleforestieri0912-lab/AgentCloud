import Image from "next/image";
import Link from "next/link";
import BrandIcon from "@/components/BrandIcon";
import { BRANDS } from "@/lib/brands";

/**
 * Sezione "Chi siamo" — i tre fondatori.
 *
 * Vive in un componente dedicato perché è usata in due posti: la landing
 * (`/#chi-siamo`) e la waitlist. I ruoli arrivano dal dizionario (tutte
 * e cinque le lingue): in pagina restano solo foto, nome e ruolo — niente
 * descrizioni, la scheda resta essenziale e identica in ogni lingua.
 * L'id `chi-siamo` è l'ancora a cui punta la voce "Chi siamo" del menu account.
 */
export type AboutLabels = {
  badge: string;
  title: string;
  sub: string;
  gabRole: string;
  alleRole: string;
  matteoRole: string;
  photosNote: string;
  photosLink: string;
};

const FOUNDERS = [
  {
    name: "Gabriele Forestieri",
    img: "/founders/gabriele_forestieri.jpg",
    roleKey: "gabRole" as const,
    instagram: "https://www.instagram.com/gabrieleforestieri_/",
  },
  {
    name: "Alle Cerchiari",
    img: "/founders/alle_cerchiari.jpeg",
    roleKey: "alleRole" as const,
    instagram: "https://www.instagram.com/_allespy_/",
  },
  {
    name: "Matteo Parubi",
    img: "/founders/matteo_parubi.jpeg",
    roleKey: "matteoRole" as const,
    instagram: "https://www.instagram.com/matteo.parubi/",
  },
];

export default function AboutSection({ labels }: { labels: AboutLabels }) {
  return (
    <section
      id="chi-siamo"
      className="relative z-10 mx-auto max-w-6xl 3xl:max-w-420 4xl:max-w-460 scroll-mt-28 px-4 py-10 sm:px-6 3xl:px-8 3xl:py-16"
    >
      <div className="mx-auto max-w-3xl 3xl:max-w-4xl text-center">
        <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs 3xl:text-sm font-semibold tracking-widest text-neutral-400">
          {labels.badge}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl 3xl:text-4xl">
          {labels.title}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl 3xl:max-w-3xl text-sm 3xl:text-base leading-relaxed text-neutral-400">
          {labels.sub}
        </p>
      </div>
      <div className="mt-8 3xl:mt-10 grid gap-6 3xl:gap-8 sm:grid-cols-3">
        {FOUNDERS.map((m) => (
          <div
            key={m.name}
            className="group rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur"
          >
            <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full border border-white/10 bg-neutral-800">
              <Image src={m.img} alt={m.name} fill sizes="96px" className="object-cover" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">{m.name}</h3>
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-brand-300">{labels[m.roleKey]}</p>
            <a
              href={m.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram di ${m.name}`}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:bg-white/10 hover:text-white"
            >
              <BrandIcon brand={BRANDS.instagram} size={16} color="currentColor" /> Instagram
            </a>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-neutral-500">
        {labels.photosNote}{" "}
        <Link href="/about" className="font-semibold text-brand-400 hover:text-brand-300">
          {labels.photosLink}
        </Link>
        .
      </p>
    </section>
  );
}
