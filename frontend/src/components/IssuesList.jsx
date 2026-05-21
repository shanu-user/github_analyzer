import React, { useState } from "react";
import { useApi } from "../hooks/useApi.js";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function IssuesList({ owner, repo }) {
  const [state, setState] = useState("open");
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/issues?state=${state}&per_page=10`, [state]);

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          Issues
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
            No {state} issues found
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.map((issue) => (
              <div key={issue.id} style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 6, transition: "border-color 0.15s" }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <span style={{ flexShrink: 0, marginTop: 1 }}>
                    {issue.state === "open"
                      ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /></svg>
                      : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M9 12l2 2 4-4" /></svg>
                    }
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <a href={issue.html_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", display: "block", marginBottom: 4 }}>
                      {issue.title}
                    </a>
                    {issue.labels.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
                        {issue.labels.map((label) => (
                          <span key={label.name} style={{ fontSize: 10, padding: "1px 6px", borderRadius: 10, border: `1px solid #${label.color}50`, color: `#${label.color}`, background: `#${label.color}15` }}>
                            {label.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", gap: 8 }}>
                      <span style={{ fontFamily: "var(--font-mono)" }}>#{issue.number}</span>
                      <span>opened {formatDate(issue.created_at)}</span>
                      <span>by {issue.user_login}</span>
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
