import { defineConfig } from "vite";
import { sveltekit } from "@sveltejs/kit/vite";
// Tauri doesn't have a Node.js server to do proper SSR
// so we use adapter-static with a fallback to index.html to put the site in SPA mode
// See: https://svelte.dev/docs/kit/single-page-apps
// See: https://v2.tauri.app/start/frontend/sveltekit/ for more info
import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
// @ts-expect-error type error without @types/node package
import process from "node:process";
const host = process.env.TAURI_DEV_HOST;

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({
        fallback: "index.html",
      }),
      alias: {
        // Kept as an alias (deprecated in SvelteKit 3 in favour of #lib subpath
        // imports) because extension UI imports from $lib (docs/EXTENSIONS.md).
        $lib: "src/lib",
        // Extension UI slot (docs/EXTENSIONS.md). Community builds use the empty
        // components in src/lib/pro; other builds set YAPE_PRO_UI to their own folder.
        $pro: process.env.YAPE_PRO_UI || "src/lib/pro",
      },
      // A desktop app updates through the Tauri updater, not by redeploying,
      // so don't poll for new frontend versions.
      version: { pollInterval: 0 },
    }),
  ],

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || "127.0.0.1",
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
}));
