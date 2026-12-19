# Creating browser based presentations with mdx

*MDX* lets you write standard Markdown for prose, headings, lists, and tables while embedding React components directly inside your slides. In this repository, `deck.mdx` is compiled with Vite and React 19 into a self-contained single-file bundle (`dist/<slug>/index.html`) via `vite-plugin-singlefile`, which both browser previews and headless PDF exports consume.

A few conventions keep decks portable across both targets:
* **No per-file imports:** Components are injected globally through `MDXProvider` in `src/main.tsx`, so keep `deck.mdx` free of `import`/`export` statements.
* **Asset resolution over raw paths:** Relative image paths are intercepted by `DeckImage` and resolved through `src/deck-assets.ts` so SVGs and rasters stay inlined in the single-file output.
* **Deterministic layout:** Slide structure (`<Slide>`, `<Split>`, `<Callout>`) and charts (`<Chart>`) stay declarative so print/PDF pagination matches the live deck.

## Authoring Decks (`deck.mdx`)

Each presentation lives in its own folder under `decks/<slug>/`:

```text
decks/
  <slug>/
    deck.mdx
    assets/          # Per-deck SVGs, PNGs, JPGs, WebPs
```

### Build and export

```bash
pnpm run check
just present <slug>   # Build + serve locally at [http://127.0.0.1:4173](http://127.0.0.1:4173)
just compile <slug>   # Build + export PDF to out/<slug>.pdf
```

### Available MDX Components

All components are registered globally in `src/main.tsx` via `<MDXProvider>`—no `import` or `export` statements are needed (or allowed) inside `deck.mdx`.

#### `<Slide>`
Wraps each slide.
* `title` (optional): Header text
* `layout` (optional): `"default"` | `"center"`

```mdx
<Slide title="Control Plane vs. Orchestrator">
  - Orchestrators fire imperative scripts
  - Controllers continuously reconcile state
</Slide>
```

#### `<Split>` & `<Callout>`
Two-column layout and highlighted callout box.
* `<Split ratio="50/50 | 60/40 | 40/60">`
* `<Callout title="..." tone="neutral | accent | warn">`

```mdx
<Split ratio="60/40">
  <div>Left column content</div>
  <Callout title="Key Shift" tone="accent">
    Move from how to deploy to what must be true.
  </Callout>
</Split>
```

#### `<Code>`
Labeled code block.

```mdx
<Code lang="rust" title="reconcile.rs">
```rust
fn reconcile(desired: &Graph, actual: &Graph) -> Vec<Action> {
  desired.diff(actual)
}
```
</Code>
```

#### `<Chart>`
Data-driven bar or pie charts defined in `src/components/Chart.tsx`.

---

## Adding SVGs, Diagrams & Images

Place deck-specific assets in `decks/<slug>/assets/` (or shared assets in `src/assets/`). `src/deck-assets.ts` automatically discovers `{svg,png,jpg,jpeg,webp}` files via `import.meta.glob` and lets `vite-plugin-singlefile` inline them into `dist/<slug>/index.html`.

### Option 1: Markdown Image Syntax (Recommended for files)
Standard Markdown images are mapped to `DeckImage` in `src/main.tsx` and resolved through `src/deck-assets.ts`:

```mdx
![Stateless gateway with in-memory graph](assets/arch.svg)
```

You can reference the file as `assets/arch.svg`, `./assets/arch.svg`, or `arch.svg`. Avoid `/slides/assets/...` paths, as they break in single-file builds and headless PDF exports.

### Option 2: `<Diagram>` Component (Inline SVG or Asset Prop)
Use `<Diagram>` when you want a `<figure>` wrapper with an optional single caption:

* **Inline SVG** (crisp vector output in both browser and PDF):
  ```mdx
  <Diagram alt="Stateless gateway with in-memory graph" caption="Stateless gateway with in-memory graph">
    <svg viewBox="0 0 800 220" width="800" height="220" xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)">
      <!-- shapes -->
    </svg>
  </Diagram>
  ```
* **Raw SVG / URL prop:** Supports `svg` (raw markup string) or `src` (data URI / resolved asset URL).

> **Note:** To avoid duplicate text under a diagram, only pass `caption` if you want a visible label below the graphic; `alt` is used for accessibility and fallback text.

### Edge Cases
* If two decks both contain `assets/arch.svg`, pass the deck-qualified path (`<slug>/assets/arch.svg`) so the registry resolves the right file.
* In `src/main.tsx`, keep component declarations (`Slide`, `Split`, `Callout`, `Code`) **above** `const mdxComponents = { ... }` to prevent Temporal Dead Zone (`ReferenceError: Cannot access '...' before initialization`) crashes in the bundled single-file output.

