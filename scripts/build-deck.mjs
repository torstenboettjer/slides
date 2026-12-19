import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const buildAll = args.includes("--all");
const slugs = buildAll
  ? fs
      .readdirSync(path.resolve("decks"), { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join("decks", d.name, "deck.mdx")))
      .map((d) => d.name)
  : args.filter((a) => !a.startsWith("-"));

if (slugs.length === 0) {
  console.error("Usage: node scripts/build-deck.mjs <slug> | --all");
  process.exit(1);
}

for (const slug of slugs) {
  const deckFile = path.resolve("decks", slug, "deck.mdx");
  if (!fs.existsSync(deckFile)) {
    console.error(`Missing deck file: ${deckFile}`);
    process.exit(1);
  }
  const outDir = path.join("dist", slug);
  execFileSync("pnpm", ["exec", "vite", "build"], {
    stdio: "inherit",
    env: { ...process.env, DECK_SLUG: slug, DECK_OUT_DIR: outDir },
  });
}
