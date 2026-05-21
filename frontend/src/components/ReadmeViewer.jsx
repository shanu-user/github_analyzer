import React from "react";
import { useApi } from "../hooks/useApi.js";

export default function ReadmeViewer({ owner, repo }) {
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/readme`);

  if (loading) return <div className="skeleton" style={{ height: 300 }} />;
  if (!data) return (
    <div className="card">
      <div className="card-body" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 100, fontSize: 13, color: "var(--text-muted)", border: "1px dashed var(--border)", borderRadius: 6, margin: 16 }}>
        No README.md found
      </div>
    </div>
  );

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
          </svg>
          README.md
        </span>
      </div>
      <div className="card-body" style={{ maxHeight: 500, overflow: "auto" }}>
        <pre style={{
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          lineHeight: 1.7,
          color: "var(--text)",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          background: "transparent",
          padding: 0,
          margin: 0,
        }}>
          {data.content}
        </pre>
      </div>
    </div>
  );
}
