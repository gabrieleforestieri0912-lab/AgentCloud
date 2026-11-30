"use client";
import { useState } from "react";
import { killDict, getKillLocale } from "@/lib/i18n/killswitch";

export default function KillSwitch() {
  const [armed, setArmed] = useState(true);
  const t = killDict[getKillLocale()];
  return (
    <button
      onClick={() => setArmed((a) => !a)}
      className={`px-3 py-1.5 rounded-full text-sm font-bold ${armed ? "bg-red-600 text-white" : "bg-gray-300 text-gray-700"}`}
      title={t.title}
    >
      {armed ? t.arm : t.resume}
    </button>
  );
}