import React from "react";

const EXAMPLES = ["facebook/react", "vercel/next.js", "torvalds/linux", "microsoft/vscode"];

export default function EmptyState({ onSelect }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", textAlign: "center", padding: "80px 24px",
      gap: "20px",
    }}>
      <div style={{ position: "relative", width: 96, height: 96 }}>
        <div className="spin" style={{
          position: "absolute", inset: 0, borderRadius: "50%",
          border: "2px solid transparent",
          borderTopColor: "var(--primary)",
          borderRightColor: "rgba(45,212,191,0.3)",
        }} />
        <div style={{
          position: "absolute", inset: 0, borderRadius: "50%",
          background: "var(--bg-card)", border: "1px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
            <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
      </div>

      <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>
        Awaiting Target Repository
      </h2>
      <p style={{ color: "var(--text-muted)", maxWidth: 480, lineHeight: 1.6 }}>
        Paste a GitHub URL or <code style={{ fontFamily: "var(--font-mono)", background: "var(--bg-muted)", padding: "1px 6px", borderRadius: 4 }}>owner/repo</code> identifier above to start a deep analysis.
      </p>

      <div style={{ marginTop: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Quick Targets
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              className="badge clickable"
              style={{ fontFamily: "var(--font-mono)", fontSize: 12, padding: "6px 14px" }}
              onClick={() => onSelect(ex)}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
