# Changes made for the final evaluation

## Existing files modified (smallest possible change)

| File | Change | Reason |
|---|---|---|
| `src/App.jsx` | page imports became `React.lazy`; added `Suspense`, `ErrorBoundary`; two `insights` routes | lazy loading, crash protection, dashboards |
| `src/components/PortalLayout.jsx` | `Suspense` around `<Outlet />`, skip link, `#main-content` wrapper | nav bar stays visible while a page loads; accessibility |
| `src/components/NavBar.jsx` | "Insights" link for both roles; root `div` became `<nav aria-label>` | reach the dashboards; landmark |
| `src/components/JobRow.jsx` | wrapped in `React.memo`; handlers receive the job id | memoisation needs stable handlers |
| `src/components/LiveJobRow.jsx` | wrapped in `React.memo` | skip unchanged rows |
| `src/components/LiveJobsPanel.jsx` | `useMemo` for search/sort/paginate | avoid repeating work on each render |
| `src/pages/student/BrowseJobs.jsx` | `useMemo` for the list, `useCallback` `openJob`, passes stable handlers | performance; behaviour unchanged |
| `src/services/jobsApi.js` | API address imported from `config/env.js` (default unchanged) | environment variable |
| `src/index.css` | CSS appended at the end (spinner, focus outline, skip link, dashboard grid) | new UI; original CSS untouched |
| `vite.config.js` | `build.rollupOptions.output.manualChunks` | vendor chunks |
| `index.html` | description, theme colour, favicon, `<noscript>` | production polish |
| `package.json` | test scripts, test devDependencies, `engines` | testing |
| `.gitignore` | `.env*`, `coverage` | keep local env files and reports out of git |
| `README.md`, `PROJECT_GUIDE.md` | new sections appended; original text kept | documentation |

## New files

Config/deploy: `jest.config.cjs`, `babel.config.cjs`, `.env.example`, `.nvmrc`, `vercel.json`, `netlify.toml`, `public/_redirects`, `public/favicon.svg`.
Docs: `TESTING.md`, `DEPLOYMENT.md`, `FINAL_VIVA_GUIDE.md`, `SYLLABUS_MAPPING.md`, `CHANGES.md`.
Source: `src/config/{env,resolveApiUrl}.js`, `src/components/{ErrorBoundary,PageLoader}.jsx`,
`src/components/dashboard/{StatCard,DashboardCard,BarChart,DonutChart,ProgressBar,EmptyState}.jsx`,
`src/pages/student/StudentInsights.jsx`, `src/pages/recruiter/RecruiterInsights.jsx`,
`src/utils/dashboardStats.js`, `src/hooks/usePageTitle.js`.
Tests: `src/test/*` (5 helper files) and 25 test files under `src/__tests__/`.
