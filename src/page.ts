import { glint, icon, mark, orbit, print, spiral, traveler } from "./art.ts";
import {
  type AuriScreen,
  experience,
  person,
  type Project,
  projects,
  screens,
  skills,
  studies,
} from "./content.ts";

const nav = ["Work", "Experience", "Research", "About"];
const contacts = [
  ["github", "GitHub", person.github],
  ["linkedin", "LinkedIn", person.linkedin],
  ["mail", "Email", `mailto:${person.email}`],
] as const;

export function header(home = "") {
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="wrap">
    <a class="brand" href="${home}#top" aria-label="Linh Nguyen, portfolio home">${mark}<span>Linh Nguyen</span></a>
    <div class="utilities">
      <button class="bare theme" hidden aria-label="Switch to dark theme">${icon("moon")}${icon("sun")}</button>
      <a class="contact-link" href="${home}#contact">Get in touch ${icon("diagonal")}</a>
      <button class="bare menu-toggle" aria-expanded="false" aria-controls="navigation" aria-label="Toggle navigation" hidden>${icon("menu")}${icon("close")}</button>
    </div>
    <nav id="navigation" aria-label="Main">${nav.map((label) => `<a href="${home}#${label.toLowerCase()}">${label}</a>`).join("")}</nav>
  </header>`;
}

function arrows(label: string) {
  return `<span class="controls" hidden>${["Previous", "Next"]
    .map(
      (action) =>
        `<button type="button" class="circle ${action.toLowerCase()}" aria-label="${action} ${label}">${icon("arrow")}</button>`,
    )
    .join("")}</span>`;
}

function hero() {
  return `<div class="hero wrap">
    <div class="intro">
      <h1>Linh Dieu <em>Nguyen<span class="spark">${glint}${glint}</span></em></h1>
      <p>Software engineer &amp; creative technologist building AI systems and tools for developers.</p>
      <div class="actions">
        <a class="cta" href="#work">Explore work ${icon("down")}</a>
        <div class="social">${contacts.map(([glyph, label, url]) => `<a class="bare" href="${url}" aria-label="${label}" title="${label}">${icon(glyph)}</a>`).join("")}</div>
      </div>
    </div>
    <div class="location">${icon("globe")}<span>Ho Chi Minh City, VN</span><time hidden></time></div>
    <figure class="study" aria-label="Parametric sculptures">
      <div class="stage">
        ${orbit}
        ${studies.map(({ title, alt }, i) => `<img class="sculpture" ${i === 0 ? 'fetchpriority="high"' : 'hidden loading="lazy"'} src="/form${i}-small.webp" srcset="/form${i}-small.webp 720w, /form${i}.webp 1320w" sizes="(max-width: 740px) min(74vw, 400px), (max-width: 1040px) 42vw, min(38vw, 568px)" width="720" height="720" data-caption="${title}" alt="${alt}">`).join("")}
        ${traveler}
        <span class="star a">${glint}</span><span class="star b">${glint}</span><span class="star c">${glint}</span>
      </div>
      <figcaption><span class="legend" aria-live="polite" aria-atomic="true"><span class="figure-no">Fig. 01</span> <em>${studies[0].title}</em></span>${arrows("sculpture")}</figcaption>
    </figure>
  </div>`;
}

export function screenLink({ src, width, height, alt, en, vi }: AuriScreen, hero = false) {
  return `<a href="${src}" aria-label="Enlarge ${alt}" data-screen-en="${en}" data-screen-vi="${vi}">
    <img src="${src}" width="${width}" height="${height}" alt="${alt}" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}>
  </a>`;
}

function gallery() {
  return `<div class="gallery">
    <h4>Inside the app</h4><p>Mock data · Select a screen to enlarge it.</p>
    <div class="thumbs">${screens.map((screen) => screenLink(screen)).join("")}</div></div>`;
}

function project(p: Project) {
  const visual =
    p.id === "auri"
      ? screens
          .slice(0, 2)
          .map(
            ({ src, width, height }) =>
              `<img class="${width > height ? "wide" : "phone"}" width="${width}" height="${height}" loading="lazy" src="${src}" alt="">`,
          )
          .join("")
      : print(p.id, true);
  const cover = `<span class="cover" aria-hidden="true">${visual}</span>`;
  const title = `<h3 class="project-title">${p.title}</h3>`;
  const description = `<span class="field" id="${p.id}-field">${p.field}</span>
      <span class="description" id="${p.id}-summary">${p.summary}</span>`;
  const preview = p.story
    ? `<a class="story-link" href="/work/${p.story}/" aria-label="${p.title} — Read case study">
        ${cover}<div class="story-heading">${title}
          <span class="text-link">Read case study ${icon("arrow")}</span>
        </div>
      </a>${description}`
    : `${cover}${title}${description}`;
  return `<div class="project-entry" id="${p.id}">${p.story ? preview : ""}
  <details class="project${p.story ? "" : " summary-only"}">
    <summary class="quick" aria-label="Quick overview of ${p.title}"${p.story ? "" : ` aria-describedby="${p.id}-field ${p.id}-summary"`}>
      ${p.story ? "" : preview}
      <span class="overview-toggle">${icon("plus")} Quick overview</span>
    </summary>
    <div class="case">
      <h4>${p.story ? "The brief" : `${p.title}: the brief`}</h4><p>${p.challenge}</p>
      <h4>How it works</h4><p>${p.approach}</p>
      <h4>Outcome</h4><p>${p.result}</p>
      <p class="stack">${p.stack}</p>
      ${p.repo ? `<a class="text-link" href="${person.github}/${p.repo}">View on GitHub ${icon("diagonal")}</a>` : ""}
      ${p.id === "auri" ? gallery() : ""}
    </div>
  </details>
  </div>`;
}

function work() {
  return `<section class="wrap work" id="work" aria-labelledby="work-title">
    <div class="section-head">
      <h2 id="work-title">Selected <em>work</em></h2>
      <a class="text-link" href="${person.github}?tab=repositories">All repositories ${icon("diagonal")}</a>
    </div>
    <div class="projects">${projects.map(project).join("")}</div>
    ${auriViewer()}
  </section>`;
}

export function auriViewer() {
  const { src, width, height, alt } = screens[0];
  return `<dialog class="auri-viewer" aria-label="Auri screenshots">
      <div class="viewer">
        <div class="viewer-bar">
          <a class="circle original" target="_blank" rel="noopener" aria-label="Open full-size screen in a new tab">${icon("expand")}</a>
          <span><span class="viewer-count"></span> · Mock data</span>
          <button class="circle dismiss" aria-label="Close gallery" autofocus>${icon("close")}</button>
        </div>
        <figure>
          <img src="${src}" width="${width}" height="${height}" loading="lazy" alt="${alt}">
          <figcaption>
            <span aria-live="polite" aria-atomic="true"><span lang="en"></span><span lang="vi"></span></span>
            ${arrows("screenshot")}
          </figcaption>
        </figure>
      </div>
    </dialog>`;
}

function timeline() {
  return `<section id="experience" class="wrap split" aria-labelledby="experience-title">
    <h2 id="experience-title">Experience</h2>
    <ol>${experience
      .map(
        ([period, name, title, location, ...notes], i) => `<li>
      ${i < experience.length - 1 ? '<span class="thread" aria-hidden="true"></span>' : ""}
      <div><h3>${name}</h3><p class="date">${period}</p></div>
      <p class="role metadata">${title} <span><span aria-hidden="true">·</span> ${location}</span></p>
      ${notes.map((text) => `<p>${text}</p>`).join("")}
    </li>`,
      )
      .join("")}</ol>
  </section>`;
}

function research() {
  return `<section id="research" aria-labelledby="research-title"><div class="wrap split">
    <h2 id="research-title">Research</h2>
    <div>
      <article><h3>How long can a qubit hold its state?</h3>
        <p class="role">Fermilab SQMS · Quantum computing</p>
        <p>At Fermilab, I studied coherence in superconducting qubits with researchers from NASA Ames and Rigetti. I was interested in how much computation a qubit can support before it loses the information encoded in it.</p>
      </article>
      <article><h3>Whose language gets flagged?</h3>
        <p class="role">ASSET Program · Natural language processing</p>
        <p>I collected 5,000 tweets with Tweepy on Google Cloud and worked with 18 volunteers to label a validation set. In that study, we found an 87% gap in how accurately Google’s Perspective API flagged toxicity in African American English.</p>
      </article>
    </div>
  </div></section>`;
}

function about() {
  return `<section id="about" class="wrap split" aria-labelledby="about-title">
    <div><h2 id="about-title">About <em>me</em></h2><img width="460" height="460" class="portrait" loading="lazy" alt="Portrait of Linh Nguyen" src="/linh.webp?v=7b5ac449"></div>
    <div><p class="lead">I like the part of engineering where you sit beside someone and watch how they actually work.</p>
      <p>In a lab, that meant working with scientists on how they compared results. On call, it meant finding the evidence behind an AI diagnosis. I want the person using a tool to be able to question its answer.</p>
      <p>I’m Linh, but most people know me as Mochi. I studied computer science at Knox College, where I was a teaching assistant for NLP and software engineering.</p>
      <p>Outside of work, I self-host my photos and files. That infrastructure project fits on a portable SSD.</p>
    </div>
  </section>
  <section class="wrap split skills" id="skills">
    <h2>Technical <em>arsenal</em></h2>
    <dl>${skills
      .map(([category, list]) => {
        const items = list.split(", ").map((skill) => `<span>${skill}</span>`);
        return `<div><dt>${category}</dt><dd>${items.join(", ")}</dd></div>`;
      })
      .join("")}</dl>
  </section>
  <section class="wrap split exploring" id="exploring">
    <h2>Currently <em>exploring</em></h2>
    <div>
      <details><summary>Context for coding agents${icon("plus")}</summary><p>How little of a codebase can I send to a fresh agent and still let it check the source? I’m exploring that tradeoff with <a href="#gateway">Context Gateway</a>.</p></details>
      <details><summary>The cost of a pull request${icon("plus")}</summary><p>For Pit Stop, a hackathon project, I built a FastAPI dashboard to trace token waste in GitHub Copilot sessions. The question I keep coming back to is how to connect that cost to a change that actually ships.</p></details>
      <details><summary>Human–computer interaction${icon("plus")}</summary><p>When should an agent pause and ask? I’m interested in interfaces that let people inspect the evidence, change a decision and stay in control of the work.</p></details>
    </div>
  </section>`;
}

function footer() {
  return `<footer id="contact"><div class="wrap">
    <div class="closing"><div><h2>Get in <em>touch</em></h2>
      <a class="email" href="mailto:${person.email}">${person.email} ${icon("diagonal")}</a></div>
      <div class="phyllotaxis"><img src="/form2-small.webp" width="720" height="720" alt="" loading="lazy">${spiral}</div>
    </div>
    <div class="base"><span>© ${new Date().getUTCFullYear()} ${person.name}</span>
      ${contacts
        .slice(0, 2)
        .map(([, label, url]) => `<a href="${url}">${label} ${icon("diagonal")}</a>`)
        .join("")}
      <a href="#top">Back to top ${icon("down")}</a>
    </div>
  </div></footer>`;
}

type DocumentOptions = {
  origin: string;
  title: string;
  description: string;
  body: string;
  path?: string;
  missing?: boolean;
  illustration?: string;
  imageAlt?: string;
};

export function documentPage({
  origin,
  title,
  description,
  body,
  path = "/",
  missing = false,
  illustration = "/share.jpg",
  imageAlt = "Linh Dieu Nguyen and a sculpted celadon flower",
}: DocumentOptions) {
  const article = path.startsWith("/work/");
  return `<!doctype html>
