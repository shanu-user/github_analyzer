import React from "react";
import RepoHeader from "./RepoHeader.jsx";
import HealthScore from "./HealthScore.jsx";
import LanguageChart from "./LanguageChart.jsx";
import CodeMetrics from "./CodeMetrics.jsx";
import Contributors from "./Contributors.jsx";
import CommitActivity from "./CommitActivity.jsx";
import RecentCommits from "./RecentCommits.jsx";
import FileTree from "./FileTree.jsx";
import IssuesList from "./IssuesList.jsx";
import PullsList from "./PullsList.jsx";
import ReleasesList from "./ReleasesList.jsx";
import ReadmeViewer from "./ReadmeViewer.jsx";

export default function Dashboard({ owner, repo }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <RepoHeader owner={owner} repo={repo} />

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 24 }}>
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <HealthScore owner={owner} repo={repo} />
          <LanguageChart owner={owner} repo={repo} />
          <CodeMetrics owner={owner} repo={repo} />
          <Contributors owner={owner} repo={repo} />
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <CommitActivity owner={owner} repo={repo} />

          <div className="grid grid-2">
            <RecentCommits owner={owner} repo={repo} />
            <FileTree owner={owner} repo={repo} />
          </div>

          <div className="grid grid-2">
            <IssuesList owner={owner} repo={repo} />
            <PullsList owner={owner} repo={repo} />
          </div>

          <ReleasesList owner={owner} repo={repo} />
          <ReadmeViewer owner={owner} repo={repo} />
        </div>
      </div>
    </div>
  );
}
