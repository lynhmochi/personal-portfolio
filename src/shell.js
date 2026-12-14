// @ts-check
/** @param {string} selector */
export function find(selector) {
  const el = document.querySelector(selector);
  if (!(el instanceof HTMLElement)) throw new Error(`Missing component: ${selector}`);
  return el;
}

const contents = document.querySelector(".spread aside details");
if (contents instanceof HTMLDetailsElement && matchMedia("(max-width:980px)").matches) {
  contents.open = false;
}

/** @param {string} scope @param {(direction:number)=>void} move */
export function controls(scope, move) {
  find(`${scope} .controls`).hidden = false;
  find(`${scope} .previous`).addEventListener("click", () => move(-1));
  find(`${scope} .next`).addEventListener("click", () => move(1));
}

const viewer = document.querySelector("dialog.auri-viewer");
if (viewer instanceof HTMLDialogElement && typeof viewer.showModal === "function") {
  const large = find(".viewer img");
  const original = find(".original");
  const count = find(".viewer-count");
  const english = find('.viewer [lang="en"]');
  const vietnamese = find('.viewer [lang="vi"]');
  const shots = Array.from(document.querySelectorAll("a[data-screen-en]")).filter(
    (el) => el instanceof HTMLAnchorElement,
  );
  let index = 0;
  let opener = shots[0];
  /** @param {number} i */
  function show(i) {
    index = (i + shots.length) % shots.length;
    const link = shots[index];
    const img = link.querySelector("img");
    if (!img) return;
    for (const attr of ["width", "height", "alt"]) {
      large.setAttribute(attr, img.getAttribute(attr) ?? "");
    }
    large.setAttribute("src", link.href);
    original.setAttribute("href", link.href);
    count.textContent = `${index + 1} / ${shots.length}`;
    english.textContent = link.dataset.screenEn ?? "";
    vietnamese.textContent = link.dataset.screenVi ?? "";
  }
  shots.forEach((link, i) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      opener = link;
      show(i);
      viewer.showModal();
    });
  });
  controls(".viewer", (delta) => show(index + delta));
  viewer.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    show(index + (e.key === "ArrowLeft" ? -1 : 1));
  });
  viewer.addEventListener("close", () => opener.focus({ preventScroll: true }));
  find(".dismiss").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => {
    if (e.target === viewer) viewer.close();
  });
}
