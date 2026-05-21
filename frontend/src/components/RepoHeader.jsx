import React from "react";
import { useApi } from "../hooks/useApi.js";

export default function RepoHeader({ owner, repo }) {
  const { data, loading, error } = useApi(`/api/repos/${owner}/${repo}/summary`);

  if (loading) return <div className="skeleton" style={{ height: 120, borderRadius: 8 }} />;
  if (error || !data) return <div style={{ color: "var(--red)", marginBottom: 8 }}>Failed to load repo info</div>;

  const r = data.repo;

  return (
    <div className="card" style={{ borderLeft: "4px solid var(--primary)" }}>
      <div className="card-body">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <img
              src={r.owner.avatar_url}
              alt={r.owner.login}
              style={{ width: 56, height: 56, borderRadius: 10, border: "2px solid var(--border)" }}
            />
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                <a href={r.html_url} target="_blank" rel="noreferrer" style={{ color: "var(--text)", display: "flex", alignItems: "center", gap: 6 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text)" style={{ flexShrink: 0 }}>
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span style={{ color: "var(--text-muted)", fontWeight: 300 }}>{owner}</span>
                  <span style={{ color: "var(--text-muted)" }}>/</span>
                  <span style={{ color: "var(--primary)" }}>{repo}</span>
                </a>
              </h1>
              <p style={{ color: "var(--text-muted)", marginTop: 4, fontSize: 14, maxWidth: 500 }}>
                {r.description || "No description provided."}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
            <div style={{ display: "flex", gap: 20, fontFamily: "var(--font-mono)", fontSize: 13, background: "var(--bg-muted)", padding: "8px 14px", borderRadius: 6, border: "1px solid var(--border)" }}>
              <span title="Stars">⭐ {(r.stars || 0).toLocaleString()}</span>
              <span title="Forks">🍴 {(r.forks || 0).toLocaleString()}</span>
              <span title="Open Issues">⚠️ {(r.open_issues || 0).toLocaleString()}</span>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", background: "var(--bg-muted)", padding: "4px 10px", borderRadius: 4, border: "1px solid var(--border)", maxWidth: 320, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {r.clone_url}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          {r.language && <span className="badge badge-primary">{r.language}</span>}
          {r.license && <span className="badge">{r.license.name}</span>}
          {r.topics && r.topics.length > 0 && (
            <>
              <span style={{ width: 1, height: 16, background: "var(--border)", margin: "0 4px" }} />
              {r.topics.slice(0, 8).map(topic => (
                <span key={topic} className="badge" style={{ fontSize: 10 }}>{topic}</span>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
