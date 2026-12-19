import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Usage: pnpm deck:new <slug>   (lowercase letters, digits, hyphens)");
  process.exit(1);
}

const deckDir = path.resolve("decks", slug);
const assetsDir = path.join(deckDir, "assets");
const mdxPath = path.join(deckDir, "deck.mdx");

if (fs.existsSync(mdxPath)) {
  console.error(`Deck already exists: decks/${slug}/deck.mdx`);
  process.exit(1);
}

fs.mkdirSync(assetsDir, { recursive: true });

const title = slug
  .split("-")
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(" ");

const template = `<Slide title="${title}" layout="center" notes="Opening slide.">

# ${title}

Key thesis goes here

</Slide>

<Slide title="Summary">

- Point one
- Point two

</Slide>
`;

fs.writeFileSync(mdxPath, template, "utf8");
console.log(`Created decks/${slug}/deck.mdx and decks/${slug}/assets/`);
