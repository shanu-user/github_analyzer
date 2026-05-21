import React from "react";
import { useApi } from "../hooks/useApi.js";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function ReleasesList({ owner, repo }) {
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/releases?per_page=5`);

  if (loading) return <div className="skeleton" style={{ height: 200 }} />;
  if (!data || data.length === 0) return null;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
          </svg>
          Recent Releases
        </span>
      </div>
      <div className="card-body scroll-area" style={{ maxHeight: 260, padding: "8px 16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {data.map((release) => (
            <div key={release.id} style={{ border: "1px solid var(--border)", borderRadius: 6, padding: "10px 12px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <a href={release.html_url} target="_blank" rel="noreferrer" style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14, color: "var(--primary)" }}>
                  {release.tag_name}
                </a>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {release.prerelease && <span className="badge badge-yellow" style={{ fontSize: 10 }}>Pre-release</span>}
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatDate(release.published_at || release.created_at)}</span>
                </div>
              </div>
              {release.name && release.name !== release.tag_name && (
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {release.name}
                </div>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--text-muted)" }}>
                <img src={release.author_avatar} alt={release.author_login} style={{ width: 16, height: 16, borderRadius: "50%" }} />
                <span>{release.author_login}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
