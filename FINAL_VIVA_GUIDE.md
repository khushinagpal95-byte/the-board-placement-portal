# Final viva guide (new topics)

## In simple words

- **Jest**: a program that runs your test files and says pass or fail. **React Testing Library**: lets a test open a component and click/type like a user.
- **Unit / integration / UI test**: one function / several parts together (page + store + router) / one component's look and behaviour.
- **Mock**: a fake replacement (for example a fake `fetch`) so tests are fast and need no internet.
- **React.memo**: "do not redraw this component if its props are the same." **useMemo**: remember a calculated value. **useCallback**: remember a function so its identity stays the same.
- **Lazy loading / code splitting**: download a page's code only when it is first opened.
- **Environment variable**: a setting kept outside the code (like the API address) so it can differ per deployment.
- **Production build**: the optimised version of the app that is actually deployed.

## Where each concept is

| Concept | File |
|---|---|
| Jest config / test setup | `jest.config.cjs`, `src/test/setupTests.js` |
| Unit tests | `src/__tests__/unit/` |
| Component tests | `src/__tests__/components/`, `dashboard/DashboardComponents.test.jsx` |
| Integration tests | `src/__tests__/integration/`, `dashboard/InsightsPages.test.jsx` |
| API mocking | `unit/jobsApi.test.js`, `integration/LiveJobsPanel.test.jsx` |
| `React.memo` | `JobRow.jsx`, `LiveJobRow.jsx`, `components/dashboard/*` |
| `useMemo` | `BrowseJobs.jsx`, `LiveJobsPanel.jsx`, `*Insights.jsx`, `DonutChart.jsx` |
| `useCallback` | `BrowseJobs.jsx` (`openJob`) |
| Lazy loading + Suspense | `App.jsx`, `PortalLayout.jsx`, `PageLoader.jsx` |
| Error boundary | `ErrorBoundary.jsx` |
| Dashboard | `pages/*/…Insights.jsx`, `utils/dashboardStats.js`, `components/dashboard/` |
| Env variables | `src/config/env.js`, `.env.example` |
| Deployment | `vercel.json`, `netlify.toml`, `public/_redirects` |

## Questions and answers

1. **Why did you add tests?** To prove features work and to catch bugs when code changes. They run with `npm test`.
2. **Difference between Jest and React Testing Library?** Jest runs tests and checks results; RTL renders components and finds elements like a user would.
3. **Why jsdom?** Tests run in Node, which has no browser. jsdom gives a fake `document` and `localStorage`.
4. **Why do you query by role/label, not by class name?** It tests what the user sees, so tests survive styling changes and also check accessibility.
5. **What is mocking and why?** Replacing real parts (the API) with fakes so tests are fast, repeatable and offline.
6. **How did you test the loading, error and retry states?** `fetch` is mocked to wait, reject, then succeed; the test clicks Retry (`LiveJobsPanel.test.jsx`).
7. **Why is `import.meta.env` replaced in tests?** Jest does not understand it (it is Vite-only), so `jest.config.cjs` maps `config/env.js` to a mock.
8. **What does `React.memo` do and why not use it everywhere?** It skips re-rendering when props are equal. Checking props has a cost, so only use it for components that re-render often with the same props, like job rows while typing.
9. **Why did you change `JobRow`'s handlers to take the job id?** `memo` compares props. A new arrow function per row is a new prop every render and defeats memo. One stable function that receives the id fixes it.
10. **useMemo vs useCallback?** `useMemo` caches a value; `useCallback` caches a function.
11. **What is code splitting?** Building separate JavaScript files for parts of the app. We do it with `React.lazy(() => import(...))`; Vite creates one file per page.
12. **What does Suspense do?** Shows a fallback (the spinner) while a lazy component is loading.
13. **Why is `RolePicker` not lazy?** Every visitor needs it at once; splitting it would add a delay.
14. **How do you check that splitting works?** `npm run build` prints several files in `dist/assets`; the Network tab shows a page's file loading on first visit.
15. **What is an error boundary and why a class?** A component that catches errors from children and shows a fallback instead of a white screen. React offers this only through class lifecycle methods.
16. **Where does the dashboard data come from? Is it real?** From the Zustand store (demo data in this browser). It is labelled Demo data and is not real placement data.
17. **Why plain functions in `dashboardStats.js`?** Easy to test and reuse; the pages just display the result.
18. **How is the donut chart drawn?** SVG circles; each slice uses `strokeDasharray` for its length and `strokeDashoffset` for its start.
19. **How did you make charts accessible?** Numbers are also text, charts have `aria-label`, progress bars use `role="progressbar"`, cards are labelled regions.
20. **What are environment variables?** Settings outside the code. In Vite only `VITE_` ones reach the browser, and they are public.
21. **Can I hide an API key in a `VITE_` variable?** No. It ends up in the built JavaScript. Keys need a backend; this app uses none.
22. **Why does refreshing `/student/applications` need a redirect rule?** The server only has `index.html`; the rewrite serves it and React Router shows the page.
23. **Difference between `npm run dev` and `npm run build`?** Dev is a fast server for developing with warnings; build creates the minified, optimised files for deployment.
24. **How do you deploy on Vercel / Netlify?** Push to GitHub, import the repo, build command `npm run build`, output `dist`, add env variables, deploy (see DEPLOYMENT.md).
25. **What did you NOT change?** The existing features, the design and the architecture. New work was added in new files with small edits (see CHANGES.md).
