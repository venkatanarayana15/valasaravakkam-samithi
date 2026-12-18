/**
 * Copy the admin SPA into the Next public folder so it can be served at
 * /admin on the deployed site (Slate). The admin/public copy stays the source
 * of truth for the standalone admin server; paths are rewritten from /_ui/ to
 * relative ones and, when NEXT_PUBLIC_FUNCTION_URL is set at build time, the
 * Catalyst function URL is baked in as the default API base.
 *
 * Usage: npm run sync:admin   (also runs automatically in build:slate)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "admin", "public");
const DEST = path.join(ROOT, "public", "admin");
const FUNCTION_URL = (process.env.NEXT_PUBLIC_FUNCTION_URL || "").replace(/\/$/, "");

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(path.join(DEST, "img"), { recursive: true });

for (const file of ["app.js", "styles.css"]) {
  const text = fs.readFileSync(path.join(SRC, file), "utf8").replaceAll("/_ui/", "/admin/");
  fs.writeFileSync(path.join(DEST, file), text);
}
fs.copyFileSync(
  path.join(SRC, "img", "sssso-emblem-192.png"),
  path.join(DEST, "img", "sssso-emblem-192.png"),
);

let html = fs.readFileSync(path.join(SRC, "index.html"), "utf8");
html = html.replaceAll("/_ui/", "/admin/");
if (FUNCTION_URL) {
  const escaped = FUNCTION_URL.replace(/"/g, "&quot;");
  html = html.replace(
    "</head>",
    `  <script>window.SAMITHI_API_BASE = "${escaped}";</script>\n</head>`,
  );
}
fs.writeFileSync(path.join(DEST, "index.html"), html);

console.log(
  `[sync-admin] public/admin ready${FUNCTION_URL ? ` (API base: ${FUNCTION_URL})` : " (API base entered on the login card)"}`,
);
