import React, { useState, useMemo } from "react";
import { 
  Search, Github, Activity, GitCommit, Users, FileCode2, Star, GitFork, 
  AlertCircle, CheckCircle2, ChevronRight, ChevronDown, Folder, File, 
  FileText, Tag, BarChart3, PieChart as PieChartIcon, Check, X
} from "lucide-react";
import { 
  useGetRepoSummary, getGetRepoSummaryQueryKey,
  useGetRepoLanguages, getGetRepoLanguagesQueryKey,
  useGetRepoReadme, getGetRepoReadmeQueryKey,
  useGetRepoContributors, getGetRepoContributorsQueryKey,
  useGetRepoCommits, getGetRepoCommitsQueryKey,
  useGetCommitActivity, getGetCommitActivityQueryKey,
  useGetRepoIssues, getGetRepoIssuesQueryKey,
  useGetRepoPulls, getGetRepoPullsQueryKey,
  useGetRepoTree, getGetRepoTreeQueryKey,
  useGetRepoReleases, getGetRepoReleasesQueryKey,
  useGetRepoMetrics, getGetRepoMetricsQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";

// Subcomponents

function HealthScore({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoSummary(owner, repo, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoSummaryQueryKey(owner, repo) }
  });

  if (isLoading) return <div className="h-32 animate-pulse bg-muted rounded-md" />;
  if (!data) return null;

  const score = data.health_score;
  let color = "text-red-500";
  let progressColor = "bg-red-500";
  if (score > 70) { color = "text-yellow-500"; progressColor = "bg-yellow-500"; }
  if (score > 85) { color = "text-green-500"; progressColor = "bg-green-500"; }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <Activity className="w-4 h-4" /> Health Score
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-4 mb-4">
          <div className={`text-5xl font-bold ${color}`}>{score}</div>
          <div className="text-sm text-muted-foreground pb-1">/ 100</div>
        </div>
        <Progress value={score} className="h-2" />
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
          <div className="flex justify-between border-b border-border pb-1">
            <span>Commits (1y)</span>
            <span className="font-mono text-foreground">{data.total_commits_last_year}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-1">
            <span>Contributors</span>
            <span className="font-mono text-foreground">{data.contributor_count}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-1">
            <span>Open Issues</span>
            <span className="font-mono text-foreground">{data.open_issues_count}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-1">
            <span>Open PRs</span>
            <span className="font-mono text-foreground">{data.open_prs_count}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LanguageComposition({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoLanguages(owner, repo, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoLanguagesQueryKey(owner, repo) }
  });

  if (isLoading) return <div className="h-48 animate-pulse bg-muted rounded-md" />;
  if (!data || data.length === 0) return null;

  const COLORS = ['#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <PieChartIcon className="w-4 h-4" /> Languages
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="percentage"
                nameKey="language"
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-2 mt-2 justify-center">
          {data.slice(0, 5).map((lang, i) => (
            <div key={lang.language} className="flex items-center gap-1 text-xs">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              <span className="text-muted-foreground">{lang.language}</span>
              <span className="font-mono text-foreground">{lang.percentage.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function CommitActivity({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetCommitActivity(owner, repo, {
    query: { enabled: !!owner && !!repo, queryKey: getGetCommitActivityQueryKey(owner, repo) }
  });

  if (isLoading) return <div className="h-64 animate-pulse bg-muted rounded-md" />;
  if (!data || data.length === 0) return null;

  const chartData = data.map(week => ({
    date: format(new Date(week.week * 1000), "MMM d"),
    commits: week.total
  }));

  return (
    <Card className="col-span-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <BarChart3 className="w-4 h-4" /> Commit Activity (1y)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} minTickGap={30} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}
                itemStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Area type="monotone" dataKey="commits" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorCommits)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentCommits({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoCommits(owner, repo, { per_page: 10 }, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoCommitsQueryKey(owner, repo, { per_page: 10 }) }
  });

  if (isLoading) return <div className="h-64 animate-pulse bg-muted rounded-md" />;
  if (!data) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <GitCommit className="w-4 h-4" /> Recent Commits
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-4">
            {data.map((commit) => (
              <div key={commit.sha} className="flex gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div className="mt-1">
                  {commit.author_avatar ? (
                    <img src={commit.author_avatar} alt={commit.author_name} className="w-6 h-6 rounded-full" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs">
                      {commit.author_name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm truncate">{commit.author_name}</span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(commit.author_date), "MMM d, yyyy")}
                    </span>
                  </div>
                  <a href={commit.html_url} target="_blank" rel="noreferrer" className="text-sm text-foreground hover:text-primary hover:underline line-clamp-2">
                    {commit.message}
                  </a>
                  <div className="mt-1 font-mono text-xs text-muted-foreground">
                    {commit.sha.substring(0, 7)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function IssuesList({ owner, repo }: { owner: string; repo: string }) {
  const [state, setState] = useState<"open" | "closed" | "all">("open");
  const { data, isLoading } = useGetRepoIssues(owner, repo, { state, per_page: 10 }, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoIssuesQueryKey(owner, repo, { state, per_page: 10 }) }
  });

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> Issues
        </CardTitle>
        <Tabs value={state} onValueChange={(v) => setState(v as any)} className="w-[200px]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="closed">Closed</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-64 animate-pulse bg-muted rounded-md" />
        ) : !data || data.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-sm text-muted-foreground border border-dashed border-border rounded-md">
            No {state} issues found
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-3">
              {data.map((issue) => (
                <div key={issue.id} className="p-3 border border-border rounded-md hover:border-primary/50 transition-colors">
                  <div className="flex gap-3">
                    <div className="mt-0.5 text-muted-foreground">
                      {issue.state === "open" ? <AlertCircle className="w-4 h-4 text-green-500" /> : <CheckCircle2 className="w-4 h-4 text-purple-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <a href={issue.html_url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-primary hover:underline block mb-1">
                        {issue.title}
                      </a>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {issue.labels.map(label => (
                          <Badge key={label.name} variant="outline" className="text-[10px] px-1 py-0 h-4 border-muted-foreground/30" style={{ borderColor: `#${label.color}40`, color: `#${label.color}` }}>
                            {label.name}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono">#{issue.number}</span>
                        <span>opened on {format(new Date(issue.created_at), "MMM d")}</span>
                        <span>by {issue.user_login}</span>
                        {issue.comments > 0 && (
                          <span className="ml-auto flex items-center gap-1">
                            <span className="w-3 h-3 rounded-full bg-muted flex items-center justify-center text-[8px]">{issue.comments}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

function PullsList({ owner, repo }: { owner: string; repo: string }) {
  const [state, setState] = useState<"open" | "closed" | "all">("open");
  const { data, isLoading } = useGetRepoPulls(owner, repo, { state, per_page: 10 }, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoPullsQueryKey(owner, repo, { state, per_page: 10 }) }
  });

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <GitFork className="w-4 h-4" /> Pull Requests
        </CardTitle>
        <Tabs value={state} onValueChange={(v) => setState(v as any)} className="w-[200px]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="closed">Closed</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-64 animate-pulse bg-muted rounded-md" />
        ) : !data || data.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-sm text-muted-foreground border border-dashed border-border rounded-md">
            No {state} pull requests found
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-3">
              {data.map((pr) => (
                <div key={pr.id} className="p-3 border border-border rounded-md hover:border-primary/50 transition-colors">
                  <div className="flex gap-3">
                    <div className="mt-0.5 text-muted-foreground">
                      {pr.merged_at ? (
                        <GitFork className="w-4 h-4 text-purple-500" />
                      ) : pr.state === "open" ? (
                        <GitFork className="w-4 h-4 text-green-500" />
                      ) : (
                        <GitFork className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <a href={pr.html_url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-primary hover:underline line-clamp-2">
                          {pr.title}
                        </a>
                        {pr.draft && <Badge variant="secondary" className="text-[10px] uppercase">Draft</Badge>}
                        {pr.merged_at && <Badge variant="default" className="bg-purple-500/20 text-purple-400 text-[10px] uppercase border-purple-500/30 border hover:bg-purple-500/30">Merged</Badge>}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {pr.labels.map(label => (
                          <Badge key={label.name} variant="outline" className="text-[10px] px-1 py-0 h-4 border-muted-foreground/30" style={{ borderColor: `#${label.color}40`, color: `#${label.color}` }}>
                            {label.name}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono">#{pr.number}</span>
                        <span>by {pr.user_login}</span>
                        <span className="ml-auto text-[10px]">{format(new Date(pr.created_at), "MMM d, yyyy")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

function ReadmeViewer({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoReadme(owner, repo, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoReadmeQueryKey(owner, repo) }
  });

  if (isLoading) return <div className="h-96 animate-pulse bg-muted rounded-md" />;
  if (!data) return (
    <Card>
      <CardContent className="pt-6">
        <div className="h-32 flex items-center justify-center text-sm text-muted-foreground border border-dashed border-border rounded-md">
          No README.md found
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Card className="col-span-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <FileText className="w-4 h-4" /> README.md
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm dark:prose-invert max-w-none prose-pre:bg-muted prose-pre:border prose-pre:border-border overflow-hidden">
          <div dangerouslySetInnerHTML={{ __html: data.html_content }} className="readme-content" />
        </div>
      </CardContent>
    </Card>
  );
}

function ContributorsList({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoContributors(owner, repo, { per_page: 15 }, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoContributorsQueryKey(owner, repo, { per_page: 15 }) }
  });

  if (isLoading) return <div className="h-64 animate-pulse bg-muted rounded-md" />;
  if (!data || data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <Users className="w-4 h-4" /> Top Contributors
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-4">
            {data.map((contributor) => (
              <div key={contributor.login} className="flex items-center gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <img src={contributor.avatar_url} alt={contributor.login} className="w-8 h-8 rounded-full border border-border" />
                <div className="flex-1 min-w-0">
                  <a href={contributor.html_url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-primary hover:underline truncate block">
                    {contributor.login}
                  </a>
                  <div className="text-xs text-muted-foreground">
                    {contributor.contributions.toLocaleString()} commits
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function ReleasesList({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoReleases(owner, repo, { per_page: 5 }, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoReleasesQueryKey(owner, repo, { per_page: 5 }) }
  });

  if (isLoading) return <div className="h-64 animate-pulse bg-muted rounded-md" />;
  if (!data || data.length === 0) return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <Tag className="w-4 h-4" /> Recent Releases
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-32 flex items-center justify-center text-sm text-muted-foreground border border-dashed border-border rounded-md">
          No releases found
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <Tag className="w-4 h-4" /> Recent Releases
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-4">
            {data.map((release) => (
              <div key={release.id} className="border border-border rounded-md p-3 hover:border-primary/50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <a href={release.html_url} target="_blank" rel="noreferrer" className="font-mono text-primary font-bold hover:underline">
                    {release.tag_name}
                  </a>
                  <div className="flex items-center gap-2">
                    {release.prerelease && <Badge variant="outline" className="text-[10px] text-yellow-500 border-yellow-500/50 uppercase">Pre-release</Badge>}
                    <span className="text-xs text-muted-foreground">{format(new Date(release.created_at), "MMM d, yyyy")}</span>
                  </div>
                </div>
                {release.name && release.name !== release.tag_name && (
                  <div className="text-sm font-medium mb-1 truncate">{release.name}</div>
                )}
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <img src={release.author_avatar} alt={release.author_login} className="w-4 h-4 rounded-full" />
                  <span>{release.author_login}</span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

// Tree view helper
interface TreeNode {
  name: string;
  type: string;
  path: string;
  size?: number | null;
  children?: Record<string, TreeNode>;
  expanded?: boolean;
}

function buildTree(items: any[]): TreeNode[] {
  const root: Record<string, TreeNode> = {};
  
  items.forEach(item => {
    const parts = item.path.split('/');
    let current = root;
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1 && item.type === 'blob';
      
      if (!current[part]) {
        current[part] = {
          name: part,
          type: isFile ? 'blob' : 'tree',
          path: parts.slice(0, i + 1).join('/'),
          ...(isFile ? { size: item.size } : { children: {}, expanded: false })
        };
      }
      
      if (!isFile) {
        current = current[part].children!;
      }
    }
  });

  const sortNodes = (nodes: Record<string, TreeNode>): TreeNode[] => {
    return Object.values(nodes).sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'tree' ? -1 : 1; // Folders first
    }).map(node => {
      if (node.children) {
        node.children = sortNodes(node.children) as any;
      }
      return node;
    });
  };

  return sortNodes(root);
}

function FileNode({ node, depth = 0 }: { node: TreeNode, depth?: number }) {
  const [expanded, setExpanded] = useState(false);
  
  if (node.type === 'blob') {
    return (
      <div className="flex items-center gap-2 py-1 px-2 hover:bg-muted/50 rounded-sm text-sm" style={{ paddingLeft: `${(depth * 16) + 8}px` }}>
        <File className="w-4 h-4 text-muted-foreground shrink-0" />
        <span className="truncate">{node.name}</span>
        {node.size && <span className="ml-auto text-xs text-muted-foreground font-mono">{Math.round(node.size / 1024)}kb</span>}
      </div>
    );
  }

  return (
    <div>
      <div 
        className="flex items-center gap-2 py-1 px-2 hover:bg-muted/50 rounded-sm text-sm cursor-pointer select-none" 
        style={{ paddingLeft: `${(depth * 16) + 8}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
        <Folder className="w-4 h-4 text-primary shrink-0" />
        <span className="truncate font-medium">{node.name}</span>
      </div>
      {expanded && node.children && (
        <div className="mt-1">
          {Object.values(node.children).map((child: any) => (
            <FileNode key={child.path} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function FileTree({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoTree(owner, repo, { recursive: true }, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoTreeQueryKey(owner, repo, { recursive: true }) }
  });

  const tree = useMemo(() => {
    if (!data?.tree) return [];
    return buildTree(data.tree.slice(0, 1000)); // Limit to first 1000 items to avoid freezing
  }, [data]);

  if (isLoading) return <div className="h-64 animate-pulse bg-muted rounded-md" />;
  if (!data) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <Folder className="w-4 h-4" /> Source Tree
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] border border-border rounded-md bg-muted/10 p-2">
          {tree.map(node => (
            <FileNode key={node.path} node={node} />
          ))}
          {data.truncated && (
            <div className="p-2 text-xs text-muted-foreground italic text-center">
              Tree truncated (showing first 1000 items)
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function CodeMetricsComponent({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading } = useGetRepoMetrics(owner, repo, {}, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoMetricsQueryKey(owner, repo, {}) }
  });

  if (isLoading) return <div className="h-64 animate-pulse bg-muted rounded-md" />;
  if (!data) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono text-muted-foreground uppercase flex items-center gap-2">
          <FileCode2 className="w-4 h-4" /> Code Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-muted/30 p-3 rounded-md border border-border text-center">
            <div className="text-2xl font-bold font-mono text-primary">{data.total_files}</div>
            <div className="text-xs text-muted-foreground uppercase mt-1">Total Files</div>
          </div>
          <div className="bg-muted/30 p-3 rounded-md border border-border text-center">
            <div className="text-2xl font-bold font-mono text-primary">{data.total_dirs}</div>
            <div className="text-xs text-muted-foreground uppercase mt-1">Directories</div>
          </div>
        </div>
        
        <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">File Types</h4>
        <div className="space-y-3">
          {data.extension_breakdown.map((ext) => (
            <div key={ext.ext}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-mono">{ext.ext || 'no-extension'}</span>
                <span className="text-muted-foreground">{ext.count} files ({ext.percentage.toFixed(1)}%)</span>
              </div>
              <Progress value={ext.percentage} className="h-1.5" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RepoHeader({ owner, repo }: { owner: string; repo: string }) {
  const { data, isLoading, error } = useGetRepoSummary(owner, repo, {
    query: { enabled: !!owner && !!repo, queryKey: getGetRepoSummaryQueryKey(owner, repo) }
  });

  if (isLoading) return <div className="animate-pulse h-32 bg-card rounded-md border border-border mb-6"></div>;
  if (error || !data) return <div className="text-destructive mb-6">Failed to load repo summary</div>;

  const { repo: repoInfo } = data;

  return (
    <Card className="mb-6 border-l-4 border-l-primary shadow-md relative overflow-hidden group">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors pointer-events-none" />
      
      <CardContent className="pt-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <img src={repoInfo.owner.avatar_url} alt={repoInfo.owner.login} className="w-16 h-16 rounded-xl border-2 border-border shadow-sm" />
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <a href={repoInfo.html_url} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-2 text-foreground">
                  <Github className="w-6 h-6" />
                  {owner} <span className="text-muted-foreground font-light">/</span> <span className="text-primary">{repo}</span>
                </a>
              </h1>
              <p className="text-muted-foreground mt-1 max-w-2xl">{repoInfo.description || "No description provided."}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-4 text-sm font-mono bg-muted/50 p-2 rounded-md border border-border">
              <div className="flex items-center gap-1.5"><Star className="w-4 h-4 text-yellow-500" /> {repoInfo.stars.toLocaleString()}</div>
              <div className="flex items-center gap-1.5"><GitFork className="w-4 h-4 text-blue-400" /> {repoInfo.forks.toLocaleString()}</div>
              <div className="flex items-center gap-1.5"><AlertCircle className="w-4 h-4 text-red-400" /> {repoInfo.open_issues.toLocaleString()}</div>
            </div>
            <div className="flex gap-2 text-xs">
              <div className="px-2 py-1 rounded bg-muted text-muted-foreground font-mono flex items-center gap-2">
                <span className="select-none">clone:</span> 
                <span className="text-foreground">{repoInfo.clone_url}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {repoInfo.language && <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">{repoInfo.language}</Badge>}
          {repoInfo.license && <Badge variant="outline" className="border-border text-muted-foreground">{repoInfo.license.name}</Badge>}
          
          <div className="h-4 w-px bg-border mx-1" />
          
          {repoInfo.topics.map(topic => (
            <Badge key={topic} variant="secondary" className="text-[10px] px-1.5 py-0 rounded-sm bg-muted/50 hover:bg-muted text-muted-foreground font-normal">
              {topic}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function parseGithubInput(input: string): { owner: string; repo: string } | null {
  input = input.trim();
  if (!input) return null;
  
  try {
    const url = new URL(input);
    if (url.hostname === "github.com") {
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length >= 2) {
        return { owner: parts[0], repo: parts[1] };
      }
    }
  } catch (e) { }
  
  const parts = input.split("/");
  if (parts.length === 2) {
    return { owner: parts[0], repo: parts[1] };
  }
  
  return null;
}

export default function Home() {
  const [searchInput, setSearchInput] = useState("");
  const [activeRepo, setActiveRepo] = useState<{ owner: string; repo: string } | null>(null);
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseGithubInput(searchInput);
    if (parsed) {
      setActiveRepo(parsed);
    } else {
      alert("Invalid format. Use owner/repo or a full GitHub URL.");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans p-4 md:p-8">
      <div className="max-w-[1400px] mx-auto space-y-8">
        
        {/* Header & Search */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center border border-primary/20">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight font-mono">GH_ANALYZER</h1>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">Surgical Repo Inspector</p>
            </div>
          </div>
          
          <form onSubmit={handleSearch} className="flex w-full md:w-auto max-w-md gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="text" 
                placeholder="facebook/react or https://github.com/..." 
                className="pl-9 font-mono text-sm bg-card border-border focus-visible:ring-primary h-10"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                data-testid="input-repo-search"
              />
            </div>
            <Button type="submit" className="font-mono h-10" data-testid="button-search">Analyze</Button>
          </form>
        </header>

        {!activeRepo ? (
          <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground mb-4 shadow-sm relative">
              <div className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary animate-spin" style={{ animationDuration: '3s' }} />
              <FileCode2 className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Awaiting Target Repository</h2>
            <p className="text-muted-foreground max-w-lg">
              Paste a GitHub URL or `owner/repo` identifier above to initiate a deep-scan analysis of the repository's health, architecture, and activity cadence.
            </p>
            <div className="flex flex-col items-center gap-3 mt-8">
              <span className="text-xs text-muted-foreground font-mono uppercase">Quick Targets</span>
              <div className="flex flex-wrap gap-2 justify-center">
                {['facebook/react', 'vercel/next.js', 'torvalds/linux', 'microsoft/vscode'].map(example => (
                  <Badge 
                    key={example} 
                    variant="outline" 
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground font-mono text-xs py-1.5 px-3 transition-colors border-border bg-card"
                    onClick={() => {
                      setSearchInput(example);
                      setActiveRepo(parseGithubInput(example));
                    }}
                    data-testid={`badge-example-${example}`}
                  >
                    {example}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <main className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <RepoHeader owner={activeRepo.owner} repo={activeRepo.repo} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1 space-y-6">
                <HealthScore owner={activeRepo.owner} repo={activeRepo.repo} />
                <LanguageComposition owner={activeRepo.owner} repo={activeRepo.repo} />
                <CodeMetricsComponent owner={activeRepo.owner} repo={activeRepo.repo} />
                <ContributorsList owner={activeRepo.owner} repo={activeRepo.repo} />
              </div>
              
              <div className="lg:col-span-3 space-y-6">
                <CommitActivity owner={activeRepo.owner} repo={activeRepo.repo} />
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <RecentCommits owner={activeRepo.owner} repo={activeRepo.repo} />
                  <FileTree owner={activeRepo.owner} repo={activeRepo.repo} />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <IssuesList owner={activeRepo.owner} repo={activeRepo.repo} />
                  <PullsList owner={activeRepo.owner} repo={activeRepo.repo} />
                </div>

                <ReleasesList owner={activeRepo.owner} repo={activeRepo.repo} />
                <ReadmeViewer owner={activeRepo.owner} repo={activeRepo.repo} />
              </div>
            </div>
          </main>
        )}
      </div>
      
      {/* Global CSS adjustments for README content */}
      <style dangerouslySetInnerHTML={{__html: `
        .readme-content img { max-width: 100%; height: auto; border-radius: 0.375rem; }
        .readme-content h1, .readme-content h2 { border-bottom: 1px solid hsl(var(--border)); padding-bottom: 0.5rem; margin-top: 2rem; margin-bottom: 1rem; }
        .readme-content pre { padding: 1rem; border-radius: 0.375rem; overflow-x: auto; font-size: 0.875rem; }
        .readme-content code { font-family: var(--font-mono); font-size: 0.875em; padding: 0.2em 0.4em; border-radius: 3px; background-color: hsl(var(--muted)/0.5); }
        .readme-content pre code { background: transparent; padding: 0; }
        .readme-content a { color: hsl(var(--primary)); text-decoration: underline; }
        .readme-content table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
        .readme-content th, .readme-content td { border: 1px solid hsl(var(--border)); padding: 0.5rem; }
        .readme-content blockquote { border-left: 4px solid hsl(var(--primary)); padding-left: 1rem; color: hsl(var(--muted-foreground)); }
      `}} />
    </div>
  );
}
