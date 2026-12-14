// @ts-check
import { controls, find } from "./shell.js";

const motion = matchMedia("(prefers-reduced-motion: no-preference)");
function syncMotion() {
  document.documentElement.dataset.scroll = motion.matches ? "pearl covers needle spiral" : "";
}
syncMotion();
motion.addEventListener("change", syncMotion);

const clock = find(".location time");
const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
let clockTimer = 0;
function showTime() {
  clearTimeout(clockTimer);
  if (document.hidden) return;
  const date = new Date();
  clock.setAttribute("datetime", date.toISOString());
  clock.textContent = `${localTime.format(date)} ICT`;
  clock.hidden = false;
  clockTimer = window.setTimeout(showTime, 60000 - (date.getTime() % 60000));
}
showTime();
document.addEventListener("visibilitychange", showTime);

const stage = find(".stage");
const forms = stage.querySelectorAll("img");
let displayed = forms[0];
let current = 0;
let turn = 0;
controls(".study", async (delta) => {
  current = (current + delta + forms.length) % forms.length;
  turn += delta;
  stage.style.setProperty("--orbit-angle", `${turn * 18}deg`);
  stage.dataset.direction = delta > 0 ? "next" : "previous";
  const artwork = forms[current];
  if (!artwork.complete) {
    artwork.loading = "eager";
    try {
      await artwork.decode();
    } catch (error) {
      console.warn("Could not decode the sculpture; showing its description.", error);
    }
  }
  if (artwork !== forms[current] || artwork === displayed) return;
  displayed.hidden = true;
  artwork.hidden = false;
  displayed = artwork;
  find(".figure-no").textContent = `Fig. ${String(current + 1).padStart(2, "0")}`;
  find(".study em").textContent = artwork.dataset.caption ?? artwork.alt;
});

function openLinkedProject() {
  const target = document.getElementById(location.hash.slice(1));
  const details = target?.matches(".project-entry") && target.querySelector("details");
  if (details instanceof HTMLDetailsElement) details.open = true;
}
window.addEventListener("hashchange", openLinkedProject);
openLinkedProject();
for (const project of document.querySelectorAll("details")) {
  const summary = project.querySelector("summary.quick");
  if (!(summary instanceof HTMLElement)) continue;
  const syncExpanded = () => summary.setAttribute("aria-expanded", String(project.open));
  syncExpanded();
  project.addEventListener("toggle", () => {
    syncExpanded();
    if (project.open && summary.getBoundingClientRect().bottom > innerHeight * 0.76) {
      project
        .closest(".project-entry")
        ?.querySelector(".project-title")
        ?.scrollIntoView({ block: "start" });
    }
  });
  project.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !project.open) return;
    project.open = false;
    summary.focus();
  });
}
