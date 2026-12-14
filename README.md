# Linh Dieu Nguyen — portfolio

Static portfolio and case studies. Node 24 runs the TypeScript components at build time. The browser receives plain HTML, CSS, local WOFF2 fonts and small JavaScript enhancements. No functions, database, analytics, remote fonts or runtime secrets.

## Local development

Use Node 24 and npm 11. On Windows use `npm.cmd` and `npx.cmd` if the PowerShell script shims are disabled.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open `http://127.0.0.1:8788/`. This builds and serves `dist` through Wrangler Pages. Run `npm.cmd run build` again in a second terminal and refresh after source edits. Stop the server with Ctrl+C.

- `src/content.ts`: project narratives, professional links, timeline, skills, gallery order.
- `src/page.ts`: HTML components, biography, research, metadata and accessible fallback content.
- `src/art.ts` and `assets`: original illustrations, portrait, social cover and four selected Auri mock screens. The first two entries in `screens` form the project cover. Keep desktop and mobile views paired. Do not put private files here: everything in `assets` ships.
- `src/theme.js` sets the palette before paint and enables header navigation at DOM readiness, without waiting for the deferred modules. `src/site.css` reserves the control slots during loading. `src/site.js` handles local time, sculpture controls and project disclosures; `src/shell.js` contains the shared viewer. Article pages alone load `src/reading.js` to collapse mobile contents and mark the current chapter in each spread. Content and native disclosures remain usable with JavaScript off.
- Homepage scroll motion uses native CSS view timelines. `src/site.js` sets `data-scroll="pearl covers needle spiral"` on `<html>` when motion is welcome and clears it for reduced motion. To isolate an effect locally, set `document.documentElement.dataset.scroll` to one token in DevTools. Without scripting or timeline support the artwork stays still.
- `src/build.ts`, `src/_headers`, `wrangler.jsonc`: output, public response policies and Pages configuration.

## Engineering articles

The portfolio renders first-person case studies at `/work/context-gateway/`, `/work/darwin-godel-machine/` (DiagNet), `/work/auri-atelier/` and `/work/aiops-copilot/`. Each route has its own `index.html`, canonical, share image, title and sitemap entry. The cover, title and “Read case study” form a single link. The separate “Quick overview” opens in place; existing project fragments open it directly.

Edit `src/stories/{gateway,diagnet,auri,copilot}.ts`. `src/stories/editorial.ts` renders the project link, author and estimated reading time in the byline, along with sections, illustrated code, diagrams, citations and navigation. `src/reading.css` extends the site’s type, spacing and color tokens. The HTML/SVG figures have no runtime diagram dependency. `assets/stories` includes the social covers and the real DiagNet viewer capture. The separate publication review sheet and private evidence are deliberately outside `dist`.

AIOps Copilot is a thought experiment, not a production incident report. Its five sections include the replay diagram and close with the author’s disclaimer instead of the standard skills, next steps and evidence sections. Keep proposed evaluations distinct from shipped work. The masthead and 1200 × 630 `assets/stories/copilot.jpg` use the same wave illustration as the `#copilot` card.

Auri defines its own closing chapters in `src/stories/auri.ts`. Keep the existing fragments in reading order: testing (`#skills`), evidence (`#sources`) and migration criteria with the closing reflection (`#next`).

The Auri homepage gallery stays at four curated images. The article reuses three original screens and adds local mock captures under `assets/stories`: `auri-last-place.webp`, `auri-member-hold.webp` and `auri-instructor-hold.webp` show the same 16:00 class. The member missed the spot and joined the waitlist, then reception released the booking at 13:30. Both views show the offer expiring at 14:00. `auri-maintenance.webp` is a lossless 459 × 108 crop at (158, 601) of the original dark studio dashboard, not a live alert. When refreshing, use the local mock only and keep the role, class and time consistent. Supply intrinsic dimensions, descriptive alt text and both `en` and `vi` captions to `screenLink`. `src/shell.js` opens the images on the current page in reading order. Native links remain usable without scripts.

