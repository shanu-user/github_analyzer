import React from "react";
import { useApi } from "../hooks/useApi.js";

export default function HealthScore({ owner, repo }) {
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/summary`);

  if (loading) return <div className="skeleton" style={{ height: 160 }} />;
  if (!data) return null;

  const score = data.health_score;
  let color = "var(--red)";
  if (score > 50) color = "var(--yellow)";
  if (score > 70) color = "var(--yellow)";
  if (score > 85) color = "var(--green)";

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          Health Score
        </span>
      </div>
      <div className="card-body">
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 48, fontWeight: 700, fontFamily: "var(--font-mono)", color, lineHeight: 1 }}>
            {score}
          </span>
          <span style={{ color: "var(--text-muted)", fontSize: 14, paddingBottom: 4 }}>/ 100</span>
        </div>
        <div className="progress-bar" style={{ marginBottom: 16 }}>
          <div className="progress-fill" style={{ width: `${score}%`, background: color }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", fontSize: 13 }}>
          {[
            ["Commits (1y)", data.total_commits_last_year],
            ["Contributors", data.contributor_count],
            ["Open Issues", data.open_issues_count],
            ["Open PRs", data.open_prs_count],
          ].map(([label, val]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border)", paddingBottom: 6 }}>
              <span style={{ color: "var(--text-muted)" }}>{label}</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>{val ?? "—"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
