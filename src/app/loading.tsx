export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950">
      <div className="flex flex-col items-center gap-4">
        <img
          src="/favicon.png"
          alt="AgentCloud"
          className="w-16 h-16 animate-pulse"
        />
        <div className="h-1 w-32 overflow-hidden rounded-full bg-neutral-800">
          <div className="h-full w-1/3 animate-[slide_1.2s_ease-in-out_infinite] bg-brand-500" />
        </div>
      </div>
      <style>{`
        @keyframes slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
}