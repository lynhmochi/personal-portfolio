import { icon } from "../art.ts";
import { person, projects } from "../content.ts";
import { auriViewer, documentPage, header } from "../page.ts";

type YearMonth = `${number}-${"01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12"}`;

export type Story = {
  id: "gateway" | "diagnet" | "auri";
  projectPeriod: [YearMonth] | [YearMonth, YearMonth];
  headline: [string, string];
  description: string;
  visual: string;
  lead: string;
  sections: { id: string; title: string; body: string }[];
  skills: [string, string][];
  next: string;
  close: string;
  evidence: string;
};

export function figure(art: string, caption: string, style = "") {
  return `<figure class="exhibit ${style}">${art}<figcaption>${caption}</figcaption></figure>`;
}

export function architecture(
  rows: [string, string][],
  caption: string,
  forks: [string, string, string],
) {
  const branch = `<svg viewBox="0 0 420 157" role="img" aria-label="${forks[0]} leads to ${forks[1]} and ${forks[2]}">
    <path d="M210 46V76H101V104 M210 76H319V104 M96 98L101 104L106 98 M314 98L319 104L324 98" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <rect x="79" y="2" width="262" height="44" class="hub"/>
    <path d="M4 111H198V154H4Z M222 111H416V154H222Z" fill="none" stroke="currentColor"/>
    <g text-anchor="middle"><text x="210" y="30" class="hub-name">${forks[0]}</text>
    <text x="101" y="138">${forks[1]}</text><text x="319" y="138">${forks[2]}</text></g></svg>`;
  return figure(
    `<div class="blueprint">${rows
      .map(
        ([title, description], i) => `
    <div class="station">${i ? icon("down") : ""}<strong>${title}</strong><span>${description}</span></div>`,
      )
      .join("")}${branch}</div>`,
    caption,
    "architecture",
  );
}

export function snippet(label: string, text: string, highlight: number, caption: string) {
  const code = text
    .split("\n")
    .map((line, i) => {
      const safe = line.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      return i === highlight ? `<mark>${safe}</mark>` : safe;
    })
    .join("\n");
  return figure(
    `<div class="listing"><div>${label}</div><pre><code>${code}</code></pre></div>`,
    caption,
  );
}

export function sourceLinks(project: string, version: string, items: [string, string][]) {
  const base = `${person.github}/${project}`;
  return `<p>Source: <a href="${base}/tree/${version}">${project} at ${version.slice(0, 8)}</a>.</p>
    <div class="sources">${items.map(([label, path]) => `<a href="${base}/blob/${version}/${path}">${label} ${icon("diagonal")}</a>`).join("")}</div>`;
}

function projectFor(story: Story) {
  const project = projects.find((p) => p.id === story.id);
  if (!project?.story) throw new Error(`No article route for ${story.id}`);
  return { ...project, path: `/work/${project.story}/` };
}

const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });

function projectPeriod(months: Story["projectPeriod"]) {
  return months
    .map((month, i) => {
      const year = month.slice(0, 4);
      const suffix = months[i + 1]?.startsWith(year) ? "" : ` ${year}`;
      return `<time datetime="${month}">${monthName.format(new Date(month))}${suffix}</time>`;
    })
    .join("–");
}

export function articlePage(origin: string, story: Story, following: Story) {
  const project = projectFor(story);
  const next = projectFor(following);
  const [title, emphasis] = story.headline;
  const chapters = [
    ...story.sections,
    {
      id: "skills",
      title: "What This Project Demonstrates",
      body: `<dl class="competencies">${story.skills.map(([label, text]) => `<div><dt>${label}</dt><dd>${text}</dd></div>`).join("")}</dl>`,
    },
    {
      id: "next",
      title: "What I Would Build Next",
      body: `${story.next}<p class="reflection">${story.close}</p>`,
    },
    { id: "sources", title: "Evidence &amp; scope", body: story.evidence },
  ];
  const words = [story.lead, ...chapters.map((ch) => ch.body)]
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/).length;
  const body = `${header("/")}
    <main id="main" class="wrap">
    <article class="feature ${story.id}">
      <div class="mast">
        <div><h1>${title} <em>${emphasis}</em></h1>
        <p class="deck">${story.description}</p>
        <p class="byline"><a href="/#${project.id}">${project.title}</a> · ${person.name} · ${Math.ceil(words / 220)} min read
          <span class="project-period">Project period: ${projectPeriod(story.projectPeriod)}</span>
        </p>
        </div>
        ${story.visual}
      </div>
      <div class="spread">
        <aside aria-label="Article contents"><details open>
          <summary>In this article ${icon("down")}</summary>
          ${chapters.map((ch) => `<a href="#${ch.id}">${ch.title}</a>`).join("")}
        </details></aside>
        <div class="prose">
          ${story.lead}
          ${chapters.map((ch) => `<section id="${ch.id}"><h2>${ch.title}</h2>${ch.body}</section>`).join("")}
        </div>
      </div>
    </article>
    </main>
    ${story.id === "auri" ? auriViewer() : ""}
    <footer class="endpaper"><div class="wrap">
      <a href="/#work">All selected work</a>
      <a href="${next.path}">Next: ${next.title} ${icon("arrow")}</a>
      <a href="#top">Back to top ${icon("down")}</a>
    </div></footer>`;
  return {
    path: project.path,
    html: documentPage({
      origin,
      path: project.path,
      body,
      title: `${title} ${emphasis} | ${project.title} · Linh Nguyen`,
      description: story.description,
      illustration: `/stories/${story.id}.jpg`,
      imageAlt: `${project.title}: ${title} ${emphasis}`,
    }),
  };
}
