import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const cases = [
  { slug: "context-gateway", id: "gateway", title: "Context Gateway" },
  { slug: "darwin-godel-machine", id: "diagnet", title: "DiagNet" },
  { slug: "auri-atelier", id: "auri", title: "Auri Atelier Pilates" },
  { slug: "aiops-copilot", id: "copilot", title: "AIOps Copilot" },
];
test("the browser color follows the chosen theme across articles and home", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const checkTheme = async (theme: string) => {
    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-theme", theme);
    const paper = await root.evaluate((el) => getComputedStyle(el).getPropertyValue("--paper").trim());
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", paper);
  };
  await page.goto("/work/context-gateway/");
  await checkTheme("dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await checkTheme("light");
  await page.goto("/");
  await checkTheme("light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await checkTheme("dark");
});

test("Auri opens the screenshot beside the passage, then returns to the same reader position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/auri-atelier/");
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("link", { name: "Skip to content" }).press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const shots = page.locator(".mock-screen a");
  await expect(shots).toHaveCount(7);
  const roster = page.locator(".mast .mock-screen img");
  await expect(roster).toHaveAttribute("src", /auri-instructor-hold\.webp$/);
  await expect(roster).toHaveAttribute("fetchpriority", "high");
  const offer = page.locator("#deadline .mock-screen a");
  await expect(offer.locator("img")).toHaveAttribute("src", /auri-member-hold\.webp$/);
  const dialog = page.getByRole("dialog", { name: "Auri screenshots" });
  const opener = page.locator("#scope .mock-screen a").last();
  await opener.focus();
  const position = await page.evaluate(() => scrollY);
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute("src", /member-book-390-vi\.webp$/);
  await expect(dialog.locator('figcaption [lang="vi"]')).toHaveText("Đặt lịch tập");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator("img")).toHaveAttribute("src", /admin-overview-1440-en-dark\.webp$/);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.locator("img")).toHaveAttribute("src", /member-overview-1440-en\.webp$/);
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.locator("img")).toHaveAttribute("src", /auri-instructor-hold\.webp$/);
  await expect(dialog.locator('figcaption [lang="vi"]')).toHaveText("Danh sách lớp học");
  await page.keyboard.press("ArrowLeft");
  const last = await shots.last().evaluate((el) => el.getAttribute("href"));
  await expect(dialog.locator("img")).toHaveAttribute("src", new URL(String(last), page.url()).href);
  await expect(dialog.locator("img")).toHaveAttribute("width", "459");
  await expect(dialog.locator("img")).toHaveAttribute("height", "108");
  await expect(dialog.locator('figcaption [lang="en"]')).toHaveText("Maintenance alert");
  await expect(dialog.locator('figcaption [lang="vi"]')).toHaveText("Cảnh báo bảo trì");
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(position);
  await offer.click();
  await expect(dialog.locator("img")).toHaveAttribute("src", /auri-member-hold\.webp$/);
  await page.setViewportSize({ width: 568, height: 320 });
  await page.getByRole("button", { name: "Next screenshot" }).click();
  await expect(dialog.locator(".original")).toHaveAttribute("href", /auri-maintenance\.webp$/);
  await page.getByRole("button", { name: "Next screenshot" }).click();
  await expect(dialog.locator(".original")).toHaveAttribute("href", /auri-instructor-hold\.webp$/);
  expect(await dialog.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
  await page.getByRole("button", { name: "Close gallery" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(offer).toBeFocused();
});
test("mobile article links stay above the open overview and support both cover and title", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#work");
  await page.evaluate(() => document.fonts.ready);
  const auri = page.locator("#auri");
  await auri.locator(".story-link").evaluate((el) => el.scrollIntoView({ block: "start" }));
  const toggle = auri.getByText("Quick overview");
  await toggle.click();
  await expect(auri.locator(".case")).toBeVisible();
  await expect(auri.getByText("Read case study")).toBeInViewport();
  await auri.locator(".project-title").click();
  await expect(page).toHaveURL(/\/work\/auri-atelier\/$/);
  await page.getByText("All selected work").click();
  await page.locator("#gateway .cover").click();
  await expect(page).toHaveURL(/\/work\/context-gateway\/$/);
});
test("article links are visible on closed project cards and resolve through Pages", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const links = page.locator(".story-link");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  await expect(links).toHaveCount(cases.length);
  await expect(links.locator(".project-title")).toHaveText([
    "Context Gateway",
    "AIOps Copilot",
    "Auri Atelier Pilates",
    "DiagNet",
  ]);
  for (const { id, slug } of cases) {
    const link = page.locator(`#${id} .story-link`);
    const path = `/work/${slug}/`;
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", path);
    expect(sitemap).toContain(`${path}</loc>`);
    const pageResponse = await request.get(path);
    expect(pageResponse.status()).toBe(200);
    expect((await request.get(`${path}index.html`)).url()).toBe(pageResponse.url());
    const cover = (await pageResponse.text()).match(/property="og:image" content="([^"]+)"/)?.[1];
    if (!cover) throw Error(`Missing cover ${slug}`);
    const image = await request.get(new URL(cover).pathname);
    expect(image.headers()["content-type"]).toContain("image/jpeg");
  }
});

