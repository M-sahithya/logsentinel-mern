import { useEffect, useState } from "react";
import {
  AlertOctagon,
  CircleX,
  Download,
  LoaderCircle,
  ShieldAlert
} from "lucide-react";
import { getReport } from "../services/api";

const severityStyles = {
  Medium: "border-amber-300/20 bg-amber-300/[0.08] text-amber-200",
  High: "border-orange-400/20 bg-orange-400/[0.08] text-orange-300"
};
const riskStyles = {
  Low: "text-emerald-300",
  Medium: "text-amber-200",
  High: "text-orange-300",
  Critical: "text-rose-300"
};

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

function exportReport(report) {
  const contents = JSON.stringify(report, null, 2);
  const blob = new Blob([contents], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeName = (report.sourceName || "report")
    .replace(/[^a-z0-9._-]+/gi, "_")
    .replace(/^_+|_+$/g, "");

  link.href = url;
  link.download = `${safeName || "report"}-${report._id || "details"}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function ReportDetailsModal({ report: initialReport, onClose }) {
  const [report, setReport] = useState(initialReport);
  const [loading, setLoading] = useState(!initialReport.alerts);
  const [error, setError] = useState("");

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    if (initialReport.alerts) return;
    let active = true;
    getReport(initialReport._id)
      .then((result) => {
        if (active) setReport(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialReport]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-details-title"
        className="modal-panel"
      >
        <div className="flex items-start justify-between border-b border-line px-5 py-5 sm:px-7">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-slate-500">
              <ShieldAlert size={13} className="text-mint" />
              Analysis report
            </div>
            <h2 id="report-details-title" className="mt-2 truncate text-lg font-semibold text-white">
              {report.sourceName}
            </h2>
            <p className="mt-1 text-[11px] text-slate-500">{formatDate(report.createdAt)}</p>
          </div>
          <div className="ml-3 flex shrink-0 items-center gap-1.5">
            {!loading && !error && (
              <button
                type="button"
                className="secondary-button !px-2.5 !py-2"
                onClick={() => exportReport(report)}
              >
                <Download size={13} />
                <span className="hidden sm:inline">Export JSON</span>
                <span className="sm:hidden">JSON</span>
              </button>
            )}
            <button className="icon-button" aria-label="Close details" onClick={onClose}>
              <CircleX size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center gap-2 text-xs text-slate-400">
            <LoaderCircle size={16} className="animate-spin text-mint" />
            Loading report details
          </div>
        ) : error ? (
          <div className="m-5 flex items-start gap-3 rounded-xl border border-rose-400/15 bg-rose-400/[0.05] p-4 sm:m-7">
            <AlertOctagon size={17} className="mt-0.5 shrink-0 text-rose-300" />
            <div>
              <p className="text-xs font-medium text-rose-200">Could not load report</p>
              <p className="mt-1 text-xs text-rose-200/70">{error}</p>
            </div>
          </div>
        ) : (
          <div className="max-h-[calc(90vh-90px)] space-y-6 overflow-y-auto p-5 sm:p-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="metric-tile">
                <span>Risk level</span>
                <strong className={riskStyles[report.riskLevel] || "text-slate-200"}>{report.riskLevel}</strong>
              </div>
              <div className="metric-tile">
                <span>Failed attempts</span>
                <strong>{report.failedAttempts}</strong>
              </div>
              <div className="metric-tile">
                <span>Suspicious IPs</span>
                <strong>{report.uniqueSuspiciousIPs?.length ?? 0}</strong>
              </div>
              <div className="metric-tile">
                <span>Total lines</span>
                <strong>{report.totalLines}</strong>
              </div>
            </div>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-slate-200">Suspicious IP addresses</h3>
                  <p className="mt-1 text-[10px] text-slate-500">Sources linked to one or more alerts</p>
                </div>
                <span className="font-mono text-[10px] text-slate-500">
                  {report.uniqueSuspiciousIPs?.length ?? 0} SOURCES
                </span>
              </div>
              {report.uniqueSuspiciousIPs?.length ? (
                <div className="flex flex-wrap gap-2">
                  {report.uniqueSuspiciousIPs.map((ip) => (
                    <span key={ip} className="ip-chip">{ip}</span>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-line/70 bg-white/[0.015] px-3 py-4 text-center text-xs text-slate-500">
                  No suspicious IPs detected.
                </p>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-slate-200">Detection alerts</h3>
                  <p className="mt-1 text-[10px] text-slate-500">Patterns identified in submitted logs</p>
                </div>
                <span className="font-mono text-[10px] text-slate-500">
                  {report.alerts?.length ?? 0} ALERTS
                </span>
              </div>
              {!report.alerts?.length ? (
                <div className="rounded-lg border border-line/70 bg-white/[0.015] px-3 py-7 text-center text-xs text-slate-500">
                  No alerts in this report.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {report.alerts.map((alert, index) => (
                    <article key={`${alert.ip}-${alert.attackType}-${index}`} className="alert-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 rounded-lg border border-rose-400/10 bg-rose-400/[0.06] p-2 text-rose-300">
                            <AlertOctagon size={15} />
                          </div>
                          <div>
                            <p className="text-xs font-medium text-slate-200">{alert.attackType}</p>
                            <p className="mt-1 font-mono text-[11px] text-slate-400">{alert.ip}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`risk-badge ${severityStyles[alert.severity] || ""}`}>
                            {alert.severity}
                          </span>
                          <span className="rounded-md border border-line px-2 py-1 font-mono text-[10px] text-slate-300">
                            {alert.count} attempts
                          </span>
                        </div>
                      </div>
                      <p className="mt-3 border-t border-line/70 pt-3 text-[11px] leading-relaxed text-slate-400">
                        {alert.details}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </section>
    </div>
  );
}
