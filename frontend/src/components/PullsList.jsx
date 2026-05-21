import React, { useState } from "react";
import { useApi } from "../hooks/useApi.js";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function PullsList({ owner, repo }) {
  const [state, setState] = useState("open");
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/pulls?state=${state}&per_page=10`, [state]);

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" />
            <path d="M18 9a9 9 0 0 1-9 9" />
          </svg>
          Pull Requests
        </span>
        <div className="tabs">
          <button className={`tab ${state === "open" ? "active" : ""}`} onClick={() => setState("open")}>Open</button>
          <button className={`tab ${state === "closed" ? "active" : ""}`} onClick={() => setState("closed")}>Closed</button>
        </div>
      </div>
      <div className="card-body scroll-area" style={{ maxHeight: 300, padding: "8px 16px" }}>
        {loading ? (
          <div className="skeleton" style={{ height: 200 }} />
        ) : !data || data.length === 0 ? (
          <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "var(--text-muted)", border: "1px dashed var(--border)", borderRadius: 6 }}>
            No {state} pull requests found
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.map((pr) => (
              <div key={pr.id} style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 6 }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <span style={{ flexShrink: 0, marginTop: 1 }}>
                    {pr.merged_at
                      ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="2"><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></svg>
                      : pr.state === "open"
                      ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2"><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></svg>
                      : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2"><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></svg>
                    }
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6, marginBottom: 4 }}>
                      <a href={pr.html_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>
                        {pr.title}
                      </a>
                      <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                        {pr.draft && <span className="badge badge-yellow" style={{ fontSize: 10, padding: "1px 6px" }}>Draft</span>}
                        {pr.merged_at && <span className="badge badge-purple" style={{ fontSize: 10, padding: "1px 6px" }}>Merged</span>}
                      </div>
                    </div>
                    {pr.labels.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 4 }}>
                        {pr.labels.map((label) => (
                          <span key={label.name} style={{ fontSize: 10, padding: "1px 6px", borderRadius: 10, border: `1px solid #${label.color}50`, color: `#${label.color}` }}>
                            {label.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", gap: 8 }}>
                      <span style={{ fontFamily: "var(--font-mono)" }}>#{pr.number}</span>
                      <span>by {pr.user_login}</span>
                      <span style={{ marginLeft: "auto" }}>{formatDate(pr.created_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
