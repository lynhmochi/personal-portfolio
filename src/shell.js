// @ts-check
/** @param {string} selector */
export function find(selector) {
  const el = document.querySelector(selector);
  if (!(el instanceof HTMLElement)) throw new Error(`Missing component: ${selector}`);
  return el;
}

const root = document.documentElement;
const themeButton = find(".theme");
function labelTheme() {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  themeButton.setAttribute("aria-label", `Switch to ${next} theme`);
}
labelTheme();
themeButton.hidden = false;
themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  labelTheme();
  try {
    localStorage.setItem("portfolio-theme", root.dataset.theme);
  } catch (error) {
    console.warn("Theme changed for this page only.", error);
  }
});

const menu = find(".menu-toggle");
const header = find("header");
const closeMenu = () => menu.setAttribute("aria-expanded", "false");
menu.hidden = false;
root.classList.add("js");
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
});
document.addEventListener("click", (e) => {
  if (e.target instanceof Element && !menu.contains(e.target)) closeMenu();
});
header.addEventListener("focusout", (e) => {
  if (e.relatedTarget instanceof Node && !header.contains(e.relatedTarget)) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
matchMedia("(max-width:740px)").addEventListener("change", closeMenu);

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

const viewer = document.querySelector(".auri-viewer");
if (viewer instanceof HTMLDialogElement) {
  const large = find(".viewer img");
  const original = find(".original");
  const caption = find(".viewer [aria-live]");
  const shots = Array.from(document.querySelectorAll(".thumbs img, .feature.auri figure a img")).filter(
    (el) => el instanceof HTMLImageElement,
  );
  let index = 0;
  /** @param {number} i */
  function show(i) {
    index = (i + shots.length) % shots.length;
    const { src, alt } = shots[index];
    large.setAttribute("src", src);
    large.setAttribute("alt", alt);
    original.setAttribute("href", src);
    caption.textContent = `${index + 1} / ${shots.length} · ${alt} · Mock data`;
  }
  shots.forEach((img, i) => {
    img.closest("a")?.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(i);
      viewer.showModal();
    });
  });
  controls(".viewer", (delta) => show(index + delta));
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
  find(".dismiss").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => {
    if (e.target === viewer) viewer.close();
  });
}
