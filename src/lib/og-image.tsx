import { ImageResponse } from "next/og";

/**
 * Immagine di anteprima (1200×630) per i link condivisi: scura come il sito.
 * ImageResponse non legge le variabili CSS, quindi i colori sono copiati dalla
 * palette in src/app/globals.css (--bg, --bg-2, --txt, --muted, accento).
 */
export const OG_SIZE = { width: 1200, height: 630 };

export function ogImage(title: string, subtitle: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(160deg, #0b0d14 0%, #06070b 70%)",
          color: "#f4f6fb",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 800 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "linear-gradient(135deg, #4f8cff, #22d3ee)",
            }}
          />
          AgentCloud
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 800, lineHeight: 1.08, maxWidth: 1000 }}>
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 30, color: "#98a1b3", maxWidth: 980 }}>
            {subtitle}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            height: 6,
            width: 220,
            borderRadius: 3,
            background: "linear-gradient(90deg, #4f8cff, #22d3ee)",
          }}
        />
      </div>
    ),
    OG_SIZE,
  );
}
