import { copyFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { mark } from "./art.ts";
import { render } from "./page.ts";
import { auri } from "./stories/auri.ts";
import { copilot } from "./stories/copilot.ts";
import { diagnet } from "./stories/diagnet.ts";
import { articlePage } from "./stories/editorial.ts";
import { gateway } from "./stories/gateway.ts";

const site = new URL(process.env.SITE_URL || "https://linh-dieu-nguyen.pages.dev");
if (site.protocol !== "https:" || site.href !== `${site.origin}/`) {
  throw new Error("SITE_URL must be an HTTPS origin without a path, credentials, query or fragment.");
}

const display = "node_modules/@fontsource/instrument-serif";
const sans = "node_modules/@fontsource-variable/manrope";
const copies = {
  "serif.woff2": `${display}/files/instrument-serif-latin-400-normal.woff2`,
  "italic.woff2": `${display}/files/instrument-serif-latin-400-italic.woff2`,
  "manrope.woff2": `${sans}/files/manrope-latin-wght-normal.woff2`,
  "instrument-license.txt": `${display}/LICENSE`,
  "manrope-license.txt": `${sans}/LICENSE`,
  "theme.js": "src/theme.js",
  "shell.js": "src/shell.js",
  "reading.js": "src/reading.js",
  "reading.css": "src/reading.css",
  "site.js": "src/site.js",
  "site.css": "src/site.css",
  _headers: "src/_headers",
};
const favicon = mark
  .replace("currentColor", "#d8efe0")
  .replace(/<path/, '<rect width="48" height="48" rx="10" fill="#1c4539" stroke="none"/><path');
const stories = [gateway, diagnet, auri, copilot];
const articles = stories.map((story, index) =>
  articlePage(site.origin, story, stories[(index + 1) % stories.length]),
);
const routes = ["/", ...articles.map((page) => page.path)];
await mkdir("dist", { recursive: true });
await Promise.all([
  ...articles.map(async ({ path, html }) => {
    await mkdir(`dist${path}`, { recursive: true });
    await writeFile(`dist${path}index.html`, html);
  }),
  cp("assets", "dist", { recursive: true }),
  ...Object.entries(copies).map(([dest, src]) => copyFile(src, `dist/${dest}`)),
  writeFile("dist/favicon.svg", favicon),
  writeFile("dist/index.html", render(site.origin)),
  writeFile("dist/404.html", render(site.origin, true)),
  writeFile("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`),
  writeFile(
    "dist/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((path) => `<url><loc>${site.origin}${path}</loc></url>`).join("")}</urlset>`,
  ),
]);
const html = await readFile("dist/index.html", "utf8");
console.log(`Built ${site.origin}/ · ${Buffer.byteLength(html)} bytes of HTML · dist/`);
