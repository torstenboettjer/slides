import fs from "node:fs";
import path from "node:path";

const decksDir = path.resolve("decks");
if (!fs.existsSync(decksDir)) {
  console.error("Missing decks/ directory");
  process.exit(1);
}

const slugs = fs
  .readdirSync(decksDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

const allowedTags = new Set(["Slide", "Split", "Callout", "Diagram", "Code", "Chart"]);
let errors = 0;

for (const slug of slugs) {
  const mdxPath = path.join(decksDir, slug, "deck.mdx");
  if (!fs.existsSync(mdxPath)) {
    console.error(`[${slug}] missing deck.mdx`);
    errors++;
    continue;
  }

  const src = fs.readFileSync(mdxPath, "utf8");

  if (/^\s*(import|export)\s+/m.test(src)) {
    console.error(`[${slug}] MDX must not contain import/export statements`);
    errors++;
  }
  if (/<(div|span|style|script|iframe)\b/i.test(src)) {
    console.error(`[${slug}] raw HTML tags are disallowed`);
    errors++;
  }

  const stripped = src
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]+`/g, "");

  for (const match of stripped.matchAll(/<\/?([A-Z][A-Za-z0-9]*)\b/g)) {
    const tag = match[1];
    if (!allowedTags.has(tag)) {
      console.error(`[${slug}] disallowed component <${tag}>`);
      errors++;
    }
  }
}

if (errors > 0) {
  process.exit(1);
}
console.log(`Validated ${slugs.length} deck(s) cleanly.`);
