"""
analytics/analyze.py
--------------------
Python data processing for GitHub repository stats.

This script fetches raw data from the backend API and produces
summary statistics + a simple health report you can read or
pipe into other tools.

Usage:
  python analyze.py facebook/react
  python analyze.py https://github.com/vercel/next.js

Requirements:
  pip install requests
"""

import sys
import json
import requests
from datetime import datetime

# Point this at wherever your backend is running
BACKEND_URL = "http://localhost:3001"


def fetch(path):
    """Call the backend API and return parsed JSON."""
    url = f"{BACKEND_URL}{path}"
    response = requests.get(url, timeout=15)
    response.raise_for_status()
    return response.json()


def parse_repo_input(raw):
    """Accept 'owner/repo' or a full GitHub URL."""
    raw = raw.strip()
    if raw.startswith("https://github.com/"):
        parts = raw.replace("https://github.com/", "").strip("/").split("/")
    else:
        parts = raw.split("/")

    if len(parts) < 2:
        print("Error: provide input as 'owner/repo' or a full GitHub URL.")
        sys.exit(1)

    return parts[0], parts[1]


def print_section(title):
    print(f"\n{'=' * 50}")
    print(f"  {title}")
    print('=' * 50)


def analyze(owner, repo):
    print(f"\nAnalyzing {owner}/{repo} ...")

    # --- Summary ---
    summary = fetch(f"/api/repos/{owner}/{repo}/summary")
    r = summary["repo"]

    print_section("REPO OVERVIEW")
    print(f"  Name        : {r['full_name']}")
    print(f"  Description : {r['description'] or '(none)'}")
    print(f"  Language    : {r['language'] or '(unknown)'}")
    print(f"  Stars       : {r['stars']:,}")
    print(f"  Forks       : {r['forks']:,}")
    print(f"  Open Issues : {summary['open_issues_count']:,}")
    print(f"  Open PRs    : {summary['open_prs_count']:,}")
    print(f"  License     : {r['license']['name'] if r['license'] else 'None'}")
    created = datetime.fromisoformat(r["created_at"].replace("Z", "+00:00"))
    print(f"  Created     : {created.strftime('%B %d, %Y')}")
    print(f"  Topics      : {', '.join(r['topics']) if r['topics'] else '(none)'}")

    # --- Health Score ---
    print_section("HEALTH SCORE")
    score = summary["health_score"]
    bar = "#" * int(score / 5) + "-" * (20 - int(score / 5))
    label = "Excellent" if score >= 85 else "Good" if score >= 70 else "Fair" if score >= 50 else "Needs Work"
    print(f"  [{bar}] {score}/100  ({label})")
    print(f"  Commits last year : {summary['total_commits_last_year']:,}")
    print(f"  Last push         : {summary['last_commit_date'] or 'unknown'}")

    # --- Language Breakdown ---
    try:
        languages = fetch(f"/api/repos/{owner}/{repo}/languages")
        if languages:
            print_section("LANGUAGE BREAKDOWN")
            for lang in languages[:8]:
                bar_len = int(lang["percentage"] / 5)
                bar = "█" * bar_len
                print(f"  {lang['language']:<20} {bar:<20} {lang['percentage']:.1f}%")
    except Exception:
        pass

    # --- Code Metrics ---
    try:
        metrics = fetch(f"/api/repos/{owner}/{repo}/metrics")
        print_section("CODE METRICS")
        print(f"  Total files       : {metrics['total_files']:,}")
        print(f"  Total directories : {metrics['total_dirs']:,}")
        print()
        print("  Top file types:")
        for ext in metrics["extension_breakdown"][:8]:
            print(f"    {ext['ext']:<15} {ext['count']:>5} files  ({ext['percentage']:.1f}%)")
        print()
        print("  Files by top-level directory:")
        for d in metrics["by_directory"][:6]:
            print(f"    {d['dir']:<20} {d['file_count']:>5} files")
    except Exception:
        pass

    # --- Top Contributors ---
    try:
        contributors = fetch(f"/api/repos/{owner}/{repo}/contributors?per_page=5")
        if contributors:
            print_section("TOP CONTRIBUTORS")
            for c in contributors[:5]:
                print(f"  @{c['login']:<25} {c['contributions']:,} commits")
    except Exception:
        pass

    # --- Recent Releases ---
    try:
        releases = fetch(f"/api/repos/{owner}/{repo}/releases?per_page=3")
        if releases:
            print_section("RECENT RELEASES")
            for rel in releases:
                pre = " [pre-release]" if rel["prerelease"] else ""
                print(f"  {rel['tag_name']}{pre}  —  {rel['published_at'] or rel['created_at']}")
    except Exception:
        pass

    # --- Commit Activity Summary ---
    try:
        activity = fetch(f"/api/repos/{owner}/{repo}/commit-activity")
        if activity:
            recent_weeks = activity[-12:]  # last 12 weeks
            recent_total = sum(w["total"] for w in recent_weeks)
            peak_week = max(activity, key=lambda w: w["total"])
            peak_date = datetime.fromtimestamp(peak_week["week"]).strftime("%b %d, %Y")
            print_section("COMMIT ACTIVITY (LAST YEAR)")
            print(f"  Commits last 12 weeks : {recent_total}")
            print(f"  Peak week             : {peak_date} ({peak_week['total']} commits)")

            # Mini ASCII bar chart (last 26 weeks)
            print("\n  Weekly commits (last 26 weeks):")
            recent_26 = activity[-26:]
            max_commits = max(w["total"] for w in recent_26) or 1
            for w in recent_26:
                height = int((w["total"] / max_commits) * 8)
                bar = "▇" * height or "·"
                print(f"    {bar}")
    except Exception:
        pass

    print(f"\n{'=' * 50}")
    print("  Analysis complete!")
    print(f"  View on GitHub: {r['html_url']}")
    print('=' * 50 + "\n")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python analyze.py owner/repo")
        print("       python analyze.py https://github.com/owner/repo")
        sys.exit(1)

    owner, repo = parse_repo_input(sys.argv[1])
    analyze(owner, repo)
