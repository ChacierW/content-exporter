"use client";

import { useState } from "react";

interface ThinkificUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
  last_sign_in_at: string | null;
  roles: string[];
}

interface ExportStatus {
  type: "idle" | "loading" | "success" | "error";
  message: string;
  progress?: { current: number; total: number };
}

function sanitizeSubdomain(input: string): string {
  let subdomain = input.trim().toLowerCase();
  subdomain = subdomain.replace(/\.thinkific\.com\/?$/i, "");
  subdomain = subdomain.replace(/^https?:\/\//i, "");
  return subdomain;
}

function generateCSV(users: ThinkificUser[]): string {
  const headers = [
    "id",
    "email",
    "first_name",
    "last_name",
    "full_name",
    "created_at",
    "last_sign_in_at",
    "roles",
  ];

  const escapeCSV = (value: string | number | null): string => {
    if (value === null || value === undefined) return "";
    const str = String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = users.map((user) => [
    escapeCSV(user.id),
    escapeCSV(user.email),
    escapeCSV(user.first_name),
    escapeCSV(user.last_name),
    escapeCSV(`${user.first_name || ""} ${user.last_name || ""}`.trim()),
    escapeCSV(user.created_at),
    escapeCSV(user.last_sign_in_at),
    escapeCSV(user.roles?.join(";") || ""),
  ]);

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
}

function downloadCSV(csv: string, subdomain: string): void {
  const date = new Date().toISOString().split("T")[0];
  const filename = `thinkific-users-${subdomain}-${date}.csv`;

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [subdomain, setSubdomain] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<ExportStatus>({
    type: "idle",
    message: "",
  });

  const validateForm = (): string | null => {
    const cleanSubdomain = sanitizeSubdomain(subdomain);
    if (!cleanSubdomain) {
      return "Please enter your Thinkific subdomain";
    }
    if (!apiKey.trim()) {
      return "Please enter your API key";
    }
    if (apiKey.trim().length < 10) {
      return "API key seems too short. Please check and try again.";
    }
    return null;
  };

  const handleExport = async () => {
    const error = validateForm();
    if (error) {
      setStatus({ type: "error", message: error });
      return;
    }

    const cleanSubdomain = sanitizeSubdomain(subdomain);

    setStatus({
      type: "loading",
      message: "Connecting to Thinkific...",
    });

    try {
      const response = await fetch("/api/export-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subdomain: cleanSubdomain,
          apiKey: apiKey.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus({
          type: "error",
          message: data.error || "An unexpected error occurred",
        });
        return;
      }

      const csv = generateCSV(data.users);
      downloadCSV(csv, cleanSubdomain);

      setStatus({
        type: "success",
        message: `Exported ${data.total} users!`,
      });
    } catch {
      setStatus({
        type: "error",
        message: "Could not connect to the server. Please try again.",
      });
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Thinkific User Export
          </h1>
          <p className="text-slate-600">
            Own your data. Export your Thinkific users to CSV in seconds.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          <div className="space-y-6">
            {/* Subdomain Input */}
            <div>
              <label
                htmlFor="subdomain"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Thinkific Subdomain
              </label>
              <input
                type="text"
                id="subdomain"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value)}
                placeholder="myschool"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-900 placeholder-slate-400"
                disabled={status.type === "loading"}
              />
              <p className="mt-1 text-sm text-slate-500">
                From myschool.thinkific.com - just enter &quot;myschool&quot;
              </p>
            </div>

            {/* API Key Input */}
            <div>
              <label
                htmlFor="apiKey"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                API Key
              </label>
              <input
                type="password"
                id="apiKey"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your API key"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-900 placeholder-slate-400"
                disabled={status.type === "loading"}
              />
              <p className="mt-1 text-sm text-slate-500">
                Find this in Settings → Code & analytics → API
              </p>
            </div>

            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={status.type === "loading"}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {status.type === "loading" ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <svg
                    className="h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  <span>Export Users to CSV</span>
                </>
              )}
            </button>

            {/* Status Messages */}
            {status.type !== "idle" && (
              <div
                className={`rounded-lg p-4 ${
                  status.type === "loading"
                    ? "bg-blue-50 text-blue-700"
                    : status.type === "success"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  {status.type === "loading" && (
                    <svg
                      className="animate-spin h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                  )}
                  {status.type === "success" && <span>✓</span>}
                  {status.type === "error" && <span>✕</span>}
                  <span className="font-medium">{status.message}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-6 text-center text-sm text-slate-500">
          <p className="flex items-center justify-center gap-1">
            <svg
              className="h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            Your API key is never stored. It&apos;s only used for this single
            request and then discarded.
          </p>
        </div>
      </div>
    </main>
  );
}