Use commit-pinned links for public sources. Check quoted lines and all derived numbers when changing revisions. Keep the local evaluator separate from the configured refinement loop, and retrieval measurements separate from model or cost outcomes. Do not add private repository paths, original client code, operational data or internal URLs to the public build. Resolve the confirmation list before publishing.

## Verification

```powershell
# Choose one browser option: installed Chrome, or Playwright Chromium
$env:BROWSER_CHANNEL = 'chrome'
# Alternatively, in a fresh terminal: npx.cmd playwright install chromium
npm.cmd run check
```

`check` runs Biome lint, TypeScript, the static build and Playwright. Tests start their own Wrangler Pages server on port 8796, check redirects, 404 and asset responses, navigation, project links, the curated screenshot viewer, theme persistence, reduced motion, no-JS fallback and axe checks. Set `PORTFOLIO_CAPTURES=1` to save review images in `test-results`. These are lab checks, not field Core Web Vitals.

## Cloudflare Pages

Deployment target: **Pages Direct Upload**, project `linh-dieu-nguyen`, production branch `main`. Pages can serve these artifacts without a worker. Fragment URLs like `/#auri` stay in the browser. `404.html` prevents missing files from incorrectly receiving the homepage. Do not add an SPA rewrite or upload the source ZIP.

1. Use the existing Pages project, not a new Worker. For another account, change `name` in `wrangler.jsonc` and run `npx.cmd wrangler pages project create YOUR-NAME --production-branch main` once. Use the exact hostname Cloudflare assigns. Direct Upload projects cannot be converted to Git integration in place.
2. For CLI deployment, run `npx.cmd wrangler login` and `npx.cmd wrangler whoami` to verify the account. Do not put credentials in source or in a client bundle. The build needs no Cloudflare credentials.
3. The default canonical URL is `https://linh-dieu-nguyen.pages.dev`. To override, set `$env:SITE_URL = 'https://your-domain.example'` **before building**, using the real HTTPS origin. This controls the canonical, Open Graph URL and image, robots and sitemap. Keep the production origin for previews.
4. Run `npm.cmd run check`, then `npm.cmd run preview`. Review the separate preview URL Wrangler prints; this uses branch `preview`, not `main`. Preview URLs may be publicly accessible.
5. To release, run `npm.cmd run deploy`. Both scripts rebuild and use the configured `pages_build_output_dir`. Alternatively choose **Workers & Pages → linh-dieu-nguyen → Create deployment**, select the environment and upload `dist` or a ZIP with its **contents** at the archive root. Never upload `node_modules`, the project directory, personal documents or client records.
6. Visit the release URL and `/#auri` in a fresh browser. Check the share card, gallery, phone menu and email link. Verify `curl.exe -I https://linh-dieu-nguyen.pages.dev/` returns 200 with the content security policy, `/share.jpg` is an image and `/missing` returns 404. For rollback, open **Deployments**, select a previous successful production release and choose **Rollback to this deployment**.

## Custom domain

Open the Pages project → **Custom domains → Set up a custom domain**. Add the desired hostname there before making DNS changes. An apex domain needs the zone on Cloudflare and its delegated nameservers. For an externally managed subdomain, follow the Pages prompt to create a CNAME to the assigned `pages.dev` hostname. Never overwrite an existing live record without checking its owner. Wait for active DNS and TLS, update `SITE_URL`, rebuild and redeploy. Verify the canonical, image and sitemap use the new domain. No domain purchase or DNS change is required to use the Pages address.

References: [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), [routing](https://developers.cloudflare.com/pages/configuration/serving-pages/), [custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).

## Content and rights

The owner supplied the professional background and authorized the contact links. Keep production capacity, workflow improvement, analytical efficiency and lab throughput distinct. The [Context Gateway benchmark](https://github.com/lynhmochi/context-gateway/blob/main/docs/BENCHMARKS.md) measures retrieval on a specific corpus, not model quality or cost savings. [Darwin Gödel Machine](https://github.com/lynhmochi/Darwin-Godel-Machine) separates local scoring from hosted idea generation. The Auri interface is shown with mock data only; there is no live studio login or private repository link. The portrait is from the owner’s public GitHub profile. Instrument Serif and Manrope are self-hosted under the SIL Open Font License; both notices ship with the build.
