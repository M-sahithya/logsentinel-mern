import { Activity, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-mint/20 bg-mint/[0.08] text-mint">
            <ShieldCheck size={21} strokeWidth={1.8} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold tracking-tight text-white">
                LogSentinel
              </span>
              <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                SOC
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Authentication threat monitoring
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-full border border-line bg-panel px-3 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
          </span>
          <span className="text-[11px] font-medium text-slate-300">Monitoring</span>
          <Activity size={13} className="ml-1 text-slate-500" />
        </div>
      </div>
    </header>
  );
}
