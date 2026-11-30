"use client";
export default function PlanBadge({ plan = "Free" }: { plan?: string }) {
  return (
    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-gray-200 text-gray-800">
      {plan}
    </span>
  );
}