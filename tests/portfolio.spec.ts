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
      await page.locator(".theme").click();
      await page.mouse.move(0, 0);
      await page.screenshot({ path: info.outputPath(`hero-dark-${width}.png`) });
      await page.locator(".theme").click();
      await page.mouse.move(0, 0);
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

const withScrollbars = test.extend({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });
for (const [width, height, delay] of [
  [390, 844, "module"],
  [1440, 900, "module"],
  [390, 844, "fonts"],
  [1440, 900, "fonts"],
  [320, 700, "both"],
  [768, 1024, "both"],
] as const) {
  withScrollbars(`cold load at ${width}px stays stable when delaying ${delay}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    let release!: () => void;
    const ready = new Promise<void>((resolve) => {
      release = resolve;
    });
    const resources = {
      module: /\/site\.js$/,
      fonts: /\.woff2$/,
      both: /(?:\/site\.js|\.woff2)$/,
    };
    await page.route(resources[delay], async (route) => {
      await ready;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await page.locator(".study figcaption").waitFor();
    const geometry = () =>
      page.evaluate(async () => {
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
        const anchors = document.querySelectorAll(".brand, .utilities, main, h1, .intro p, .stage, .legend");
        return Array.from(anchors, (el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [x, y, width, height];
        });
      });
    if (delay === "module") await page.evaluate(() => document.fonts.ready);
    const before = await geometry();
    const shifts = await page.evaluateHandle(() => {
      const entries: PerformanceEntry[] = [];
      const observer = new PerformanceObserver((list) => entries.push(...list.getEntries()));
      observer.observe({ type: "layout-shift" });
      return () => {
        entries.push(...observer.takeRecords());
        observer.disconnect();
        return entries.map((entry) => entry.toJSON().value);
      };
    });
    release();
    await page.waitForLoadState();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".study .controls")).toBeVisible();
    const after = await geometry();
    expect.soft(await shifts.evaluate((read) => read())).toEqual([]);
    expect(after).toEqual(before);
    const overflow = await page.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBe(0);
  });
}

test("mobile navigation and native overviews survive a failed page module", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/site.js", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle navigation" }).press("Enter");
  await page.getByRole("link", { name: "Work", exact: true }).press("Enter");
  await expect(page.locator("#work")).toBeInViewport();
  await expect(page.locator(".study .controls")).toBeHidden();
  await page.locator("#auri summary").press("Enter");
  const thumbnail = page.locator(".thumbs a").first();
  await expect(thumbnail).toBeVisible();
  await expect(thumbnail).toHaveAttribute("href", /member-overview.*\.webp$/);
});

for (const javaScriptEnabled of [true, false]) {
  withScrollbars.describe(`Native scrollbars, JavaScript ${javaScriptEnabled ? "on" : "off"}`, () => {
    withScrollbars.use({ javaScriptEnabled, reducedMotion: "reduce" });

    withScrollbars("navigation and lists fit across the narrow layout transitions", async ({ page }) => {
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("main")).toBeFocused();
      const jobs = page.getByRole("region", { name: "Experience" }).getByRole("listitem");
      await expect(jobs).toHaveCount(5);
      await expect(jobs.first()).toHaveCSS("list-style-type", "decimal");
      for (const [employer, location] of [
        ["Microsoft", "Ho Chi Minh City, Vietnam"],
        ["ATUM", "San Francisco Bay Area, CA"],
        ["Fermilab · SQMS", "Batavia, IL"],
        ["ASSET Program", "Remote (Illinois)"],
        ["FPT Software", "Hanoi, Vietnam"],
      ]) {
        const job = jobs.filter({ has: page.getByRole("heading", { name: employer }) });
        await expect(job.locator(".role")).toContainText(location);
      }

      for (const width of [320, 360, 375, 389, 390, 740, 741, 767, 768, 850, 851]) {
        await page.setViewportSize({ width, height: 844 });
        const mobileMenu = javaScriptEnabled && width <= 740;
        if (mobileMenu) await page.locator(".menu-toggle").click();
        await expect(page.getByRole("navigation")).toBeVisible();
        const fits = await page.locator(".contact-link").evaluate((contact) => {
          const text = document.createRange();
          text.selectNodeContents(contact.firstChild as Text);
          const root = document.documentElement;
          const targets = document.querySelectorAll(".brand, .bare, .study button");
          return (
            text.getClientRects().length === 1 &&
            root.scrollWidth === root.clientWidth &&
            [...targets].every((el) => {
              const box = el.getBoundingClientRect();
              return !box.width || (box.width >= 44 && box.height >= 44 && box.right <= root.clientWidth);
            }) &&
            [...document.querySelectorAll("#experience li, .skills dl, .skills dd")].every(
              (el) => el.scrollWidth <= el.clientWidth + 1,
            )
          );
        });
        expect(fits, `${width}px`).toBe(true);
        if (mobileMenu) await page.keyboard.press("Escape");
      }
    });
  });
}

test("ICT rolls over at local midnight without moving the location or plate controls", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-06-05T16:59:00Z") });
  await page.clock.pauseAt(new Date("2026-06-05T16:59:59Z"));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const clock = page.locator(".location time");
  await expect(clock).toHaveText("23:59 ICT");
  await expect(clock).toHaveCSS("font-variant-numeric", "tabular-nums");
  const before = await clock.boundingBox();
  await page.clock.fastForward(1000);
  await expect(clock).toHaveText("00:00 ICT");
  expect(await clock.boundingBox()).toEqual(before);

  for (const width of [320, 375, 390, 740, 741, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(clock).toBeVisible();
    const fits = await page.locator(".hero").evaluate((hero) => {
      const box = (selector: string) => {
        const el = hero.querySelector(selector);
        if (!el) throw Error(`Missing ${selector}`);
        return el.getBoundingClientRect();
      };
      const time = box("time");
      const caption = box(".legend");
      const controls = box(".controls");
      const clear =
        innerWidth <= 740
          ? box(".actions").bottom < time.top && time.bottom < box(".stage").top
          : time.right < caption.left;
      return (
        clear &&
        time.right <= innerWidth &&
        caption.right < controls.left &&
        caption.top >= controls.top &&
        caption.bottom <= controls.bottom &&
        controls.right <= innerWidth &&
        [box(".previous"), box(".next")].every((button) => button.width >= 44 && button.height >= 44)
      );
    });
    expect(fits, `${width}px`).toBe(true);
  }
});

test("the plate waits for input, reverses mid-turn and honors reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const stage = page.locator(".stage");
  await stage.evaluate(async (el) => {
    await Promise.all(
      Array.from(el.querySelectorAll("img"), (img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
  });
  // A scroll-linked pearl has a timeline even when the plate is stationary.
  const timedMotion = () =>
    stage.evaluate((el) =>
      el.getAnimations({ subtree: true }).filter((a) => a.timeline === document.timeline).length,
    );
  expect(await timedMotion()).toBe(0);
  const turns = await page.locator(".study").evaluate((study) => {
    const next = study.querySelector<HTMLButtonElement>(".next");
    const previous = study.querySelector<HTMLButtonElement>(".previous");
    if (!next || !previous) throw Error("Missing plate controls");
    next.click();
    const animating = (selector: string) =>
      Boolean(study.querySelector(selector)?.getAnimations({ subtree: true }).length);
    const motion = [animating(".orbit"), animating(".sculpture:not([hidden])")];
    previous.click();
    previous.click();
    return motion;
  });
  expect(turns).toEqual([true, true]);
  await expect(page.locator(".legend")).toHaveText("Fig. 03 Phyllotaxis");
  // Reversing cancels the outgoing figure's transform once it fades away.
  await stage.locator(".sculpture:not([hidden]), .orbit-ring").evaluateAll(async (nodes) => {
    await Promise.all(nodes.flatMap((node) => node.getAnimations().map((a) => a.finished)));
  });
  expect(await timedMotion()).toBe(0);
  await expect(stage.locator("img:visible")).toHaveAttribute("data-caption", "Phyllotaxis");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Next sculpture" }).press("Enter");
  await expect(stage.locator("img:visible")).toHaveAttribute("data-caption", "Celadon bloom");
  expect(await stage.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
});

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(`artwork tracks native scroll and settles at the page edges at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({
      reducedMotion: "no-preference",
      colorScheme: width > 740 ? "dark" : "light",
    });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const move = (selector: string, fraction: number, line = 0) =>
      page
        .locator(selector)
        .first()
        .evaluate(
          async (el, [part, viewport]) => {
            const box = el.getBoundingClientRect();
            const top = scrollY + box.top + part * box.height - viewport * innerHeight;
            scrollTo({ top, behavior: "instant" });
            await new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            );
          },
          [fraction, line],
        );

    const pearl = () =>
      page.locator(".pearl-track circle").evaluate((node) => {
        const ellipse = document.querySelector<SVGEllipseElement>(".orbit ellipse");
        const matrix = ellipse?.getScreenCTM();
        if (!matrix || !ellipse) throw Error("Missing orbit");
        const { x, y, width, height } = node.getBoundingClientRect();
        const p = new DOMPoint(x + width / 2, y + height / 2).matrixTransform(matrix.inverse());
        const radius = Math.hypot(
          (p.x - ellipse.cx.baseVal.value) / ellipse.rx.baseVal.value,
          (p.y - ellipse.cy.baseVal.value) / ellipse.ry.baseVal.value,
        );
        return { x: p.x, radius, top: y };
      });
    const start = await pearl();
    await move(".hero", 0.3);
    const middle = await pearl();
    await move(".hero", width > 740 ? 0.46 : 0.65);
    const end = await pearl();
    for (const point of [start, middle, end]) {
      expect(point.radius).toBeCloseTo(1, 2);
      expect(point.top).toBeGreaterThan(0);
    }
    expect(start.x - middle.x).toBeGreaterThan(50);
    expect(middle.x - end.x).toBeGreaterThan(50);
    const glint = await page
      .locator(".hero")
      .evaluate((el) => Number(getComputedStyle(el, "::after").opacity));
    expect(glint).toBeGreaterThan(0.9);
    await move(".hero", 0.3);
    expect((await pearl()).x).toBeCloseTo(middle.x);

    for (const [id, layer, property] of [
      ["gateway", ".sheets", "translate"],
      ["copilot", ".wave-trace", "stroke-dashoffset"],
      ["auri", ".phone", "translate"],
      ["diagnet", ".loops", "rotate"],
    ]) {
      const cover = `#${id} .cover`;
      const art = page.locator(`${cover} ${layer}`).first();
      const read = () =>
        art.evaluate(
          (el, prop) => parseFloat(getComputedStyle(el).getPropertyValue(prop)),
          property,
        );
      await move(cover, 0, 1.01);
      const before = await read();
      await move(cover, 0.24, 0.76);
      const halfway = await read();
      if (id === "copilot") await expect(art).toHaveCSS("opacity", "1");
      await move(cover, 0.5, 0.5);
      const after = await read();
      expect(Math.abs(before - after), id).toBeGreaterThan(5);
      expect(halfway, id).toBeCloseTo((before + after) / 2, 0);
      if (id === "copilot") await expect(art).toHaveCSS("opacity", "0");
      else expect(after, id).toBe(0);
    }

    const rail = page.locator(".thread");
    await expect(rail).toHaveCount(4);
    for (const fraction of [0, 0.5, 1, 0.25]) {
      await move(".thread", fraction, 0.5);
      const { fill, tip, opacity } = await rail.first().evaluate((el) => {
        const line = getComputedStyle(el, "::before");
        const point = getComputedStyle(el, "::after");
        return {
          fill: new DOMMatrix(line.transform).d,
          tip: el.getBoundingClientRect().bottom + new DOMMatrix(point.transform).f,
          opacity: Number(point.opacity),
        };
      });
      expect(fill).toBeCloseTo(fraction, 2);
      expect(tip).toBeCloseTo(height / 2, 0);
      if (fraction > 0 && fraction < 1) expect(opacity).toBe(1);
    }

    const flower = () =>
      page.locator(".phyllotaxis").evaluate((el) => {
        const img = el.querySelector("img");
        if (!img) throw Error("Missing flower");
        const { a, b } = new DOMMatrix(getComputedStyle(img).transform);
        const dots = [...el.querySelectorAll("circle")].filter(
          (dot) => Number(getComputedStyle(dot).opacity) > 0.5,
        );
        return { dots: dots.length, tilt: Math.round((Math.atan2(b, a) * 180) / Math.PI) };
      });
    await move("#contact", 0, 1);
    expect((await flower()).dots).toBe(0);
    await move("#contact", 0.6, 1);
    const bloom = await flower();
    expect(bloom.dots).toBe(19);
    expect(bloom.tilt).toBeLessThan(14);
    await move("#contact", 1, 1);
    expect(await flower()).toEqual({ dots: 0, tilt: 14 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("scroll effects switch independently and follow live motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-scroll", "");
  const active = () =>
    page.evaluate(() =>
      [".pearl-track", "#work", "#experience", "#contact"].map((selector) =>
        document
          .querySelector(selector)
          ?.getAnimations({ subtree: true })
          .some((a) => a.timeline !== document.timeline),
      ),
    );
  const tokens = ["pearl", "covers", "needle", "spiral"];
  for (const choice of [...tokens, ""]) {
    await root.evaluate((el, value) => el.setAttribute("data-scroll", value), choice);
    expect(await active()).toEqual(tokens.map((token) => token === choice));
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(root).toHaveAttribute("data-scroll", tokens.join(" "));
  expect(await active()).toEqual([true, true, true, true]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).toHaveAttribute("data-scroll", "");
  expect(await active()).toEqual([false, false, false, false]);
});

test("project links, persistent night theme and keyboard gallery", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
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
  await expect(dialog.locator('figcaption [lang="en"]')).toHaveText("Member overview");
  await expect(dialog.locator('figcaption [lang="vi"]')).toHaveText("Tổng quan hội viên");
  await expect(dialog.locator("img")).toHaveAttribute("width", "1440");
  if (process.env.PORTFOLIO_CAPTURES) {
    await dialog.locator("img").evaluate((img: HTMLImageElement) => img.decode());
    await page.screenshot({ path: info.outputPath("viewer.png") });
  }
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.locator("img")).toHaveAttribute("src", /instructor-390-vi\.webp$/);
  await expect(dialog.locator("img")).toHaveAttribute("width", "390");
  await expect(dialog.locator("img")).toHaveAttribute("height", "844");
  await expect(dialog.locator('figcaption [lang="vi"]')).toHaveText("Điểm danh lớp học");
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
  await expect(page.locator("#auri summary")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("#auri summary")).toBeFocused();
  await expect(page.locator("#auri summary")).toHaveAttribute("aria-expanded", "false");
  if (process.env.PORTFOLIO_CAPTURES) {
    await page.evaluate(async () => {
      for (const details of document.querySelectorAll("details")) {
        if (details.classList.contains("project")) details.open = true;
      }
      await Promise.all(
        Array.from(document.querySelectorAll<HTMLImageElement>(".projects img"), (img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
    });
    await page.locator("#work h2").click();
    // Full-page clips composite fixed elements relative to the current scroll position.
    await page.evaluate(() => window.scrollTo(0, 0));
    const skipBottom = await page.locator(".skip").evaluate((link) => link.getBoundingClientRect().bottom);
    expect(skipBottom).toBeLessThan(0);
    const clip = await page.locator("#work").evaluate((section) => {
      const { top, height } = section.getBoundingClientRect();
      return { x: 0, y: top + scrollY, width: innerWidth, height };
    });
    await page.screenshot({
      path: info.outputPath("work-expanded-dark.png"),
      fullPage: true,
      clip,
    });
  }
});

test("paired overviews align and #copilot opens independently of its story link", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 960 });
  await page.goto("/#copilot");
  await page.evaluate(() => document.fonts.ready);
  const copilot = page.locator("#copilot");
  const summary = copilot.locator("summary");
  await expect(summary).toHaveAttribute("aria-expanded", "true");
  const link = copilot.getByRole("link", { name: "AIOps Copilot — Read case study" });
  await expect(link).toHaveAttribute("href", "/work/aiops-copilot/");
  await expect(link.locator(".cover, h3, .text-link")).toHaveCount(3);
  await expect(copilot.locator(".case h4")).toHaveText(["The brief", "How it works", "Outcome"]);
  const tops = await page.locator(".overview-toggle").evaluateAll((rows) =>
    rows.map((row) => Math.round(row.getBoundingClientRect().top)),
  );
  expect(tops).toEqual([tops[0], tops[0], tops[2], tops[2]]);
  await summary.press("Escape");
  await expect(summary).toHaveAttribute("aria-expanded", "false");
  await summary.press("Space");
  await expect(summary).toHaveAttribute("aria-expanded", "true");
  await link.getByText("Read case study").click();
  await expect(page).toHaveURL(/\/work\/aiops-copilot\/$/);
  await page.locator(".byline a").click();
  await expect(page).toHaveURL(/\/#copilot$/);
  await expect(summary).toHaveAttribute("aria-expanded", "true");
});

test("native navigation and case studies work without scripting", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  await page.goto("http://127.0.0.1:8796/");
  await expect(page.locator(".location")).toHaveText("Ho Chi Minh City, VN");
  const enhancements = page.locator(".location time, .study .controls, .theme");
  await expect(enhancements.filter({ visible: true })).toHaveCount(0);
  await expect(page.locator(".sculpture:visible")).toHaveAttribute("data-caption", "Celadon bloom");
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await page.locator("#diagnet summary").click();
  await expect(page.locator("#diagnet .case a")).toHaveAttribute("href", /Darwin-Godel-Machine/);
  await page.locator("#auri summary").click();
  await expect(page.locator(".thumbs a").first()).toBeVisible();
  await page.locator("#copilot summary").click();
  await expect(page.locator("#copilot .case")).toBeVisible();
  await expect(page.locator("#copilot summary")).not.toHaveAttribute("aria-expanded");
  await page.locator("#copilot .cover").click();
  await expect(page).toHaveURL(/\/work\/aiops-copilot\/$/);
  await page.getByRole("link", { name: "What changed when the grade changed?" }).click();
  await expect(page.locator("#replay h2")).toBeInViewport();
  const checks = page.getByRole("img", { name: "Two questions about the same diagnosis" });
  await expect(checks).toBeVisible();
  await expect(checks).toHaveAccessibleDescription(/check consistency.*supports the explanation/);
  await expect(checks.locator("text")).toHaveText([
    "One answer",
    "Grade again",
    "Check facts",
    "Consistent?",
    "Supported?",
  ]);
  await page.close();
});
