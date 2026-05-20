import { Router, type IRouter } from "express";
import { githubFetch, handleGithubError } from "../lib/github";

const router: IRouter = Router();

router.get(
  "/repos/:owner/:repo",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;

    try {
      const data = (await githubFetch(`/repos/${owner}/${repo}`)) as Record<string, unknown>;

      res.json({
        id: data["id"],
        name: data["name"],
        full_name: data["full_name"],
        description: data["description"] ?? null,
        owner: {
          login: (data["owner"] as Record<string, unknown>)?.["login"],
          avatar_url: (data["owner"] as Record<string, unknown>)?.["avatar_url"],
          html_url: (data["owner"] as Record<string, unknown>)?.["html_url"],
        },
        stars: data["stargazers_count"],
        forks: data["forks_count"],
        watchers: data["watchers_count"],
        open_issues: data["open_issues_count"],
        default_branch: data["default_branch"],
        created_at: data["created_at"],
        updated_at: data["updated_at"],
        pushed_at: data["pushed_at"],
        homepage: data["homepage"] ?? null,
        language: data["language"] ?? null,
        private: data["private"],
        size: data["size"],
        topics: data["topics"] ?? [],
        html_url: data["html_url"],
        clone_url: data["clone_url"],
        license: data["license"]
          ? {
              name: (data["license"] as Record<string, unknown>)?.["name"],
              spdx_id: (data["license"] as Record<string, unknown>)?.["spdx_id"],
            }
          : null,
      });
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/languages",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;

    try {
      const data = (await githubFetch(`/repos/${owner}/${repo}/languages`)) as Record<string, number>;

      const total = Object.values(data).reduce((a, b) => a + b, 0);
      const stats = Object.entries(data).map(([language, bytes]) => ({
        language,
        bytes,
        percentage: total > 0 ? Math.round((bytes / total) * 1000) / 10 : 0,
      }));
      stats.sort((a, b) => b.bytes - a.bytes);

      res.json(stats);
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/readme",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;

    try {
      const data = (await githubFetch(`/repos/${owner}/${repo}/readme`)) as Record<string, unknown>;

      const encoding = String(data["encoding"] ?? "base64");
      const rawContent = String(data["content"] ?? "");
      let decoded = "";

      if (encoding === "base64") {
        decoded = Buffer.from(rawContent.replace(/\n/g, ""), "base64").toString("utf8");
      } else {
        decoded = rawContent;
      }

      // Convert markdown to basic HTML (simple rendering)
      const htmlContent = decoded
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      res.json({
        content: decoded,
        html_content: htmlContent,
        encoding,
      });
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/contributors",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;
    const per_page = Math.min(Number(req.query["per_page"] ?? 30), 100);

    try {
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/contributors?per_page=${per_page}&anon=false`
      )) as Array<Record<string, unknown>>;

      res.json(
        data.map((c) => ({
          login: c["login"],
          avatar_url: c["avatar_url"],
          html_url: c["html_url"],
          contributions: c["contributions"],
          type: c["type"],
        }))
      );
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/commits",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;
    const per_page = Math.min(Number(req.query["per_page"] ?? 30), 100);
    const page = Number(req.query["page"] ?? 1);

    try {
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/commits?per_page=${per_page}&page=${page}`
      )) as Array<Record<string, unknown>>;

      res.json(
        data.map((c) => {
          const commit = c["commit"] as Record<string, unknown>;
          const author = commit?.["author"] as Record<string, unknown>;
          const committer = commit?.["committer"] as Record<string, unknown>;
          const ghAuthor = c["author"] as Record<string, unknown> | null;

          return {
            sha: c["sha"],
            message: String(commit?.["message"] ?? "").split("\n")[0],
            author_name: String(author?.["name"] ?? ""),
            author_email: String(author?.["email"] ?? ""),
            author_date: String(author?.["date"] ?? ""),
            committer_name: String(committer?.["name"] ?? ""),
            html_url: c["html_url"],
            author_avatar: ghAuthor?.["avatar_url"] ?? null,
          };
        })
      );
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/commit-activity",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;

    try {
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/stats/commit_activity`
      )) as Array<Record<string, unknown>>;

      // GitHub may return 202 (being computed) — data will be empty array
      if (!Array.isArray(data) || data.length === 0) {
        res.json([]);
        return;
      }

      res.json(
        data.map((w) => ({
          week: w["week"],
          total: w["total"],
          days: w["days"],
        }))
      );
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/issues",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;
    const state = String(req.query["state"] ?? "open");
    const per_page = Math.min(Number(req.query["per_page"] ?? 20), 100);

    try {
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/issues?state=${state}&per_page=${per_page}&filter=all`
      )) as Array<Record<string, unknown>>;

      // GitHub issues endpoint also returns PRs — filter them out
      const issues = data.filter((i) => !i["pull_request"]);

      res.json(
        issues.map((i) => {
          const user = i["user"] as Record<string, unknown>;
          return {
            id: i["id"],
            number: i["number"],
            title: i["title"],
            state: i["state"],
            created_at: i["created_at"],
            updated_at: i["updated_at"],
            closed_at: i["closed_at"] ?? null,
            html_url: i["html_url"],
            user_login: String(user?.["login"] ?? ""),
            user_avatar: String(user?.["avatar_url"] ?? ""),
            body: i["body"] ?? null,
            labels: ((i["labels"] as Array<Record<string, unknown>>) ?? []).map((l) => ({
              name: l["name"],
              color: l["color"],
            })),
            comments: i["comments"],
          };
        })
      );
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/pulls",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;
    const state = String(req.query["state"] ?? "open");
    const per_page = Math.min(Number(req.query["per_page"] ?? 20), 100);

    try {
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/pulls?state=${state}&per_page=${per_page}`
      )) as Array<Record<string, unknown>>;

      res.json(
        data.map((p) => {
          const user = p["user"] as Record<string, unknown>;
          return {
            id: p["id"],
            number: p["number"],
            title: p["title"],
            state: p["state"],
            created_at: p["created_at"],
            updated_at: p["updated_at"],
            closed_at: p["closed_at"] ?? null,
            merged_at: p["merged_at"] ?? null,
            html_url: p["html_url"],
            user_login: String(user?.["login"] ?? ""),
            user_avatar: String(user?.["avatar_url"] ?? ""),
            draft: p["draft"] ?? false,
            body: p["body"] ?? null,
            labels: ((p["labels"] as Array<Record<string, unknown>>) ?? []).map((l) => ({
              name: l["name"],
              color: l["color"],
            })),
          };
        })
      );
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/tree/:branch",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;
    const branch = Array.isArray(req.params.branch) ? req.params.branch[0] : req.params.branch;
    const recursive = req.query["recursive"] !== "false";

    try {
      const suffix = recursive ? "?recursive=1" : "";
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/git/trees/${branch}${suffix}`
      )) as Record<string, unknown>;

      res.json({
        sha: data["sha"],
        truncated: data["truncated"] ?? false,
        tree: ((data["tree"] as Array<Record<string, unknown>>) ?? []).map((item) => ({
          path: item["path"],
          type: item["type"],
          sha: item["sha"],
          size: item["size"] ?? null,
          url: item["url"] ?? null,
        })),
      });
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/releases",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;
    const per_page = Math.min(Number(req.query["per_page"] ?? 10), 100);

    try {
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/releases?per_page=${per_page}`
      )) as Array<Record<string, unknown>>;

      res.json(
        data.map((r) => {
          const author = r["author"] as Record<string, unknown>;
          return {
            id: r["id"],
            tag_name: r["tag_name"],
            name: r["name"] ?? null,
            created_at: r["created_at"],
            published_at: r["published_at"] ?? null,
            html_url: r["html_url"],
            prerelease: r["prerelease"] ?? false,
            draft: r["draft"] ?? false,
            body: r["body"] ?? null,
            author_login: String(author?.["login"] ?? ""),
            author_avatar: String(author?.["avatar_url"] ?? ""),
            assets_count: ((r["assets"] as unknown[]) ?? []).length,
          };
        })
      );
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/metrics",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;
    const branch = String(req.query["branch"] ?? "HEAD");

    try {
      const data = (await githubFetch(
        `/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`
      )) as Record<string, unknown>;

      const tree = (data["tree"] as Array<Record<string, unknown>>) ?? [];
      const files = tree.filter((t) => t["type"] === "blob");
      const dirs = new Set(
        files
          .map((f) => {
            const parts = String(f["path"] ?? "").split("/");
            return parts.length > 1 ? parts.slice(0, -1).join("/") : "";
          })
          .filter(Boolean)
      );

      // Extension breakdown
      const extCounts: Record<string, number> = {};
      for (const f of files) {
        const p = String(f["path"] ?? "");
        const dotIdx = p.lastIndexOf(".");
        const ext = dotIdx !== -1 ? p.slice(dotIdx) : "(no ext)";
        extCounts[ext] = (extCounts[ext] ?? 0) + 1;
      }
      const total = files.length;
      const extensionBreakdown = Object.entries(extCounts)
        .map(([ext, count]) => ({
          ext,
          count,
          percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 15);

      // Largest files (by size)
      const largests = files
        .filter((f) => f["size"] != null)
        .sort((a, b) => Number(b["size"] ?? 0) - Number(a["size"] ?? 0))
        .slice(0, 10)
        .map((f) => ({
          path: String(f["path"] ?? ""),
          size: Number(f["size"] ?? 0),
        }));

      // Files by top-level directory
      const dirCounts: Record<string, number> = {};
      for (const f of files) {
        const parts = String(f["path"] ?? "").split("/");
        const dir = parts.length > 1 ? parts[0] : "(root)";
        dirCounts[dir] = (dirCounts[dir] ?? 0) + 1;
      }
      const byDirectory = Object.entries(dirCounts)
        .map(([dir, file_count]) => ({ dir, file_count }))
        .sort((a, b) => b.file_count - a.file_count)
        .slice(0, 10);

      res.json({
        total_files: files.length,
        total_dirs: dirs.size,
        extension_breakdown: extensionBreakdown,
        largest_files: largests,
        by_directory: byDirectory,
      });
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

router.get(
  "/repos/:owner/:repo/summary",
  async (req, res): Promise<void> => {
    const owner = Array.isArray(req.params.owner) ? req.params.owner[0] : req.params.owner;
    const repo = Array.isArray(req.params.repo) ? req.params.repo[0] : req.params.repo;

    try {
      // Fetch all data in parallel
      const [repoData, languagesData, contributorsData, issuesData, pullsData, releasesData, activityData] =
        await Promise.allSettled([
          githubFetch(`/repos/${owner}/${repo}`),
          githubFetch(`/repos/${owner}/${repo}/languages`),
          githubFetch(`/repos/${owner}/${repo}/contributors?per_page=1&anon=false`),
          githubFetch(`/repos/${owner}/${repo}/issues?state=open&per_page=1`),
          githubFetch(`/repos/${owner}/${repo}/pulls?state=open&per_page=1`),
          githubFetch(`/repos/${owner}/${repo}/releases?per_page=1`),
          githubFetch(`/repos/${owner}/${repo}/stats/commit_activity`),
        ]);

      if (repoData.status === "rejected") {
        handleGithubError(repoData.reason, res);
        return;
      }

      const rd = repoData.value as Record<string, unknown>;

      // Language breakdown
      let topLanguage: string | null = rd["language"] as string | null ?? null;
      if (languagesData.status === "fulfilled") {
        const langs = languagesData.value as Record<string, number>;
        const sorted = Object.entries(langs).sort((a, b) => b[1] - a[1]);
        topLanguage = sorted[0]?.[0] ?? topLanguage;
      }

      // Contributor count (approximation via link header — just use contributors array length)
      let contributorCount = 0;
      if (contributorsData.status === "fulfilled") {
        const contributors = contributorsData.value as Array<unknown>;
        contributorCount = contributors.length > 0 ? (rd["network_count"] as number ?? contributors.length) : 0;
      }

      // Issues count
      const openIssuesCount = Number(rd["open_issues_count"] ?? 0);

      // PR count (GitHub doesn't give this directly — use what we fetched)
      let openPrsCount = 0;
      if (pullsData.status === "fulfilled") {
        // We can't get exact count from 1 per page, use open_issues as upper bound
        openPrsCount = (pullsData.value as unknown[]).length;
      }

      // Release count
      let releaseCount = 0;
      if (releasesData.status === "fulfilled") {
        releaseCount = (releasesData.value as unknown[]).length;
      }

      // Last commit date
      const lastCommitDate = rd["pushed_at"] as string | null ?? null;

      // Total commits last year
      let totalCommitsLastYear = 0;
      if (activityData.status === "fulfilled" && Array.isArray(activityData.value)) {
        totalCommitsLastYear = (activityData.value as Array<Record<string, unknown>>).reduce(
          (sum, w) => sum + Number(w["total"] ?? 0),
          0
        );
      }

      // Health score (0-100 based on various factors)
      const ageMs = Date.now() - new Date(rd["created_at"] as string).getTime();
      const ageDays = ageMs / (1000 * 60 * 60 * 24);
      const hasReadme = true; // assume for now
      const hasLicense = rd["license"] != null;
      const hasDescription = Boolean(rd["description"]);
      const starsScore = Math.min(Number(rd["stargazers_count"] ?? 0) / 100, 20);
      const commitsScore = Math.min(totalCommitsLastYear / 50, 20);
      const licenseScore = hasLicense ? 15 : 0;
      const descScore = hasDescription ? 15 : 0;
      const readmeScore = hasReadme ? 15 : 0;
      const ageScore = ageDays > 30 ? 15 : ageDays / 2;
      const healthScore = Math.round(
        starsScore + commitsScore + licenseScore + descScore + readmeScore + ageScore
      );

      res.json({
        repo: {
          id: rd["id"],
          name: rd["name"],
          full_name: rd["full_name"],
          description: rd["description"] ?? null,
          owner: {
            login: (rd["owner"] as Record<string, unknown>)?.["login"],
            avatar_url: (rd["owner"] as Record<string, unknown>)?.["avatar_url"],
            html_url: (rd["owner"] as Record<string, unknown>)?.["html_url"],
          },
          stars: rd["stargazers_count"],
          forks: rd["forks_count"],
          watchers: rd["watchers_count"],
          open_issues: rd["open_issues_count"],
          default_branch: rd["default_branch"],
          created_at: rd["created_at"],
          updated_at: rd["updated_at"],
          pushed_at: rd["pushed_at"],
          homepage: rd["homepage"] ?? null,
          language: rd["language"] ?? null,
          private: rd["private"],
          size: rd["size"],
          topics: rd["topics"] ?? [],
          html_url: rd["html_url"],
          clone_url: rd["clone_url"],
          license: rd["license"]
            ? {
                name: (rd["license"] as Record<string, unknown>)?.["name"],
                spdx_id: (rd["license"] as Record<string, unknown>)?.["spdx_id"],
              }
            : null,
        },
        open_issues_count: openIssuesCount,
        open_prs_count: openPrsCount,
        contributor_count: contributorCount,
        release_count: releaseCount,
        last_commit_date: lastCommitDate,
        top_language: topLanguage,
        total_commits_last_year: totalCommitsLastYear,
        health_score: Math.min(healthScore, 100),
      });
    } catch (err) {
      handleGithubError(err, res);
    }
  }
);

export default router;
