# GitHub Repository Analyzer — Simple Version

A simplified, beginner-friendly version of the app split into 3 folders.

## Folder Structure

```
frontend/        ← React app (.jsx files, no TypeScript)
  src/
    App.jsx                   ← root component, search + routing
    main.jsx                  ← entry point
    styles.css                ← all global styles
    hooks/
      useApi.js               ← simple fetch hook (replaces React Query)
    components/
      SearchBar.jsx           ← search input + button
      EmptyState.jsx          ← landing page with quick-targets
      Dashboard.jsx           ← layout: left column + right column
      RepoHeader.jsx          ← repo name, description, stars/forks
      HealthScore.jsx         ← score bar + summary stats
      LanguageChart.jsx       ← pie chart (recharts)
      CodeMetrics.jsx         ← file counts + extension breakdown
      Contributors.jsx        ← contributor list with avatars
      CommitActivity.jsx      ← area chart (recharts)
      RecentCommits.jsx       ← scrollable commit list
      FileTree.jsx            ← collapsible folder/file browser
      IssuesList.jsx          ← issues with open/closed tabs
      PullsList.jsx           ← pull requests with tabs
      ReleasesList.jsx        ← recent releases
      ReadmeViewer.jsx        ← raw README display

backend/         ← Node.js/Express server (.js files)
  server.js                   ← all API routes in one file
  package.json

analytics/       ← Python data analysis script
  analyze.py                  ← CLI tool: prints health report to terminal
  requirements.txt
```

## How to run

### 1. Backend
```bash
cd backend
npm install
node server.js          # or: npm run dev  (uses --watch for auto-reload)
```
The backend will start on http://localhost:3001

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 in your browser.
The frontend automatically proxies /api requests to the backend.

### 3. Analytics (optional)
```bash
cd analytics
pip install -r requirements.txt
python analyze.py facebook/react
# or:
python analyze.py https://github.com/vercel/next.js
```
Make sure the backend is running first.

## Optional: GitHub Token
To get 5,000 API requests/hour instead of 60, add your GitHub token:
```bash
# In the backend folder:
export GITHUB_TOKEN=your_token_here
node server.js
```

## Making changes

- **Change a component**: edit any file in `frontend/src/components/`
- **Add a new API endpoint**: add a new `app.get(...)` block in `backend/server.js`
- **Change the design**: edit `frontend/src/styles.css` (CSS variables at the top control colors)
- **Add analytics**: extend `analytics/analyze.py`
