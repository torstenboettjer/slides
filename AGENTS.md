# Slide Deck Authoring Rules (`AGENTS.md`)

You edit **only** the target presentation's `decks/<slug>/deck.mdx` (and assets in `decks/<slug>/assets/`). Do NOT edit `src/`, `styles.css`, `scripts/`, or config files.

## Core Constraints
- Use **only** the 6 components below. No raw HTML (`<div>`, `<span>`, `<style>`), no inline CSS, no `import`/`export`.
- **Blank lines:** Always put a blank line inside JSX tags when mixing Markdown lists/text with components, or MDX will fail to parse.
- **Density:** Max 4 bullets per slide, max 12 words per bullet. Split dense ideas into two `<Slide>` blocks.
- **One top-level element:** Every slide is a `<Slide>` block at column 0. No nesting `<Slide>` inside `<Slide>`.
- **Reference deck:** Keep `decks/example-control-plane/` intact as the reference example.
- **Verify:** After every edit, run `pnpm deck:build <slug>`. Fix any syntax/TSX errors before finishing.

## Component Schema (6 Allowed)

### 1. `<Slide>`
Root container for one 16:9 slide.
- Props: `title` (string, required), `notes` (string, optional speaker notes), `layout` (`"default" | "center"`, optional).

### 2. `<Split>`
Two-column horizontal layout. Must have **exactly 2** direct children.
- Props: `ratio` (`"50/50" | "60/40" | "40/60"`, optional, default `"50/50"`).

### 3. `<Callout>`
Highlighted statement or key takeaway box.
- Props: `title` (string, optional), `tone` (`"neutral" | "accent" | "warn"`, optional).

### 4. `<Diagram>`
Renders a local asset from `decks/<slug>/assets/`. Never generate inline `<svg>` in MDX.
- Props: `src` (string, required, filename only), `caption` (string, optional).

### 5. `<Code>`
Syntax-highlighted code block.
- Props: `lang` (string, required), `title` (string, optional).

### 6. `<Chart>`
Data-driven bar or pie/donut chart rendered via the shared `Chart` component.
- Props: `type` (`"bar" | "pie"`, required), `title` (string, optional), `unit` (string, optional), `data` (`Array<{ label: string; value: number; color?: string }>`, required, keep to 3-6 items).
