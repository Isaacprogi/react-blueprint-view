import { readFileSync } from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/**
 * The library injects its own styles at runtime. style.css is still published
 * so that existing `react-blueprint-view/style.css` imports keep working.
 */
function emitStylesheet(): Plugin {
  return {
    name: "emit-stylesheet",
    apply: "build",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "style.css",
        source: readFileSync(path.resolve(__dirname, "src/index.css"), "utf8"),
      });
    },
  };
}

// VS Code terminals on Windows can start in "c:\\" instead of "C:\\", which makes
// Vitest load itself twice and fail.
const root = __dirname.replace(/^[a-z]:/, (drive) => drive.toUpperCase());

export default defineConfig({
  root,

  plugins: [
    react(),
    dts({ rollupTypes: true, entryRoot: "src" }),
    emitStylesheet(),
  ],

  build: {
    copyPublicDir: false,
    lib: {
      entry: path.resolve(__dirname, "src/index.ts"),
      formats: ["es", "cjs"],
      fileName: (format) => `index.${format}.js`,
    },
    rollupOptions: {
      external: ["react", "react-dom", /^react\/jsx/],
      // Lets Next.js server components import the provider directly.
      output: { banner: '"use client";' },
    },
    minify: "terser",
    terserOptions: { compress: { directives: false } },
  },

  test: {
    environment: "jsdom",
    // Without this, `?inline` css imports are blank in tests.
    css: true,
  },
});
