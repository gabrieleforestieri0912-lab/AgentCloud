"use client";

import { useEffect, useState } from "react";

/** Secondi che scorrono da `since` finché il componente è montato. */
export default function LiveSeconds({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const total = Math.max(0, Math.round((now - since) / 1000));
  return (
    // Fuori dagli annunci: un lettore di schermo leggerebbe ogni secondo.
    <span aria-hidden="true" className="tabular-nums">
      {total < 60 ? `${total}s` : `${Math.floor(total / 60)}m ${String(total % 60).padStart(2, "0")}s`}
    </span>
  );
}
