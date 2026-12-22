import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { version } from "./package.json";

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "out/main",
      rollupOptions: { input: { index: resolve(__dirname, "src/main/index.ts") } },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    // Nell'app pacchettizzata npm_package_version non esiste: la versione entra al build.
    define: { __APP_VERSION__: JSON.stringify(version) },
    build: {
      outDir: "out/preload",
      rollupOptions: {
        input: {
          index: resolve(__dirname, "src/preload/index.ts"),
          // Finestre degli artefatti. File a sé: in sandbox un preload non può importarne altri.
          artifact: resolve(__dirname, "src/preload/artifact-preload.ts"),
        },
      },
    },
  },
  renderer: {
    root: "src/renderer",
    plugins: [react()],
    // CSS semplice: senza questo Vite risale al postcss.config della web app
    // (Tailwind), che nel desktop non è installato.
    css: { postcss: {} },
    build: {
      outDir: "../../out/renderer",
      rollupOptions: { input: { index: resolve(__dirname, "src/renderer/index.html") } },
    },
  },
});
