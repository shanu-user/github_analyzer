const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");



const app = express();
const PORT = process.env.PORT || 3001;
dotenv.config()



// GitHub API base URL
const GITHUB_API = "https://api.github.com";

// Allow requests from the frontend
app.use(cors());
app.use(express.json());

// Helper: build GitHub request headers
function getHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "github-repo-analyzer/1.0",
  };
  // Optional: set GITHUB_TOKEN in your environment to get 5000 req/hr instead of 60
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
    console.log("Got token");
  }
  return headers;
}

// Helper: fetch from GitHub API
async function githubFetch(path) {
  const url = `${GITHUB_API}${path}`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`GitHub API error ${res.status}: ${text}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// Helper: send a clean error response
function handleError(err, res) {
  if (err.status === 404) {
    return res.status(404).json({ error: "Repository not found" });
  }
  if (err.status === 403) {
    return res.status(429).json({ error: "GitHub API rate limit exceeded" });
  }
  res.status(502).json({ error: err.message || "Failed to fetch from GitHub" });
}

// --- ROUTES ---

// GET /api/repos/:owner/:repo — basic repo info
app.get("/api/repos/:owner/:repo", async (req, res) => {
  const { owner, repo } = req.params;
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}`);
    res.json({
      id: data.id,
      name: data.name,
      full_name: data.full_name,
      description: data.description || null,
      owner: {
        login: data.owner?.login,
        avatar_url: data.owner?.avatar_url,
        html_url: data.owner?.html_url,
      },
      stars: data.stargazers_count,
      forks: data.forks_count,
      watchers: data.watchers_count,
      open_issues: data.open_issues_count,
      default_branch: data.default_branch,
      created_at: data.created_at,
      updated_at: data.updated_at,
      pushed_at: data.pushed_at,
      homepage: data.homepage || null,
      language: data.language || null,
      private: data.private,
      size: data.size,
      topics: data.topics || [],
      html_url: data.html_url,
      clone_url: data.clone_url,
      license: data.license ? { name: data.license.name, spdx_id: data.license.spdx_id } : null,
    });
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/languages — language breakdown
app.get("/api/repos/:owner/:repo/languages", async (req, res) => {
  const { owner, repo } = req.params;
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/languages`);
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    const stats = Object.entries(data).map(([language, bytes]) => ({
      language,
      bytes,
      percentage: total > 0 ? Math.round((bytes / total) * 1000) / 10 : 0,
    }));
    stats.sort((a, b) => b.bytes - a.bytes);
    res.json(stats);
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/readme — README content
app.get("/api/repos/:owner/:repo/readme", async (req, res) => {
  const { owner, repo } = req.params;
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/readme`);
    const rawContent = data.content || "";
    const decoded = Buffer.from(rawContent.replace(/\n/g, ""), "base64").toString("utf8");
    const htmlContent = decoded
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    res.json({ content: decoded, html_content: htmlContent });
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/contributors — top contributors
app.get("/api/repos/:owner/:repo/contributors", async (req, res) => {
  const { owner, repo } = req.params;
  const per_page = Math.min(Number(req.query.per_page || 30), 100);
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/contributors?per_page=${per_page}&anon=false`);
    res.json(data.map((c) => ({
      login: c.login,
      avatar_url: c.avatar_url,
      html_url: c.html_url,
      contributions: c.contributions,
      type: c.type,
    })));
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/commits — recent commits
app.get("/api/repos/:owner/:repo/commits", async (req, res) => {
  const { owner, repo } = req.params;
  const per_page = Math.min(Number(req.query.per_page || 30), 100);
  const page = Number(req.query.page || 1);
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/commits?per_page=${per_page}&page=${page}`);
    res.json(data.map((c) => ({
      sha: c.sha,
      message: (c.commit?.message || "").split("\n")[0],
      author_name: c.commit?.author?.name || "",
      author_email: c.commit?.author?.email || "",
      author_date: c.commit?.author?.date || "",
      committer_name: c.commit?.committer?.name || "",
      html_url: c.html_url,
      author_avatar: c.author?.avatar_url || null,
    })));
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/commit-activity — weekly commit counts over the last year
app.get("/api/repos/:owner/:repo/commit-activity", async (req, res) => {
  const { owner, repo } = req.params;
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/stats/commit_activity`);
    if (!Array.isArray(data) || data.length === 0) {
      return res.json([]);
    }
    res.json(data.map((w) => ({ week: w.week, total: w.total, days: w.days })));
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/issues — issues (not PRs)
app.get("/api/repos/:owner/:repo/issues", async (req, res) => {
  const { owner, repo } = req.params;
  const state = req.query.state || "open";
  const per_page = Math.min(Number(req.query.per_page || 20), 100);
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/issues?state=${state}&per_page=${per_page}&filter=all`);
    // GitHub returns PRs in the issues endpoint — filter them out
    const issues = data.filter((i) => !i.pull_request);
    res.json(issues.map((i) => ({
      id: i.id,
      number: i.number,
      title: i.title,
      state: i.state,
      created_at: i.created_at,
      updated_at: i.updated_at,
      closed_at: i.closed_at || null,
      html_url: i.html_url,
      user_login: i.user?.login || "",
      user_avatar: i.user?.avatar_url || "",
      body: i.body || null,
      labels: (i.labels || []).map((l) => ({ name: l.name, color: l.color })),
      comments: i.comments,
    })));
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/pulls — pull requests
app.get("/api/repos/:owner/:repo/pulls", async (req, res) => {
  const { owner, repo } = req.params;
  const state = req.query.state || "open";
  const per_page = Math.min(Number(req.query.per_page || 20), 100);
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/pulls?state=${state}&per_page=${per_page}`);
    res.json(data.map((p) => ({
      id: p.id,
      number: p.number,
      title: p.title,
      state: p.state,
      created_at: p.created_at,
      updated_at: p.updated_at,
      closed_at: p.closed_at || null,
      merged_at: p.merged_at || null,
      html_url: p.html_url,
      user_login: p.user?.login || "",
      user_avatar: p.user?.avatar_url || "",
      draft: p.draft || false,
      body: p.body || null,
      labels: (p.labels || []).map((l) => ({ name: l.name, color: l.color })),
    })));
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/tree/:branch — file tree
app.get("/api/repos/:owner/:repo/tree/:branch", async (req, res) => {
  const { owner, repo, branch } = req.params;
  const recursive = req.query.recursive !== "false";
  try {
    const suffix = recursive ? "?recursive=1" : "";
    const data = await githubFetch(`/repos/${owner}/${repo}/git/trees/${branch}${suffix}`);
    res.json({
      sha: data.sha,
      truncated: data.truncated || false,
      tree: (data.tree || []).map((item) => ({
        path: item.path,
        type: item.type,
        sha: item.sha,
        size: item.size || null,
        url: item.url || null,
      })),
    });
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/releases — recent releases
app.get("/api/repos/:owner/:repo/releases", async (req, res) => {
  const { owner, repo } = req.params;
  const per_page = Math.min(Number(req.query.per_page || 10), 100);
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/releases?per_page=${per_page}`);
    res.json(data.map((r) => ({
      id: r.id,
      tag_name: r.tag_name,
      name: r.name || null,
      created_at: r.created_at,
      published_at: r.published_at || null,
      html_url: r.html_url,
      prerelease: r.prerelease || false,
      draft: r.draft || false,
      body: r.body || null,
      author_login: r.author?.login || "",
      author_avatar: r.author?.avatar_url || "",
      assets_count: (r.assets || []).length,
    })));
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/metrics — code metrics (file counts, extensions)
app.get("/api/repos/:owner/:repo/metrics", async (req, res) => {
  const { owner, repo } = req.params;
  const branch = req.query.branch || "HEAD";
  try {
    const data = await githubFetch(`/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`);
    const tree = data.tree || [];
    const files = tree.filter((t) => t.type === "blob");
    const dirs = new Set(
      files
        .map((f) => {
          const parts = (f.path || "").split("/");
          return parts.length > 1 ? parts.slice(0, -1).join("/") : "";
        })
        .filter(Boolean)
    );

    // Count file extensions
    const extCounts = {};
    for (const f of files) {
      const p = f.path || "";
      const dotIdx = p.lastIndexOf(".");
      const ext = dotIdx !== -1 ? p.slice(dotIdx) : "(no ext)";
      extCounts[ext] = (extCounts[ext] || 0) + 1;
    }
    const total = files.length;
    const extensionBreakdown = Object.entries(extCounts)
      .map(([ext, count]) => ({ ext, count, percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);

    // Files per top-level directory
    const dirCounts = {};
    for (const f of files) {
      const parts = (f.path || "").split("/");
      const dir = parts.length > 1 ? parts[0] : "(root)";
      dirCounts[dir] = (dirCounts[dir] || 0) + 1;
    }
    const byDirectory = Object.entries(dirCounts)
      .map(([dir, file_count]) => ({ dir, file_count }))
      .sort((a, b) => b.file_count - a.file_count)
      .slice(0, 10);

    res.json({
      total_files: files.length,
      total_dirs: dirs.size,
      extension_breakdown: extensionBreakdown,
      by_directory: byDirectory,
    });
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/repos/:owner/:repo/summary — combined summary + health score
app.get("/api/repos/:owner/:repo/summary", async (req, res) => {
  const { owner, repo } = req.params;
  try {
    // Fetch everything in parallel
    const [repoData, languagesData, pullsData, activityData] = await Promise.allSettled([
      githubFetch(`/repos/${owner}/${repo}`),
      githubFetch(`/repos/${owner}/${repo}/languages`),
      githubFetch(`/repos/${owner}/${repo}/pulls?state=open&per_page=1`),
      githubFetch(`/repos/${owner}/${repo}/stats/commit_activity`),
    ]);

    if (repoData.status === "rejected") {
      return handleError(repoData.reason, res);
    }

    const rd = repoData.value;

    // Top language
    let topLanguage = rd.language || null;
    if (languagesData.status === "fulfilled") {
      const sorted = Object.entries(languagesData.value).sort((a, b) => b[1] - a[1]);
      topLanguage = sorted[0]?.[0] || topLanguage;
    }

    // Open PRs (approximation)
    const openPrsCount = pullsData.status === "fulfilled" ? pullsData.value.length : 0;

    // Total commits last year
    let totalCommitsLastYear = 0;
    if (activityData.status === "fulfilled" && Array.isArray(activityData.value)) {
      totalCommitsLastYear = activityData.value.reduce((sum, w) => sum + (w.total || 0), 0);
    }

    // Health score (0–100)
    const ageDays = (Date.now() - new Date(rd.created_at).getTime()) / (1000 * 60 * 60 * 24);
    const starsScore = Math.min((rd.stargazers_count || 0) / 100, 20);
    const commitsScore = Math.min(totalCommitsLastYear / 50, 20);
    const licenseScore = rd.license ? 15 : 0;
    const descScore = rd.description ? 15 : 0;
    const readmeScore = 15; // assume readme exists
    const ageScore = ageDays > 30 ? 15 : ageDays / 2;
    const healthScore = Math.min(Math.round(starsScore + commitsScore + licenseScore + descScore + readmeScore + ageScore), 100);

    res.json({
      repo: {
        id: rd.id,
        name: rd.name,
        full_name: rd.full_name,
        description: rd.description || null,
        owner: { login: rd.owner?.login, avatar_url: rd.owner?.avatar_url, html_url: rd.owner?.html_url },
        stars: rd.stargazers_count,
        forks: rd.forks_count,
        watchers: rd.watchers_count,
        open_issues: rd.open_issues_count,
        default_branch: rd.default_branch,
        created_at: rd.created_at,
        updated_at: rd.updated_at,
        pushed_at: rd.pushed_at,
        homepage: rd.homepage || null,
        language: rd.language || null,
        private: rd.private,
        size: rd.size,
        topics: rd.topics || [],
        html_url: rd.html_url,
        clone_url: rd.clone_url,
        license: rd.license ? { name: rd.license.name, spdx_id: rd.license.spdx_id } : null,
      },
      open_issues_count: rd.open_issues_count || 0,
      open_prs_count: openPrsCount,
      contributor_count: rd.network_count || 0,
      release_count: 0,
      last_commit_date: rd.pushed_at || null,
      top_language: topLanguage,
      total_commits_last_year: totalCommitsLastYear,
      health_score: healthScore,
    });
  } catch (err) {
    handleError(err, res);
  }
});

// Health check
app.get("/api/healthz", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
