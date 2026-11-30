"use client";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function AgentSettingsPage() {
  const params = useParams();
  const slug = String(params?.slug ?? "");
  const [budget, setBudget] = useState("100");
  const [autonomous, setAutonomous] = useState(false);
  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Impostazioni agente: {slug}</h1>
      <label className="flex items-center gap-2 mb-4">
        <input type="checkbox" checked={autonomous} onChange={(e) => setAutonomous(e.target.checked)} />
        Modalità autonoma
      </label>
      <label className="block mb-4">Budget max per turno (crediti)
        <input className="border rounded p-2 w-full mt-1" value={budget} onChange={(e) => setBudget(e.target.value)} />
      </label>
      <button className="px-4 py-2 bg-blue-600 text-white rounded">Salva</button>
    </main>
  );
}