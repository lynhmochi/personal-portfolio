import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Pages serves real routes, local media and policy headers", async ({ request }) => {
  const home = await request.get("/");
  expect(home.status()).toBe(200);
  expect(home.headers()["content-security-policy"]).toContain("script-src 'self'");
  const missing = await request.get("/not-a-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
  const index = await request.get("/index.html", { maxRedirects: 0 });
  expect([301, 307, 308]).toContain(index.status());
  const assets = [
    "/share.jpg",
    "/favicon.svg",
    "/serif.woff2",
    "/site.js",
    "/site.css",
    "/form0.webp",
    "/sitemap.xml",
  ];
  await Promise.all(
    assets.map(async (path) => {
      const result = await request.get(path);
      expect(result.status(), path).toBe(200);
      expect(result.headers()["content-type"]).not.toContain("text/html");
    }),
  );
});

for (const [width, height] of [
  [320, 700],
  [390, 844],
  [768, 1024],
  [1440, 900],
]) {
  test(`layout, navigation and content at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Linh Dieu Nguyen/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.locator("html").evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe(
      "auto",
    );
    const hero = page.locator(".sculpture:visible");
    await hero.evaluate(async (el) => {
      if (!(el instanceof HTMLImageElement)) throw new Error("Missing hero");
      await el.decode();
    });
    const brand = page.locator(".brand span");
    if (await brand.isVisible()) {
      expect(
        await brand.evaluate((el) => el.clientHeight / parseFloat(getComputedStyle(el).lineHeight)),
      ).toBeLessThan(1.1);
    }
    if (process.env.PORTFOLIO_CAPTURES) {
      await page.screenshot({ path: info.outputPath(`hero-${width}.png`) });
      await page.evaluate(async () => {
        await Promise.all(
          [...document.images]
            .filter((el) => el.offsetWidth)
            .map((el) => {
              el.loading = "eager";
              return el.decode();
            }),
        );
      });
      await page.screenshot({ path: info.outputPath(`page-${width}.png`), fullPage: true });
    }
    if (width <= 740) {
      const toggle = page.getByRole("button", { name: "Toggle navigation" });
      await toggle.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "Work", exact: true })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(toggle).toBeFocused();
      await toggle.click();
    }
    await page.getByRole("link", { name: "Research", exact: true }).click();
    await expect(page.locator("#research")).toBeInViewport();
    if (width <= 740) await expect(page.getByRole("navigation")).toBeHidden();
    await page.getByRole("button", { name: "Previous sculpture" }).click();
    await expect(hero).toHaveAttribute("data-caption", "Phyllotaxis");
    await page.getByRole("button", { name: "Next sculpture" }).click();
    await expect(hero).toHaveAttribute("data-caption", "Celadon bloom");
    await page.locator("#auri summary").click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (process.env.PORTFOLIO_CAPTURES && (width === 390 || width === 1440)) {
      await page.locator(".thumbs img").evaluateAll(async (images) => {
        await Promise.all(
          images.map((img) => {
            if (!(img instanceof HTMLImageElement)) throw new Error("Missing screenshot");
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      await page.locator(".gallery").screenshot({ path: info.outputPath(`auri-${width}.png`) });
    }
    if (width === 390 || width === 1440) {
      const issues = (
        await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()
      ).violations;
      expect(issues.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test("project links, persistent night theme and keyboard gallery", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("/#gateway");
  await expect(page.locator("#gateway details")).toHaveAttribute("open", "");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.evaluate(() => document.fonts.ready);
  if (process.env.PORTFOLIO_CAPTURES) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: info.outputPath("night.png") });
  }
  const dark = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(dark.violations.map((v) => v.id)).toEqual([]);
  await page.locator("#auri summary").click();
  const thumbnails = page.locator(".thumbs a");
  await expect(thumbnails).toHaveCount(4);
  const selected = await thumbnails.evaluateAll((links) =>
    links.filter((link) => link instanceof HTMLAnchorElement).map((link) => link.href),
  );
  const opener = thumbnails.first();
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  if (process.env.PORTFOLIO_CAPTURES) {
    await page.screenshot({ path: info.outputPath("viewer.png") });
  }
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.locator("img")).toHaveAttribute("src", /instructor-390-vi\.webp$/);
  expect(
    (
      await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
    ).violations.map((v) => v.id),
  ).toEqual([]);
  const seen = new Set();
  for (const src of selected) {
    await page.keyboard.press("ArrowRight");
    await expect(dialog.locator("img")).toHaveJSProperty("src", src);
    seen.add(
      await dialog.locator("img").evaluate(async (img) => {
        if (!(img instanceof HTMLImageElement)) throw new Error("Missing image");
        await img.decode();
        return img.src;
      }),
    );
  }
  expect(seen.size).toBe(selected.length);
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("native navigation and case studies work without scripting", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  await page.goto("http://127.0.0.1:8796/");
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await page.locator("#diagnet summary").click();
  await expect(page.locator("#diagnet .case a")).toHaveAttribute("href", /Darwin-Godel-Machine/);
  await page.locator("#auri summary").click();
  await expect(page.locator(".thumbs a").first()).toBeVisible();
  await page.close();
});
