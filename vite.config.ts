import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import { viteSingleFile } from "vite-plugin-singlefile";
import path from "node:path";

const deckSlug = process.env.DECK_SLUG ?? "example-control-plane";
const deckEntry = path.resolve("decks", deckSlug, "deck.mdx");
const outDir = process.env.DECK_OUT_DIR ?? path.join("dist", deckSlug);

export default defineConfig({
  plugins: [
    {
      name: "virtual-deck-entry",
      resolveId(id) {
        if (id === "virtual:deck") return "\0virtual:deck";
      },
      load(id) {
        if (id === "\0virtual:deck") {
          return `export { default } from ${JSON.stringify(deckEntry)};`;
        }
      },
    },
    mdx({ providerImportSource: "@mdx-js/react" }),
    react(),
    viteSingleFile(),
  ],
  build: {
    outDir,
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
  },
});
