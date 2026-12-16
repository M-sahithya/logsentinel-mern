import { useState } from "react";
import {
  FileText,
  LoaderCircle,
  Play,
  Sparkles,
  Upload
} from "lucide-react";

const MAX_FILE_SIZE = 1024 * 1024;
const ALLOWED_FILE_EXTENSION = /\.(log|txt)$/i;

export const SAMPLE_LOGS = [
  "Failed password for root from 192.168.1.45 port 46210 ssh2",
  "Failed password for admin from 192.168.1.45 port 46212 ssh2",
  "Failed password for deploy from 192.168.1.45 port 46216 ssh2",
  "Failed password for root from 192.168.1.45 port 46218 ssh2",
  "Failed password for oracle from 198.51.100.27 port 51004 ssh2",
  "Failed password for postgres from 198.51.100.27 port 51006 ssh2",
  "Failed password for root from 203.0.113.89 port 60221 ssh2",
  "Failed password for www-data from 10.0.0.18 port 34110 ssh2",
  "Failed password for www-data from 10.0.0.18 port 34112 ssh2",
  "Accepted publickey for ops from 10.0.0.2 port 2222 ssh2"
].join("\n");

export default function SubmissionForm({ onSubmit, submitting }) {
  const [sourceName, setSourceName] = useState("");
  const [rawLogs, setRawLogs] = useState("");
  const [formError, setFormError] = useState("");

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFormError("");
    if (!ALLOWED_FILE_EXTENSION.test(file.name)) {
      setFormError("Choose a .log or .txt file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setFormError("The selected file exceeds the 1 MB limit.");
      return;
    }

    try {
      const contents = await file.text();
      setSourceName(file.name);
      setRawLogs(contents);
    } catch {
      setFormError("Could not read the selected file. Try another file.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!sourceName.trim() || !rawLogs.trim()) {
      setFormError("Add a source name and paste authentication logs to continue.");
      return;
    }
    try {
      await onSubmit({ sourceName: sourceName.trim(), rawLogs });
      setRawLogs("");
      setSourceName("");
    } catch {
      // The dashboard displays the API error, and preserves the form for retry.
    }
  }

  return (
    <section className="panel-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-mint/15 bg-mint/[0.06] text-mint">
            <FileText size={17} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Analyze authentication logs</h2>
            <p className="mt-0.5 text-[11px] text-slate-500">Submit a source for threat analysis</p>
          </div>
        </div>
        <span className="hidden rounded-md border border-line px-2 py-1 font-mono text-[10px] text-slate-500 sm:inline">
          MAX 1 MB
        </span>
      </div>
      <form className="space-y-4 p-5 sm:p-6" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-slate-300">Log source name</span>
          <input
            className="field-control h-10 w-full px-3 text-sm"
            placeholder="e.g. auth.log · production-edge-01"
            maxLength={200}
            value={sourceName}
            onChange={(event) => setSourceName(event.target.value)}
            disabled={submitting}
          />
        </label>
        <div>
          <label
            htmlFor="log-file"
            className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-line bg-white/[0.015] px-3 py-3 transition hover:border-mint/30 hover:bg-mint/[0.025]"
          >
            <span className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-mint/10 bg-mint/[0.05] text-mint">
                <Upload size={15} />
              </span>
              <span>
                <span className="block text-xs font-medium text-slate-300">Upload a log file</span>
                <span className="mt-0.5 block text-[10px] text-slate-500">.log or .txt · up to 1 MB</span>
              </span>
            </span>
            <span className="rounded-md border border-line px-2 py-1 text-[10px] text-slate-400">
              Browse
            </span>
          </label>
          <input
            id="log-file"
            type="file"
            accept=".log,.txt,text/plain"
            className="sr-only"
            onChange={handleFileChange}
            disabled={submitting}
          />
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="raw-logs" className="text-xs font-medium text-slate-300">
              Raw authentication logs
            </label>
            <button
              type="button"
              onClick={() => {
                setRawLogs(SAMPLE_LOGS);
                setSourceName((current) => current || "sample-auth.log");
                setFormError("");
              }}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-mint transition hover:bg-mint/[0.07] disabled:opacity-50"
            >
              <Sparkles size={13} />
              Load sample attack logs
            </button>
          </div>
          <textarea
            id="raw-logs"
            className="field-control min-h-[150px] w-full resize-y px-3 py-3 font-mono text-[11px] leading-5 text-slate-300"
            placeholder={"Failed password for root from 192.168.1.45 port 46210 ssh2\nFailed password for admin from 192.168.1.45 port 46212 ssh2"}
            value={rawLogs}
            onChange={(event) => setRawLogs(event.target.value)}
            disabled={submitting}
          />
          <div className="mt-1.5 flex justify-between text-[10px] text-slate-600">
            <span>SSH / auth.log format · one event per line</span>
            <span>{rawLogs ? `${rawLogs.split(/\r?\n/).length} lines` : " "}</span>
          </div>
        </div>
        {formError && <p className="text-xs text-rose-300">{formError}</p>}
        <div className="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-slate-500">
            Raw log content is processed securely and not retained.
          </p>
          <button type="submit" className="primary-button" disabled={submitting}>
            {submitting ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Play size={14} fill="currentColor" />
            )}
            {submitting ? "Analyzing…" : "Analyze logs"}
          </button>
        </div>
      </form>
    </section>
  );
}
