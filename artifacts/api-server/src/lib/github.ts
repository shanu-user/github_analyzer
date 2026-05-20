const GITHUB_API = "https://api.github.com";

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "github-repo-analyzer/1.0",
  };
  const token = process.env["GITHUB_TOKEN"];
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function githubFetch(path: string): Promise<unknown> {
  const url = `${GITHUB_API}${path}`;
  const res = await fetch(url, { headers: getHeaders() });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const err = new Error(`GitHub API error ${res.status}: ${text}`);
    (err as NodeJS.ErrnoException).code = String(res.status);
    throw err;
  }

  return res.json();
}

export function handleGithubError(
  err: unknown,
  res: import("express").Response,
): void {
  const code = (err as NodeJS.ErrnoException).code;
  if (code === "404") {
    res.status(404).json({ error: "Repository not found" });
  } else if (code === "403") {
    res.status(429).json({ error: "GitHub API rate limit exceeded" });
  } else {
    const msg =
      err instanceof Error ? err.message : "Failed to fetch from GitHub";
    res.status(502).json({ error: msg });
  }
}
