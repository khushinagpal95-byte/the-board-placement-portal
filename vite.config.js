import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    // PRODUCTION BUILD (npm run build -> dist/)
    // Library code (react, router, zustand) rarely changes, so we put it in its own
    // files. Browsers keep them cached between deployments; only our own code is re-downloaded.
    // Page-level code splitting is done separately with React.lazy in App.jsx.
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "state-vendor": ["zustand"],
        },
      },
    },
  },
});
