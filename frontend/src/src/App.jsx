import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Globe2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  TerminalSquare,
  X
} from "lucide-react";
import Header from "./components/Header";
import ReportDetailsModal from "./components/ReportDetailsModal";
import ReportsTable from "./components/ReportsTable";
import StatCard from "./components/StatCard";
import SubmissionForm from "./components/SubmissionForm";
import { createReport, deleteReport, listReports } from "./services/api";

export default function App() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportSearch, setReportSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");

  const refreshReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setReports(await listReports());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshReports();
  }, [refreshReports]);

  const stats = useMemo(() => {
    const suspiciousIps = new Set();
    let failedAttempts = 0;
    let criticalHighAlerts = 0;

    for (const report of reports) {
      failedAttempts += Number(report.failedAttempts) || 0;
      for (const ip of report.uniqueSuspiciousIPs || []) suspiciousIps.add(ip);
      criticalHighAlerts += (report.alerts || []).filter(
        (alert) => alert.severity === "High" || alert.severity === "Critical"
      ).length;
    }

    return {
      reportCount: reports.length,
      failedAttempts,
      criticalHighAlerts,
      suspiciousIps: suspiciousIps.size
    };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const query = reportSearch.trim().toLocaleLowerCase();
    return reports.filter((report) => {
      if (riskFilter !== "All" && report.riskLevel !== riskFilter) return false;
      if (!query) return true;
      return (
        report.sourceName?.toLocaleLowerCase().includes(query) ||
        (report.uniqueSuspiciousIPs || []).some((ip) =>
          ip.toLocaleLowerCase().includes(query)
        )
      );
    });
  }, [reports, reportSearch, riskFilter]);

  async function handleSubmit(values) {
    setSubmitting(true);
    setError("");
    try {
      const report = await createReport(values);
      setReports((current) =>
        [report, ...current.filter((item) => item._id !== report._id)].sort(
          (left, right) => new Date(right.createdAt) - new Date(left.createdAt)
        )
      );
      setSelectedReport(report);
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(report) {
    if (!window.confirm(`Delete the report "${report.sourceName}"? This cannot be undone.`)) {
      return;
    }
    setDeletingId(report._id);
    setError("");
    try {
      await deleteReport(report._id);
      setReports((current) => current.filter((item) => item._id !== report._id));
      if (selectedReport?._id === report._id) setSelectedReport(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Header />
      <main className="mx-auto max-w-[1440px] px-5 pb-12 pt-8 sm:px-8 sm:pt-10">
        <section className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-mint/15 bg-mint/[0.05] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.13em] text-mint">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              Threat intelligence console
            </div>
            <h1 className="text-[27px] font-semibold tracking-[-0.04em] text-white sm:text-[32px]">
              Security overview
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-[13px]">
              Analyze authentication activity, surface suspicious patterns, and stay ahead of account attacks.
            </p>
          </div>
          <button
            className="secondary-button self-start lg:self-auto"
            onClick={refreshReports}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh data
          </button>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-300" />
              <div>
                <p className="text-xs font-medium text-rose-200">Request could not be completed</p>
                <p className="mt-0.5 text-xs text-rose-200/70">{error}</p>
              </div>
            </div>
            <button
              className="text-rose-200/60 transition hover:text-rose-100"
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              <X size={15} />
            </button>
          </div>
        )}

        <section className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total reports"
            value={loading ? "—" : stats.reportCount.toLocaleString()}
            note="Analysis records in workspace"
            icon={TerminalSquare}
            tone="blue"
          />
          <StatCard
            title="Total failed attempts"
            value={loading ? "—" : stats.failedAttempts.toLocaleString()}
            note="Across all analyzed sources"
            icon={ShieldAlert}
            tone="red"
          />
          <StatCard
            title="Critical / high alerts"
            value={loading ? "—" : stats.criticalHighAlerts.toLocaleString()}
            note="High-severity detections"
            icon={AlertTriangle}
            tone="amber"
          />
          <StatCard
            title="Unique suspicious IPs"
            value={loading ? "—" : stats.suspiciousIps.toLocaleString()}
            note="Distinct sources across reports"
            icon={Globe2}
            tone="mint"
          />
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
          <SubmissionForm onSubmit={handleSubmit} submitting={submitting} />
          <div className="space-y-5">
            <ReportsTable
              reports={filteredReports}
              totalReports={reports.length}
              loading={loading}
              onView={setSelectedReport}
              onDelete={handleDelete}
              deletingId={deletingId}
              search={reportSearch}
              onSearchChange={setReportSearch}
              riskFilter={riskFilter}
              onRiskFilterChange={setRiskFilter}
            />
            {!loading && reports.length > 0 && (
              <div className="flex items-center justify-between px-1 text-[10px] text-slate-600">
                <span>Showing {filteredReports.length} of {reports.length} reports</span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={12} className="text-mint/70" />
                  Data protected in transit
                </span>
              </div>
            )}
          </div>
        </div>

        <footer className="mt-12 flex flex-col gap-2 border-t border-line/70 pt-5 text-[10px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <span>LOGSENTINEL <span className="text-slate-700">/</span> AUTH THREAT ANALYSIS</span>
          <span>Continuous visibility for your authentication surface</span>
        </footer>
      </main>
      {selectedReport && (
        <ReportDetailsModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      )}
    </div>
  );
}
