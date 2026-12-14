{
  let theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  try {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch (error) {
    console.warn("Using system theme; preferences unavailable.", error);
  }
  function applyTheme() {
    const root = document.documentElement;
    root.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper").trim());
  }
  applyTheme();

  // The header must work even when the deferred page module is slow or unavailable.
  function initHeader() {
    const header = document.querySelector("header");
    if (!header) return;
    const menu = header.querySelector(".menu-toggle");
    if (!(menu instanceof HTMLButtonElement)) throw new Error("Missing navigation toggle");
    const closeMenu = () => menu.setAttribute("aria-expanded", "false");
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
    menu.hidden = false;

    const button = document.querySelector(".theme");
    if (!(button instanceof HTMLButtonElement)) throw new Error("Missing theme toggle");
    const labelTheme = () => {
      const next = theme === "light" ? "dark" : "light";
      button.setAttribute("aria-label", `Switch to ${next} theme`);
    };
    labelTheme();
    button.hidden = false;
    button.addEventListener("click", () => {
      theme = theme === "light" ? "dark" : "light";
      applyTheme();
      labelTheme();
      try {
        localStorage.setItem("portfolio-theme", theme);
      } catch (error) {
        console.warn("Theme changed for this page only.", error);
      }
    });
  }
  // A parser-blocking head script sees "interactive" before modules and DOMContentLoaded.
  document.addEventListener("readystatechange", initHeader, { once: true });
  document.documentElement.classList.add("js");
}
