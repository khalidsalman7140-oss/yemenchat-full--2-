import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const rawPort = process.env.PORT;
const port = rawPort ? Number(rawPort) : 4173;

if (rawPort !== undefined && (Number.isNaN(port) || port <= 0)) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH ?? "/";

if (process.env.REPL_ID !== undefined && process.env.BASE_PATH === undefined) {
  console.warn(
    "BASE_PATH is not set. Using default '/' for this build.",
  );
}

export default defineConfig({
  base: basePath,
  plugins: (async () => {
    const list = [react(), tailwindcss({ optimize: false })];
    try {
      const runtime = await import("@replit/vite-plugin-runtime-error-modal");
      list.push((runtime && (runtime.default ?? runtime))());
    } catch {
      // plugin not available — ignore
    }

    if (process.env.NODE_ENV !== "production" && process.env.REPL_ID !== undefined) {
      try {
        const cart = await import("@replit/vite-plugin-cartographer");
        list.push(cart.cartographer({ root: path.resolve(import.meta.dirname, "..") }));
      } catch {}
      try {
        const banner = await import("@replit/vite-plugin-dev-banner");
        list.push(banner.devBanner());
      } catch {}
    }

    return list;
  })(),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
