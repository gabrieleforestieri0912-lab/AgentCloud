"use client";

import Link from "next/link";
import Image from "next/image";

export default function AuthSkySide() {
  return (
    <div
      className="relative hidden lg:flex lg:w-1/2 min-h-dvh flex-col justify-between p-10 xl:p-14 overflow-hidden select-none"
      style={{
        background:
          "linear-gradient(150deg, #3d8be8 0%, #5ba3f5 35%, #76b7fa 70%, #90c7fc 100%)",
      }}
    >
      {/* Sfumature ambientali per profondità celeste */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 50% at 20% 20%, rgba(255, 255, 255, 0.4) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(255, 255, 255, 0.3) 0%, transparent 60%)",
        }}
      />

      {/* Logo in alto a sinistra */}
      <div className="relative z-10">
        <Link href="/" className="group inline-flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-white/20 p-1.5 backdrop-blur-md shadow-md transition-transform group-hover:scale-105">
            <Image
              src="/agentcloud-transparent.png"
              alt="AgentCloud"
              fill
              className="object-contain p-1 drop-shadow"
              priority
            />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
            AgentCloud
          </span>
        </Link>
      </div>

      {/* Nuvole 3D volumetriche posizionate come nel riferimento visivo */}
      <div className="relative z-10 w-full flex flex-col justify-end">
        {/* Nuvola secondaria più piccola in lontananza */}
        <div className="mb-[-20px] ml-12 opacity-85 animate-float-reverse">
          <svg
            width="220"
            height="140"
            viewBox="0 0 220 140"
            fill="none"
            className="drop-shadow-[0_12px_24px_rgba(20,60,110,0.15)]"
          >
            <defs>
              <radialGradient id="cloudSmallGrad" cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="70%" stopColor="#f0f6fe" />
                <stop offset="100%" stopColor="#d1e4f8" />
              </radialGradient>
            </defs>
            <circle cx="65" cy="95" r="45" fill="url(#cloudSmallGrad)" />
            <circle cx="125" cy="85" r="50" fill="url(#cloudSmallGrad)" />
            <circle cx="165" cy="95" r="35" fill="url(#cloudSmallGrad)" />
            <circle cx="95" cy="55" r="42" fill="url(#cloudSmallGrad)" />
          </svg>
        </div>

        {/* Nuvola grande 3D soffice in primo piano */}
        <div className="w-full max-w-[520px] animate-float-gentle">
          <svg
            viewBox="0 0 520 360"
            fill="none"
            className="w-full h-auto drop-shadow-[0_24px_45px_rgba(25,65,120,0.22)]"
          >
            <defs>
              <radialGradient id="cloudPuffMain" cx="45%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#f3f8ff" />
                <stop offset="100%" stopColor="#cde2f8" />
              </radialGradient>
              <radialGradient id="cloudPuffHighlight" cx="38%" cy="22%" r="60%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#f9fcff" />
                <stop offset="100%" stopColor="#dbeafe" />
              </radialGradient>
              <radialGradient id="cloudPuffSoft" cx="50%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="75%" stopColor="#e8f2fd" />
                <stop offset="100%" stopColor="#bfdbfe" />
              </radialGradient>
              <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            {/* Ombra di base soffusa */}
            <ellipse cx="260" cy="300" rx="200" ry="45" fill="#8cbcf2" opacity="0.45" filter="url(#softGlow)" />

            {/* Cumuli inferiori */}
            <circle cx="130" cy="245" r="80" fill="url(#cloudPuffMain)" />
            <circle cx="240" cy="250" r="95" fill="url(#cloudPuffMain)" />
            <circle cx="360" cy="255" r="82" fill="url(#cloudPuffMain)" />
            <circle cx="430" cy="270" r="60" fill="url(#cloudPuffMain)" />

            {/* Cumuli centrali e superiori */}
            <circle cx="120" cy="180" r="68" fill="url(#cloudPuffHighlight)" />
            <circle cx="210" cy="140" r="88" fill="url(#cloudPuffHighlight)" />
            <circle cx="315" cy="160" r="82" fill="url(#cloudPuffHighlight)" />
            <circle cx="400" cy="210" r="64" fill="url(#cloudPuffHighlight)" />

            {/* Punti di luce brillante in alto */}
            <circle cx="190" cy="115" r="48" fill="#ffffff" opacity="0.95" filter="url(#softGlow)" />
            <circle cx="290" cy="135" r="44" fill="#ffffff" opacity="0.9" filter="url(#softGlow)" />
            <circle cx="110" cy="160" r="38" fill="#ffffff" opacity="0.85" filter="url(#softGlow)" />
          </svg>
        </div>
      </div>
    </div>
  );
}

