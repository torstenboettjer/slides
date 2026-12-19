import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const port = Number(process.env.PORT ?? 4173);
const defaultSlug = process.env.DECK_SLUG ?? "example-control-plane";
const distRoot = path.resolve("dist");
const decksRoot = path.resolve("decks");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url ?? "/").split("?")[0].replace(/^\/+/, "");
  const parts = urlPath.split("/").filter(Boolean);

  let slug = defaultSlug;
  let relPath = "";
  if (parts.length > 0 && fs.existsSync(path.join(distRoot, parts[0], "index.html"))) {
    slug = parts[0];
    relPath = parts.slice(1).join("/");
  } else {
    relPath = parts.join("/");
  }

  let filePath = path.join(distRoot, slug, relPath || "index.html");
  if (!fs.existsSync(filePath) && relPath.startsWith("assets/")) {
    filePath = path.join(decksRoot, slug, relPath);
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distRoot, slug, "index.html");
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": mimeTypes[ext] ?? "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Serving multi-deck dist/ at http://127.0.0.1:${port} (default: ${defaultSlug})`);
});
