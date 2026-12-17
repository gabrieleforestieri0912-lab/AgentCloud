"use client";

/**
 * Globo a punti dei visitatori: terre emerse come trama di puntini, città
 * con visite come punti colorati (grandi quanto le visite), e un'onda che si
 * allarga dove arriva una visita nuova. Si trascina per ruotarlo; da solo
 * gira piano, fermo con "riduci movimento".
 */
import { useEffect, useRef } from "react";
import { LAND_BITS, LAND_POINTS } from "@/lib/globe-land";
import type { City } from "@/lib/site-visits";

export type Ping = { id: number; lat: number; lon: number; at: number };

const RAD = Math.PI / 180;
const PING_MS = 1800;
const SPIN_DEG_PER_S = 3.5;

let landCache: Float32Array | null = null;
/** Coppie (lat, lon) in radianti dei punti di terraferma. */
function landPoints(): Float32Array {
  if (landCache) return landCache;
  const bin = atob(LAND_BITS);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const out: number[] = [];
  for (let i = 0; i < LAND_POINTS; i++) {
    if (!(bin.charCodeAt(i >> 3) & (1 << (i & 7)))) continue;
    const y = 1 - ((i + 0.5) * 2) / LAND_POINTS;
    let lon = (golden * i) % (2 * Math.PI);
    if (lon > Math.PI) lon -= 2 * Math.PI;
    out.push(Math.asin(y), lon);
  }
  landCache = new Float32Array(out);
  return landCache;
}

/** Centro iniziale: la media pesata delle città, così si apre sul pubblico vero. */
function centerOf(cities: City[]): [number, number] {
  // Senza visite: Europa e Mediterraneo.
  if (cities.length === 0) return [12, 34];
  const sum = cities.reduce((s, c) => s + c.weight, 0) || 1;
  const lon = cities.reduce((s, c) => s + c.lon * c.weight, 0) / sum;
  const lat = cities.reduce((s, c) => s + c.lat * c.weight, 0) / sum;
  return [lon, Math.max(-40, Math.min(40, lat * 0.85))];
}

export default function Globe({
  cities,
  pings,
  accent,
  label,
  className,
}: {
  cities: City[];
  pings: Ping[];
  /** Colore delle città e delle onde. */
  accent: string;
  label: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pingsRef = useRef(pings);
  const citiesRef = useRef(cities);
  const view = useRef<{ lon: number; lat: number } | null>(null);
  const dirty = useRef(true);
  /** Le città arrivano spesso dopo il primo disegno: allora si centra una volta su di loro. */
  const centered = useRef(false);

  useEffect(() => {
    pingsRef.current = pings;
    citiesRef.current = cities;
    if (!centered.current && cities.length > 0 && view.current) {
      const [lon, lat] = centerOf(cities);
      view.current = { lon, lat };
      centered.current = true;
    }
    dirty.current = true;
  }, [pings, cities]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const land = landPoints();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!view.current) {
      const [lon, lat] = centerOf(citiesRef.current);
      view.current = { lon, lat };
      centered.current = citiesRef.current.length > 0;
    }

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty.current = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Trascinamento: un pixel sposta il globo in proporzione al raggio.
    let drag: { x: number; y: number; lon: number; lat: number } | null = null;
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, lon: view.current!.lon, lat: view.current!.lat };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const k = 180 / Math.PI / (Math.min(w, h) / 2);
      view.current = {
        lon: drag.lon - (e.clientX - drag.x) * k,
        lat: Math.max(-60, Math.min(60, drag.lat + (e.clientY - drag.y) * k)),
      };
      dirty.current = true;
    };
    const up = () => {
      drag = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const draw = (now: number) => {
      const r = Math.min(w, h) / 2 - 2;
      const cx = w / 2;
      const cy = h / 2;
      const l0 = view.current!.lon * RAD;
      const p0 = view.current!.lat * RAD;
      const sp0 = Math.sin(p0);
      const cp0 = Math.cos(p0);
      const project = (lat: number, lon: number): [number, number, number] => {
        const cl = Math.cos(lat);
        const sl = Math.sin(lat);
        const d = lon - l0;
        const cd = Math.cos(d);
        return [cx + r * cl * Math.sin(d), cy - r * (cp0 * sl - sp0 * cl * cd), sp0 * sl + cp0 * cl * cd];
      };

      ctx.clearRect(0, 0, w, h);
      // Tema letto a ogni disegno: cambia senza ricaricare la pagina.
      const dark = document.documentElement.classList.contains("dark");
      // Sfera: un velo appena più chiaro in alto a sinistra, bordo sottile.
      const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
      g.addColorStop(0, dark ? "rgba(38,44,58,1)" : "rgba(255,255,255,1)");
      g.addColorStop(1, dark ? "rgba(14,17,24,1)" : "rgba(228,231,237,1)");
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = dark ? "rgba(120,160,255,0.22)" : "rgba(24,24,27,0.10)";
      ctx.stroke();

      // Terre: più piccole e chiare verso il bordo, per dare profondità.
      const dot = Math.max(0.9, r * 0.0105);
      ctx.fillStyle = dark ? "rgb(170,182,205)" : "rgb(63,63,70)";
      for (let i = 0; i < land.length; i += 2) {
        const [x, y, z] = project(land[i], land[i + 1]);
        if (z <= 0.02) continue;
        ctx.globalAlpha = 0.16 + 0.5 * z;
        ctx.beginPath();
        ctx.arc(x, y, dot * (0.55 + 0.45 * z), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Città: area proporzionale alle visite.
      const maxW = Math.max(...citiesRef.current.map((c) => c.weight), 1);
      for (const c of citiesRef.current) {
        const [x, y, z] = project(c.lat * RAD, c.lon * RAD);
        if (z <= 0) continue;
        const rad = Math.max(1.75, r * 0.034 * Math.sqrt(c.weight / maxW));
        ctx.globalAlpha = 0.14 * z;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(x, y, rad * 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, 0.35 + z);
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = dark ? "rgba(14,17,24,0.9)" : "rgba(255,255,255,0.9)";
        ctx.stroke();
      }

      // Visite appena arrivate: un'onda che si allarga e svanisce.
      for (const p of pingsRef.current) {
        const t = (now - p.at) / PING_MS;
        if (t < 0 || t > 1) continue;
        const [x, y, z] = project(p.lat * RAD, p.lon * RAD);
        if (z <= 0) continue;
        ctx.globalAlpha = (1 - t) * z;
        ctx.lineWidth = 2;
        ctx.strokeStyle = accent;
        ctx.beginPath();
        ctx.arc(x, y, 4 + t * r * 0.16, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (!reduce && !drag) {
        view.current!.lon -= (SPIN_DEG_PER_S * dt) / 1000;
        dirty.current = true;
      }
      const wall = Date.now();
      const pinging = pingsRef.current.some((p) => wall - p.at < PING_MS);
      if (dirty.current || pinging) {
        draw(wall);
        dirty.current = false;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [accent]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={`cursor-grab touch-pan-y select-none active:cursor-grabbing ${className ?? ""}`}
    />
  );
}
