import { createRequire } from "node:module";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const hunspellEntry = createRequire(import.meta.url).resolve("hunspell-asm");

export default defineConfig({
  optimizeDeps: { include: ["hunspell-asm"] },
  resolve: {
    tsconfigPaths: true,
    alias: [
      // These packages' ESM builds call the nanoid namespace as a function.
      { find: /^hunspell-asm$/, replacement: hunspellEntry },
      {
        find: /^emscripten-wasm-loader$/,
        replacement: createRequire(hunspellEntry).resolve("emscripten-wasm-loader"),
      },
    ],
  },
  plugins: [
    tailwindcss(),
    tanstackStart({ server: { entry: "server" } }),
    nitro({ preset: "node-server" }),
    react(),
  ],
});
