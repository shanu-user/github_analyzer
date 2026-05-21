import React from "react";
import { useApi } from "../hooks/useApi.js";

export default function Contributors({ owner, repo }) {
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/contributors?per_page=15`);

  if (loading) return <div className="skeleton" style={{ height: 200 }} />;
  if (!data || data.length === 0) return null;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          Top Contributors
        </span>
      </div>
      <div className="card-body scroll-area" style={{ maxHeight: 280, padding: "12px 16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {data.map((c) => (
            <div key={c.login} style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid var(--border)", paddingBottom: 10 }}>
              <img src={c.avatar_url} alt={c.login} style={{ width: 32, height: 32, borderRadius: "50%", border: "1px solid var(--border)" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <a href={c.html_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 500, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {c.login}
                </a>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                  {(c.contributions || 0).toLocaleString()} commits
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
