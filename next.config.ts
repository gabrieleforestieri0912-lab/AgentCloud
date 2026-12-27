import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  // Il motore video è letto da disco e copiato nella sandbox: nessun import lo
  // collega alle route, quindi va incluso a mano.
  outputFileTracingIncludes: {
    "/api/chat": ["./src/lib/video/kit/**/*"],
    "/api/agent/run": ["./src/lib/video/kit/**/*"],
  },
  // Ha un modulo nativo facoltativo che il bundler non sa includere.
  serverExternalPackages: ["ssh2"],
  // Adozione sicura dei default durante gli upgrade guidati di Next.js
  // (impostato dal flusso `next upgrade --agent=security`).
  experimental: {
    agentUpgrade: "security",
    // Le pagine dinamiche (dashboard) restano nella cache del browser per
    // 30 secondi: tornare su una sezione appena vista è immediato invece di
    // rifare tutto il rendering sul server. Dopo un'azione che cambia i dati
    // (redirect o router.refresh) la pagina si aggiorna comunque.
    staleTimes: {
      dynamic: 30,
    },
  },
  images: {
    // Su Cloudflare Workers (OpenNext) l'ottimizzazione immagini di Next
    // girerebbe nel Worker: ogni `/_next/image` brucia CPU di ridimensionamento
    // sul piano free (limite 10 ms) e causa il 1102. Serviamo le immagini
    // originali: la resa visiva è identica e gli host listati sotto sono tutti
    // già ottimizzati alla fonte.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async redirects() {
    return [
      // La pagina "generale" /install è stata eliminata: le informazioni di
      // ogni client stanno nella sua pagina dedicata. I vecchi link finiscono
      // sull'indice "App ed estensioni" invece di diventare un 404.
      { source: "/install", destination: "/apps", permanent: true },
      // Redirect di cortesia per documentazione
      { source: "/documentation", destination: "/docs", permanent: true },
      { source: "/documentation/:path*", destination: "/docs/:path*", permanent: true },
      // I prezzi hanno una pagina dedicata su /plans (card, confronto completo,
      // domande). /pricing era un redirect permanente verso /#pricing e i
      // browser lo memorizzano: per questo la pagina nuova non usa quel path.
      // Redirect temporaneo, così si potrà cambiare senza cache di mezzo.
      { source: "/pricing", destination: "/plans", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Pagina di consenso: il pulsante non deve poter essere cliccato con
        // l'inganno dentro l'iframe di un altro sito.
        source: "/connect/:path*",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }],
      },
      {
        // Il pannello dell'app Shopify gira in un iframe dell'amministratore:
        // solo l'admin Shopify (e il negozio stesso) può incapsularlo.
        // Solo `frame-ancestors`: non limitiamo gli script, altrimenti
        // bloccherei l'idratazione di Next.js.
        source: "/shopify",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors https://admin.shopify.com https://*.myshopify.com",
          },
        ],
      },
      {
        source: "/shopify/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors https://admin.shopify.com https://*.myshopify.com",
          },
        ],
      },
    ];
  },
};

export default nextConfig;