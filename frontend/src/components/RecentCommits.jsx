import React from "react";
import { useApi } from "../hooks/useApi.js";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function RecentCommits({ owner, repo }) {
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/commits?per_page=10`);

  if (loading) return <div className="skeleton" style={{ height: 300 }} />;
  if (!data) return null;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" /><line x1="3" y1="12" x2="9" y2="12" /><line x1="15" y1="12" x2="21" y2="12" />
          </svg>
          Recent Commits
        </span>
      </div>
      <div className="card-body scroll-area" style={{ maxHeight: 300, padding: "8px 16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {data.map((commit) => (
            <div key={commit.sha} style={{ display: "flex", gap: 10, borderBottom: "1px solid var(--border)", paddingBottom: 12 }}>
              <div style={{ flexShrink: 0, marginTop: 2 }}>
                {commit.author_avatar ? (
                  <img src={commit.author_avatar} alt={commit.author_name} style={{ width: 24, height: 24, borderRadius: "50%" }} />
                ) : (
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}>
                    {(commit.author_name || "?").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>{commit.author_name}</span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatDate(commit.author_date)}</span>
                </div>
                <a href={commit.html_url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "var(--text)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {commit.message}
                </a>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>
                  {commit.sha.substring(0, 7)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
