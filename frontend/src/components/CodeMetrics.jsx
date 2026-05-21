import React from "react";
import { useApi } from "../hooks/useApi.js";

export default function CodeMetrics({ owner, repo }) {
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/metrics`);

  if (loading) return <div className="skeleton" style={{ height: 200 }} />;
  if (!data) return null;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
          </svg>
          Code Metrics
        </span>
      </div>
      <div className="card-body">
        <div className="grid grid-2" style={{ marginBottom: 16 }}>
          {[["Total Files", data.total_files], ["Directories", data.total_dirs]].map(([label, val]) => (
            <div key={label} style={{ background: "var(--bg-muted)", border: "1px solid var(--border)", borderRadius: 6, padding: "10px 12px", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--primary)" }}>
                {(val || 0).toLocaleString()}
              </div>
              <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.06em", marginBottom: 10 }}>
          File Types
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(data.extension_breakdown || []).slice(0, 8).map((ext) => (
            <div key={ext.ext}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                <span style={{ fontFamily: "var(--font-mono)" }}>{ext.ext}</span>
                <span style={{ color: "var(--text-muted)" }}>{ext.count} ({ext.percentage.toFixed(1)}%)</span>
              </div>
              <div className="progress-bar" style={{ height: 4 }}>
                <div className="progress-fill" style={{ width: `${ext.percentage}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
