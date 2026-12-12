# Build and deployment

## 1. Production build

```bash
npm install
npm run build      # creates dist/
npm run preview    # open the printed address to test the production build
```

`dist/` holds `index.html` and hashed files in `assets/`: one file per lazy page plus `react-vendor` and `state-vendor`.
Production differs from `npm run dev`: code is minified, React runs without dev warnings, files are cached for a year (names change when code changes).
Always run `npm run preview` once before deploying, and open a nested URL such as `/student/insights` directly.

## 2. Environment variables

| Name | Required | Meaning |
|---|---|---|
| `VITE_JOBS_API_URL` | no | Live jobs API address. Default: `https://www.arbeitnow.com/api/job-board-api` |

- Local: copy `.env.example` to `.env` (git ignores `.env`).
- Hosting: add the same name in the dashboard (below), then **redeploy**. Values are baked in at build time.
- Variables starting with `VITE_` are **public** (visible in the browser). Never put passwords, tokens or secret keys there. This project has no secrets.

## 3. Single-page-app fallback

React Router changes the URL in the browser, but the server only has `index.html`. Without a rule, refreshing `/student/applications` is a 404.
Included: `vercel.json` (rewrite), `netlify.toml` (redirect) and `public/_redirects` (Netlify, copied into `dist/`).

## 4. Deploy to Vercel

1. Push the project to GitHub.
2. vercel.com > **Add New > Project** > import the repository.
3. Framework preset: **Vite** (detected). Build command `npm run build`, output `dist` (already in `vercel.json`).
4. Optional: **Settings > Environment Variables** > add `VITE_JOBS_API_URL`.
5. Deploy. Test by opening `https://<your-app>.vercel.app/student/insights` directly.

CLI alternative: `npm i -g vercel`, then `vercel` and `vercel --prod`.

## 5. Deploy to Netlify

1. Push to GitHub.
2. app.netlify.com > **Add new site > Import an existing project** > choose the repository.
3. Build command `npm run build`, publish directory `dist` (already in `netlify.toml`).
4. Optional: **Site configuration > Environment variables** > add `VITE_JOBS_API_URL`.
5. Deploy and test a nested URL.

Drag-and-drop alternative: run `npm run build`, then drag the `dist` folder onto app.netlify.com/drop.

## 6. After deploying: checklist

- Open the live URL, pick a role, browse jobs, open Insights.
- Refresh on a nested URL (no 404).
- Live jobs tab loads (or shows the error with Retry offline).
- Browser console has no red errors.

## 7. Notes

- `package-lock.json` must be refreshed after adding the test packages: run `npm install` once and commit the updated lock file.
- Data is stored in each visitor's own browser (`localStorage`). There is no server or database.
