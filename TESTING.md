# Testing guide

## Setup

| Package | Purpose |
|---|---|
| `jest` | test runner and `expect` |
| `jest-environment-jsdom` | fake browser (document, localStorage) for React |
| `babel-jest`, `@babel/preset-env`, `@babel/preset-react` | convert JSX / `import` for Jest (`babel.config.cjs`) |
| `@testing-library/react` | render components, find elements like a user |
| `@testing-library/user-event` | realistic typing and clicking |
| `@testing-library/jest-dom` | matchers such as `toBeInTheDocument()` |

Config: `jest.config.cjs`, `babel.config.cjs`, `src/test/setupTests.js`.
`config/env.js` uses `import.meta.env` (Vite only), so Jest swaps it for `src/test/envMock.js` (a fake API address).

## Commands

```bash
npm install
npm test               # run everything once
npm run test:watch     # re-run on change
npm run test:coverage  # coverage table
npx jest validators    # only files whose name contains "validators"
```

## Test types and files (`src/__tests__/`)

| Type | Files | What is checked |
|---|---|---|
| Unit | `unit/validators`, `jobFilters`, `jobForm`, `storage`, `savedState`, `resolveApiUrl`, `dashboardStats`, `useJobStore`, `jobsApi` | pure functions, store actions, API service with mocked `fetch` |
| Hooks | `hooks/useDebounce`, `useLiveJobs` | fake timers; loading / error / retry |
| Component (UI) | `components/*`, `dashboard/DashboardComponents` | Pagination, Tabs, Pill, TextField, Modal, Toast, JobRow, StatusStepper, ProtectedRoute, ErrorBoundary, PageLoader, StatCard, BarChart, DonutChart, ProgressBar, EmptyState |
| Integration | `integration/*`, `dashboard/InsightsPages` | real pages + real store + router: browse (search, filters, sort, pagination, save, open), live jobs (loading, error, retry, empty), job detail (apply, rollback), profile validation and resume upload, recruiter CRUD, both dashboards, whole-app routing with lazy pages |

Every group covers success, invalid input, empty states and error states where they exist.

## Important cases

- Validation messages for profile and job forms, resume type and size.
- Filters combine correctly; `sortJobs` never changes the original array; `paginate` clamps bad page numbers.
- Saved localStorage data loads unchanged; broken or wrong-shaped data falls back to defaults.
- API: HTML stripped, `<script>` removed, unsafe `javascript:` links dropped, network error / bad status / bad JSON / bad shape give readable messages.
- Deleting a job also removes its saved id, application and applicants.
- Dashboard numbers (shortlist rate, funnel, averages) and their empty states.
- Route guard redirects, 404 pages, lazy pages load, a deep link renders directly.

## How mocking works

`global.fetch = jest.fn()` replaces the network. `jest.mock("../../services/jobsApi.js")` replaces a whole module.
The Zustand store is shared, so tests call `resetStore()` first; `localStorage` is cleared before every test in `setupTests.js`.

## Troubleshooting

- `Cannot use import.meta outside a module`: a file other than `config/env.js` reads `import.meta.env`. Keep that in `config/env.js` only.
- Slow or timing-related failures on the search tests: the debounce is 400 ms; use `await screen.findBy...` (it waits), not `getBy...`.
- `SyntaxError: Cannot use import statement`: make sure `babel.config.cjs` and `jest.config.cjs` keep the `.cjs` extension.
