import React, { useState, useMemo } from "react";
import { useApi } from "../hooks/useApi.js";

// Build a nested tree from the flat GitHub API response
function buildTree(items) {
  const root = {};

  items.forEach((item) => {
    const parts = item.path.split("/");
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1 && item.type === "blob";

      if (!current[part]) {
        current[part] = {
          name: part,
          type: isFile ? "blob" : "tree",
          path: parts.slice(0, i + 1).join("/"),
          ...(isFile ? { size: item.size } : { children: {} }),
        };
      }
      if (!isFile) {
        current = current[part].children;
      }
    }
  });

  function sortNodes(nodes) {
    return Object.values(nodes)
      .sort((a, b) => {
        if (a.type === b.type) return a.name.localeCompare(b.name);
        return a.type === "tree" ? -1 : 1; // folders first
      })
      .map((node) => {
        if (node.children) node.children = sortNodes(node.children);
        return node;
      });
  }

  return sortNodes(root);
}

function FileNode({ node, depth }) {
  const [expanded, setExpanded] = useState(false);
  const indent = depth * 14 + 8;

  if (node.type === "blob") {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 8px 3px 0", paddingLeft: indent, fontSize: 12, borderRadius: 4 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ flexShrink: 0 }}>
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><polyline points="13 2 13 9 20 9" />
        </svg>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text)" }}>{node.name}</span>
        {node.size > 1024 && (
          <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", flexShrink: 0 }}>
            {Math.round(node.size / 1024)}kb
          </span>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 8px 3px 0", paddingLeft: indent, fontSize: 12, cursor: "pointer", borderRadius: 4, userSelect: "none" }}
        onClick={() => setExpanded(!expanded)}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ flexShrink: 0, transition: "transform 0.15s", transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}>
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" style={{ flexShrink: 0 }}>
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
        <span style={{ fontWeight: 500 }}>{node.name}</span>
      </div>
      {expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileNode key={child.path} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FileTree({ owner, repo }) {
  const { data, loading } = useApi(`/api/repos/${owner}/${repo}/tree/HEAD?recursive=true`);

  const tree = useMemo(() => {
    if (!data?.tree) return [];
    return buildTree(data.tree.slice(0, 1000));
  }, [data]);

  if (loading) return <div className="skeleton" style={{ height: 300 }} />;
  if (!data) return null;

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          Source Tree
        </span>
      </div>
      <div className="card-body scroll-area" style={{ maxHeight: 300, padding: 8, background: "rgba(0,0,0,0.2)", margin: 12, borderRadius: 6, border: "1px solid var(--border)" }}>
        {tree.map((node) => (
          <FileNode key={node.path} node={node} depth={0} />
        ))}
        {data.truncated && (
          <div style={{ textAlign: "center", fontSize: 11, color: "var(--text-muted)", padding: "6px 0", fontStyle: "italic" }}>
            Showing first 1000 items
          </div>
        )}
      </div>
    </div>
  );
}
