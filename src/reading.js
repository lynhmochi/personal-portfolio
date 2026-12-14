// @ts-check
for (const spread of document.querySelectorAll(".spread")) {
  const aside = spread.querySelector("aside");
  const contents = aside?.querySelector("details");
  if (!aside || !contents) continue;
  if (matchMedia("(max-width:980px)").matches) contents.open = false;

  const chapters = [...spread.querySelectorAll(".prose > section[id]")].flatMap((section) => {
    const link = contents.querySelector(`a[href="#${CSS.escape(section.id)}"]`);
    return link ? [{ section, link }] : [];
  });
  if (!chapters.length) continue;

  /** @type {Element | undefined} */
  let current;
  let fragment = location.hash;
  let atEnd = false;

  const reveal = () => {
    if (!current || !contents.open || aside.scrollHeight <= aside.clientHeight) return;
    const item = current.getBoundingClientRect();
    const box = aside.getBoundingClientRect();
    if (item.top < box.top) aside.scrollTop += Math.floor(item.top - box.top);
    else if (item.bottom > box.bottom) aside.scrollTop += Math.ceil(item.bottom - box.bottom);
  };

  const update = () => {
    const bounds = spread.getBoundingClientRect();
    const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
    if (atEnd && remaining > 1) fragment = "";
    atEnd = remaining <= 1;

    let next;
    if (bounds.top < innerHeight && bounds.bottom > 0) {
      if (atEnd) {
        // Several anchors may share the last scroll position. Honor a clamped
        // destination until the reader moves away, not on later passive scrolls.
        const target = chapters.find(({ section }) => `#${section.id}` === fragment);
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        next = target && target.section.getBoundingClientRect().top >= padding - 1
          ? target.link
          : chapters.at(-1)?.link;
      } else {
        const line = Math.max(48, innerHeight * 0.2);
        const chapter = chapters.findLast(({ section }) => section.getBoundingClientRect().top <= line);
        next = (chapter ?? chapters[0]).link;
      }
    }
    if (next === current) return;
    current?.removeAttribute("aria-current");
    current = next;
    current?.setAttribute("aria-current", "location");
    reveal();
  };

  const navigate = () => {
    fragment = location.hash;
    update();
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("hashchange", navigate);
  window.addEventListener("pageshow", navigate);
  contents.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement && event.target.hash === location.hash) navigate();
  });
  const layout = new ResizeObserver(() => {
    update();
    reveal();
  });
  layout.observe(spread);
  layout.observe(aside);
  window.addEventListener("resize", update);
  update();
}
