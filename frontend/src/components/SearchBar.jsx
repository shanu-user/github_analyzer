import React from "react";

export default function SearchBar({ value, onChange, onSearch }) {
  function handleSubmit(e) {
    e.preventDefault();
    onSearch(value);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", flex: 1, maxWidth: 480 }}>
      <div style={{ position: "relative", flex: 1 }}>
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="var(--text-muted)" strokeWidth="2"
          style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}
        >
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          className="input"
          type="text"
          placeholder="facebook/react or https://github.com/..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary">Analyze</button>
    </form>
  );
}