${
  article
    ? ""
    : `<!--
THESIS: A computational botanical plate introduces the engineer, not a technology badge wall.
OWN-WORLD: Celadon glass, warm porcelain, hand-looped petals, champagne orbits and contrasting serif cuts.
STORY: Explore a form, inspect a project, read the evidence and contact Linh.
FIRST VIEWPORT: A two-line signature, positioning and work link opposite a large interactive flower. Location and plate controls meet at the foot.
FORM: Botanical plate, direction 4, facing-page composition, seed 83f8b35e.
-->`
}
<html lang="en" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="author" content="${person.name}">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#faf7ef">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  ${
    missing
      ? '<meta name="robots" content="noindex">'
      : `<link rel="canonical" href="${origin}${path}">
  <meta property="og:type" content="${article ? "article" : "website"}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${origin}${path}">
  <meta property="og:image" content="${origin}${illustration}">
  <meta property="og:image:alt" content="${imageAlt}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">`
  }
  <link rel="preload" as="font" type="font/woff2" href="/serif.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/italic.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/manrope.woff2" crossorigin>
  <link rel="stylesheet" href="/site.css">
  ${article ? '<link rel="stylesheet" href="/reading.css">\n  <script src="/reading.js" defer></script>' : ""}
  <script src="/theme.js"></script>
</head>
<body${article ? ' class="reading"' : ""}>
${body}
${missing ? "" : `<script src="${article ? "/shell.js" : "/site.js"}" type="module"></script>`}
</body></html>`;
}

export function render(origin: string, missing = false) {
  return documentPage({
    origin,
    missing,
    title: missing
      ? "Page not found · Linh Dieu Nguyen"
      : "Linh Dieu Nguyen — Software Engineer, AI Engineer &amp; Creative Technologist",
    description:
      "Linh Nguyen’s engineering portfolio. AI for on-call teams at Microsoft, context for coding agents, scientific software at ATUM and research at Fermilab.",
    body: missing
      ? `<main class="wrap missing">${mark}<h1>Page <em>not found</em></h1><a class="cta" href="/">Back to Linh’s portfolio ${icon("arrow")}</a></main>`
      : `${header()}<main id="main" tabindex="-1">${hero()}${work()}${timeline()}${research()}${about()}</main>${footer()}`,
  });
}
