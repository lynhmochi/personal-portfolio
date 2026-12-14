// @ts-check
import { controls, find } from "./shell.js";

const clock = find("time");
const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function showTime() {
  const date = new Date();
  clock.setAttribute("datetime", date.toISOString());
  clock.textContent = `${localTime.format(date)} ICT`;
  clock.hidden = false;
}
showTime();
setInterval(showTime, 30000);

const forms = Array.from(document.querySelectorAll(".sculpture")).filter(
  (el) => el instanceof HTMLImageElement,
);
let current = 0;
controls(".study", (delta) => {
  forms[current].hidden = true;
  current = (current + delta + forms.length) % forms.length;
  const artwork = forms[current];
  artwork.hidden = false;
  find(".figure-no").textContent = `Fig. ${String(current + 1).padStart(2, "0")}`;
  find(".study em").textContent = artwork.dataset.caption ?? artwork.alt;
});

function openLinkedProject() {
  const target = document.getElementById(location.hash.slice(1));
  const details = target?.matches(".project-entry") && target.querySelector("details");
  if (details instanceof HTMLDetailsElement) details.open = true;
}
for (const project of document.querySelectorAll(".project")) {
  project.addEventListener("toggle", () => {
    const summary = project.querySelector("summary");
    if (
      project.hasAttribute("open") &&
      summary &&
      summary.getBoundingClientRect().bottom > innerHeight * 0.76
    ) {
      project
        .closest(".project-entry")
        ?.querySelector(".project-title")
        ?.scrollIntoView({ block: "start" });
    }
  });
}
window.addEventListener("hashchange", openLinkedProject);
openLinkedProject();
