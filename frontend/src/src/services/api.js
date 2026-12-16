const REPORTS_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/reports";

async function request(path = "", options = {}) {
  let response;
  try {
    response = await fetch(`${REPORTS_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error(
      "Could not reach the API. Check that the backend is running and accessible."
    );
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body.error === "string") message = body.error;
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export async function listReports() {
  const result = await request();
  return result.reports;
}

export async function createReport({ sourceName, rawLogs }) {
  const result = await request("", {
    method: "POST",
    body: JSON.stringify({ sourceName, rawLogs })
  });
  return result.report;
}

export async function getReport(id) {
  const result = await request(`/${encodeURIComponent(id)}`);
  return result.report;
}

export function deleteReport(id) {
  return request(`/${encodeURIComponent(id)}`, { method: "DELETE" });
}
