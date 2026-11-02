/* eslint-disable @next/next/no-img-element */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/90 backdrop-blur-md">
      <div className="flex flex-col items-center gap-4">
        <img
          src="/agentcloud-transparent.png"
          alt="AgentCloud"
          className="h-16 w-16 animate-pulse object-contain drop-shadow-[0_0_24px_rgba(3,139,254,0.4)]"
        />
        <div className="h-1 w-32 overflow-hidden rounded-full bg-neutral-800">
          <div className="h-full w-1/3 animate-[slide_1.2s_ease-in-out_infinite] bg-brand-500 rounded-full" />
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
