import React, { useState } from "react";
import SearchBar from "./components/SearchBar.jsx";
import Dashboard from "./components/Dashboard.jsx";
import EmptyState from "./components/EmptyState.jsx";

export default function App() {
  const [activeRepo, setActiveRepo] = useState(null);
  const [searchInput, setSearchInput] = useState("");

  function parseGithubInput(input) {
    input = input.trim();
    if (!input) return null;
    try {
      const url = new URL(input);
      if (url.hostname === "github.com") {
        const parts = url.pathname.split("/").filter(Boolean);
        if (parts.length >= 2) return { owner: parts[0], repo: parts[1] };
      }
    } catch (e) {}
    const parts = input.split("/");
    if (parts.length === 2) return { owner: parts[0], repo: parts[1] };
    return null;
  }

  function handleSearch(value) {
    const parsed = parseGithubInput(value);
    if (parsed) {
      setActiveRepo(parsed);
    } else {
      alert("Invalid format. Use owner/repo or a full GitHub URL.");
    }
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <header style={{
        borderBottom: "1px solid var(--border)",
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: 40, height: 40, borderRadius: 8,
            background: "rgba(45,212,191,0.1)",
            border: "1px solid rgba(45,212,191,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 18, letterSpacing: "0.05em" }}>
              GH_ANALYZER
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Surgical Repo Inspector
            </div>
          </div>
        </div>

        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSearch={handleSearch}
        />
      </header>

      <main className="container" style={{ padding: "32px 24px" }}>
        {!activeRepo ? (
          <EmptyState
            onSelect={(example) => {
              setSearchInput(example);
              handleSearch(example);
            }}
          />
        ) : (
          <div className="fade-in">
            <Dashboard owner={activeRepo.owner} repo={activeRepo.repo} />
          </div>
        )}
      </main>
    </div>
  );
}
