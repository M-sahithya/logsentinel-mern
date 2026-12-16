import { AlertTriangle, ArrowUpRight, Clock3, Eye, Trash2 } from "lucide-react";

const riskStyles = {
  Low: "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300",
  Medium: "border-amber-300/20 bg-amber-300/[0.08] text-amber-200",
  High: "border-orange-400/20 bg-orange-400/[0.08] text-orange-300",
  Critical: "border-rose-400/20 bg-rose-400/[0.08] text-rose-300"
};

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

export default function ReportsTable({
  reports,
  loading,
  onView,
  onDelete,
  deletingId
}) {
  return (
    <section className="panel-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Recent reports</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Latest authentication log analyses
          </p>
        </div>
        <span className="rounded-md border border-line px-2 py-1 font-mono text-[10px] text-slate-400">
          {reports.length.toString().padStart(2, "0")} REPORTS
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-400">
          <span className="loader-dot" /> Loading reports
        </div>
      ) : reports.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-14 text-center">
          <div className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white/[0.02] text-slate-500">
            <AlertTriangle size={18} />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-300">No reports yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Submit an authentication log to see your first analysis.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[790px] text-left">
              <thead>
                <tr className="border-b border-line/80 bg-white/[0.015] text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  <th className="px-6 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Risk level</th>
                  <th className="px-4 py-3 text-right font-medium">Failed</th>
                  <th className="px-4 py-3 text-right font-medium">Suspicious IPs</th>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {reports.map((report) => (
                  <tr key={report._id} className="table-row">
                    <td className="max-w-[220px] px-6 py-4">
                      <p className="truncate text-xs font-medium text-slate-200">{report.sourceName}</p>
                      <p className="mt-1 font-mono text-[10px] text-slate-600">
                        {report.totalLines ?? 0} parsed lines
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`risk-badge ${riskStyles[report.riskLevel] || riskStyles.Low}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {report.riskLevel}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs text-slate-300">
                      {report.failedAttempts ?? 0}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-xs text-slate-300">
                      {report.uniqueSuspiciousIPs?.length ?? 0}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-[11px] text-slate-500">
                      {formatDate(report.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1.5">
                        <button className="icon-button" title="View details" onClick={() => onView(report)}>
                          <Eye size={14} />
                        </button>
                        <button
                          className="icon-button danger"
                          title="Delete report"
                          disabled={deletingId === report._id}
                          onClick={() => onDelete(report)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-line/60 md:hidden">
            {reports.map((report) => (
              <article key={report._id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-200">{report.sourceName}</p>
                    <p className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500">
                      <Clock3 size={11} /> {formatDate(report.createdAt)}
                    </p>
                  </div>
                  <span className={`risk-badge shrink-0 ${riskStyles[report.riskLevel] || riskStyles.Low}`}>
                    {report.riskLevel}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex gap-4 text-[11px] text-slate-400">
                    <span><b className="font-mono text-slate-200">{report.failedAttempts ?? 0}</b> failed</span>
                    <span><b className="font-mono text-slate-200">{report.uniqueSuspiciousIPs?.length ?? 0}</b> IPs</span>
                  </div>
                  <div className="flex gap-1">
                    <button className="icon-button" title="View details" onClick={() => onView(report)}>
                      <ArrowUpRight size={14} />
                    </button>
                    <button
                      className="icon-button danger"
                      title="Delete report"
                      disabled={deletingId === report._id}
                      onClick={() => onDelete(report)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