test("AIOps Copilot keeps its own chapters and closes with the author’s disclaimer", async ({ page }) => {
  await page.goto("/work/aiops-copilot/");
  await expect(page.locator("h1")).toHaveText("Did the AI diagnose the failure or just repeat a clue?");
  const headings = page.locator(".prose h2");
  await expect(headings).toHaveCount(5);
  await expect(page.locator("aside a")).toHaveText(await headings.allTextContents());
  await expect(page.locator(".prose p").last()).toHaveText(
    "Views are my own and do not represent Microsoft.",
  );
});

test("contents follow the reading line through gaps, illustrations and reverse jumps", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const current = page.locator('aside a[aria-current="location"]');
  const sections = page.locator(".prose > section[id]");
  for (const { slug } of cases) {
    await page.goto(`/work/${slug}/`);
    await page.evaluate(() => document.fonts.ready);
    const url = page.url();
    const ids = await sections.evaluateAll((nodes) => nodes.map((node) => `#${node.id}`));
    const second = sections.nth(1);
    const placeHeading = (y: number) =>
      second.evaluate((el, offset) => scrollBy(0, el.getBoundingClientRect().top - offset), y);

    await placeHeading(200);
    await expect(current).toHaveAttribute("href", ids[0]);
    await placeHeading(160);
    await expect(current).toHaveAttribute("href", ids[1]);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(current).toHaveAttribute("href", ids[ids.length - 1]);
    await second.evaluate((el) => {
      const { top, height } = el.getBoundingClientRect();
      scrollBy(0, top + height / 2);
    });
    await expect(current).toHaveAttribute("href", ids[1]);
    await placeHeading(200);
    await expect(current).toHaveAttribute("href", ids[0]);
    expect(page.url()).toBe(url);
  }
});

