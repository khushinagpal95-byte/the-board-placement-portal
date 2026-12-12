# Syllabus mapping - Front End Engineering-II (25CSE0203)

## A. Topics already covered up to Continuous Evaluation-II (unchanged)

| Topic | Status | Where |
|---|---|---|
| Components, JSX, props, state, Hooks | Done | all of `src/components`, `src/pages` |
| Custom hooks, reusable components | Done | `useForm`, `useDebounce`, `useLiveJobs`, `TextField`, `Modal` ... |
| React Router (nested, dynamic, protected, 404) | Done | `App.jsx`, `ProtectedRoute.jsx` |
| Context API, Zustand | Done | `context/`, `store/useJobStore.js` |
| Forms and validation | Done | `useForm`, `utils/validators.js` |
| Modal, tabs, dropdowns, toast | Done | `Modal`, `Tabs`, selects, `Toast` |
| Search, filter, sort, pagination, debounce | Done | `BrowseJobs`, `utils/jobFilters.js` |
| REST API (fetch), loading/error/retry, CRUD | Done | `services/jobsApi.js`, `LiveJobsPanel`, recruiter pages |
| Third-party API | Done | Arbeitnow API |

## B. Remaining topics (lectures 73 onward) - now implemented

| Syllabus topic | Implementation | Files |
|---|---|---|
| Testing basics with Jest and React Testing Library | Jest + RTL setup, unit / integration / UI tests, mocked API | `jest.config.cjs`, `babel.config.cjs`, `src/test/`, `src/__tests__/`, TESTING.md |
| Performance: memoization | `React.memo`, `useMemo`, `useCallback` | `JobRow`, `LiveJobRow`, `BrowseJobs`, `LiveJobsPanel`, dashboard components |
| Performance: lazy loading, code splitting | `React.lazy` + `Suspense` + `PageLoader`; vendor chunks | `App.jsx`, `PortalLayout.jsx`, `PageLoader.jsx`, `vite.config.js` |
| Re-render analysis | stable handlers + memoised rows (profile with React DevTools) | `BrowseJobs.jsx`, `JobRow.jsx`, PROJECT_GUIDE section 12 |
| Production-ready React best practices | error boundary, loading/empty states, accessibility, responsive grid, clean structure | `ErrorBoundary.jsx`, `index.css`, `NavBar.jsx`, `PortalLayout.jsx` |
| Mini project: tested dashboard component set | Placement / Hiring Insights + reusable components + tests | `components/dashboard/`, `pages/*/…Insights.jsx`, `utils/dashboardStats.js`, `__tests__/dashboard/` |
| Build and deployment workflow | Vite production build, preview, chunking | `vite.config.js`, DEPLOYMENT.md |
| Environment variables and production config | `VITE_JOBS_API_URL`, `.env.example`, `.gitignore` | `config/env.js`, `.env.example` |
| Deployment on Vercel / Netlify | config + SPA fallback + instructions | `vercel.json`, `netlify.toml`, `public/_redirects`, DEPLOYMENT.md |
| Final capstone | all of the above in one app | the whole project |
