"use client";
export default function BulkApproveBar({ count, onApprove }: { count: number; onApprove: () => void }) {
  if (count === 0) return null;
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white shadow-lg rounded-full px-4 py-2 flex items-center gap-3">
      <span className="text-sm">{count} selezionati</span>
      <button onClick={onApprove} className="px-3 py-1 bg-green-600 text-white rounded-full text-sm">Approva selezionati</button>
    </div>
  );
}