test("clamped Auri links keep their native keyboard and history destinations", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1300 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/auri-atelier/#sources");
  const current = page.locator('aside a[aria-current="location"]');
  await expect(current).toHaveAttribute("href", "#sources");
  const end = await page.evaluate(() => scrollY);
  await page.locator('aside a[href="#next"]').press("Enter");
  await expect(page).toHaveURL(/#next$/);
  await expect(current).toHaveAttribute("href", "#next");
  expect(await page.evaluate(() => scrollY)).toBe(end);
  await page.goBack();
  await expect(current).toHaveAttribute("href", "#sources");
  await page.goForward();
  await expect(current).toHaveAttribute("href", "#next");
  await page.goBack();
  await page.locator("#race").evaluate((el) => el.scrollIntoView());
  await expect(current).toHaveAttribute("href", "#race");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(current).toHaveAttribute("href", "#next");
  await expect(page).toHaveURL(/#sources$/);
  await page.locator('aside a[href="#sources"]').press("Enter");
  await expect(current).toHaveAttribute("href", "#sources");
});

test("a short sticky rail reveals changes without taking over manual scrolling or focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/auri-atelier/#next");
  const aside = page.locator(".spread aside");
  const current = aside.locator('a[aria-current="location"]');
  await expect(current).toHaveAttribute("href", "#next");
  await page.setViewportSize({ width: 1024, height: 480 });
  const summary = aside.locator("summary");
  await summary.focus();
  const top = await page.locator("#next").evaluate((el) => {
    el.scrollIntoView();
    return scrollY;
  });
  await expect(current).toHaveAttribute("href", "#next");
  await expect(current).toBeInViewport({ ratio: 1 });
  expect(await aside.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBe(top);
  await expect(summary).toBeFocused();
  await aside.evaluate((el) => {
    el.scrollTop = 0;
    scrollBy(0, 20);
    return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  });
  await expect(aside).toHaveJSProperty("scrollTop", 0);
  await page.locator("#scope").evaluate((el) => el.scrollIntoView());
  await expect(current).toHaveAttribute("href", "#scope");
  await expect(current).toBeInViewport({ ratio: 1 });
});

for (const [width, height] of [
  [390, 844],
  [1440, 960],
]) {
  test(`read all stories at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("response", (r) => {
      if (!r.ok() && r.status() >= 400) problems.push(r.url());
    });
    for (const [i, { slug, id, title }] of cases.entries()) {
      const path = `/work/${slug}/`;
      await page.goto(path);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      await expect(page.locator("h1")).toHaveCount(1);
      const byline = page.locator(".byline");
      await expect(byline.getByRole("link", { name: title })).toHaveAttribute("href", `/#${id}`);
      await expect(byline).toHaveText(
        new RegExp(`^${title}\\s+· Linh Dieu Nguyen\\s+· \\d+ min read\\s*$`),
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`${path}$`),
      );
      await expect(page.locator(".endpaper a").nth(1)).toHaveAttribute(
        "href",
        `/work/${cases[(i + 1) % cases.length].slug}/`,
      );
      const errors = await page.evaluate(() => {
        const issues: string[] = [];
        for (const a of document.links) {
          if (a.pathname === location.pathname && a.hash && !document.getElementById(a.hash.slice(1)))
            issues.push(a.hash);
        }
        for (const el of document.querySelectorAll(
          "html, article, figure, pre, table, .prose, .mast, .byline",
        )) {
          if (el.scrollWidth > el.clientWidth + 1)
            issues.push(`${el.tagName} overflows ${el.clientWidth}`);
        }
        for (const arrow of document.querySelectorAll(".station .icon")) {
          const label = arrow.nextElementSibling;
          if (label && arrow.getBoundingClientRect().bottom > label.getBoundingClientRect().top)
            issues.push(`Arrow overlaps ${label.textContent}`);
        }
        return issues;
      });
      expect(errors, slug).toEqual([]);
      if (process.env.PORTFOLIO_CAPTURES) {
        await page.screenshot({ path: info.outputPath(`${slug}-${width}.png`), fullPage: true });
        await page
          .locator(".architecture")
          .screenshot({ path: info.outputPath(`architecture-${slug}-${width}.png`) });
      }
      if (width === 390) await page.getByRole("button", { name: "Switch to dark theme" }).click();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect
        .soft(
          results.violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]),
          slug,
        )
        .toEqual([]);
      if (width === 390) {
        await page.getByRole("button", { name: "Switch to light theme" }).click();
        await expect(page.locator("aside details")).toHaveJSProperty("open", false);
        await page.locator("aside summary").click();
      }
      const chapter = page.locator("aside a").last();
      await chapter.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator(".prose section:target h2")).toBeInViewport();
      await expect(chapter).toHaveAttribute("aria-current", "location");
    }
    expect(problems).toEqual([]);
  });
}
