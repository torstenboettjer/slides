const DECK_ASSETS = import.meta.glob("../decks/**/assets/*.{svg,png,jpg,jpeg,webp}", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

const SHARED_ASSETS = import.meta.glob("./assets/*.{svg,png,jpg,jpeg,webp}", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

let cachedAssetMap: Record<string, string> | null = null;

function registerAssets(
  target: Record<string, string>,
  entries: Record<string, string>,
  prefixToStrip: RegExp,
) {
  for (const [globPath, url] of Object.entries(entries)) {
    if (typeof url !== "string") continue;
    const normalized = globPath.replace(prefixToStrip, "");
    target[normalized] ??= url;
    target[`./${normalized}`] ??= url;

    const parts = normalized.split("/");
    const assetsIdx = parts.indexOf("assets");
    if (assetsIdx !== -1) {
      const fromAssets = parts.slice(assetsIdx).join("/");
      target[fromAssets] ??= url;
      target[`./${fromAssets}`] ??= url;
    }

    const filename = parts[parts.length - 1];
    target[filename] ??= url;
  }
}

function getAssetMap(): Record<string, string> {
  if (cachedAssetMap) return cachedAssetMap;

  const map: Record<string, string> = {};
  registerAssets(map, SHARED_ASSETS, /^\.\//);
  registerAssets(map, DECK_ASSETS, /^\.\.\/decks\//);
  cachedAssetMap = map;
  return map;
}

export function resolveDeckAsset(src: string | undefined): string | undefined {
  if (!src) return undefined;
  if (/^(data:|blob:|https?:\/\/)/.test(src)) return src;
  return undefined;
}
