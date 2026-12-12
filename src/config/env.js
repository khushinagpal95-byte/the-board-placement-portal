import { resolveApiUrl } from "./resolveApiUrl.js";

/* ---------------------------------------------------------
   ENVIRONMENT VARIABLES (Vite)
   - Vite only exposes variables that start with VITE_ to the browser code.
   - They are read at BUILD time and copied into the bundle as plain text.
     => Never put passwords, tokens or API secrets in a VITE_ variable:
        anyone can read them in the browser. This app needs no secrets.
   - Set them in a `.env` file locally, or in the Vercel / Netlify dashboard.
   - See .env.example and DEPLOYMENT.md.
--------------------------------------------------------- */

// Address of the live jobs API. If VITE_JOBS_API_URL is missing, the original
// Arbeitnow address is used (see resolveApiUrl.js).
export const JOBS_API_URL = resolveApiUrl(import.meta.env.VITE_JOBS_API_URL);
