export default function StatCard({ title, value, note, icon: Icon, tone = "mint" }) {
  const tones = {
    mint: "text-mint bg-mint/[0.08] border-mint/10",
    red: "text-rose-400 bg-rose-400/[0.08] border-rose-400/10",
    amber: "text-amber-300 bg-amber-300/[0.08] border-amber-300/10",
    blue: "text-sky-300 bg-sky-300/[0.08] border-sky-300/10"
  };

  return (
    <article className="panel-card group relative overflow-hidden p-5">
      <div className="absolute -right-7 -top-8 h-24 w-24 rounded-full bg-white/[0.015] blur-2xl transition group-hover:bg-white/[0.04]" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">{title}</p>
          <p className="mt-3 font-mono text-[28px] font-semibold leading-none tracking-tight text-white">
            {value}
          </p>
          <p className="mt-3 text-[11px] text-slate-500">{note}</p>
        </div>
        <div className={`rounded-xl border p-2.5 ${tones[tone]}`}>
          <Icon size={17} strokeWidth={1.8} />
        </div>
      </div>
    </article>
  );
}
