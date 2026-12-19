set shell := ["bash", "-euo", "pipefail"]

default_deck := "example-control-plane"
port := env_var_or_default("PORT", "4173")

# List available presentation slugs under decks/
list:
    @find decks -mindepth 1 -maxdepth 1 -type d -exec basename {} \; | sort

# Scaffold a new presentation directory
new deck:
    node scripts/new-deck.mjs {{deck}}

# Build a single presentation bundle (dist/<deck>/index.html)
build deck=default_deck:
    node scripts/build-deck.mjs {{deck}}

# Build all presentations
build-all:
    node scripts/build-deck.mjs --all

# Build and serve a presentation locally for live presenting
present deck=default_deck:
    #!/usr/bin/env bash
    set -euo pipefail
    node "{{justfile_directory()}}/scripts/build-deck.mjs" "{{deck}}"
    DECK_SLUG="{{deck}}" PORT="{{port}}" node "{{justfile_directory()}}/scripts/serve-dist.mjs"

# Build and export a presentation to PDF via headless Chromium
compile deck=default_deck:
    #!/usr/bin/env bash
    set -euo pipefail
    node "{{justfile_directory()}}/scripts/build-deck.mjs" "{{deck}}"
    mkdir -p out
    browser="$(command -v chromium || command -v google-chrome || command -v chromium-browser || true)"
    if [ -z "$browser" ]; then
      echo "Error: no headless Chromium/Chrome binary found in PATH." >&2
      exit 1
    fi
    "$browser" \
      --headless \
      --disable-gpu \
      --no-sandbox \
      --print-to-pdf="out/{{deck}}.pdf" \
      --print-to-pdf-no-header \
      "file://$(pwd)/dist/{{deck}}/index.html"
    echo "Wrote out/{{deck}}.pdf"
