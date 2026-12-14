const icons = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M12 3v17m-7-7 7 7 7-7"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  github:
    '<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.24.79-.55v-2.13c-3.22.71-3.89-1.36-3.89-1.36-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.74.4-1.25.73-1.54-2.57-.29-5.27-1.28-5.27-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11.12 11.12 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.71 5.41-5.28 5.69.42.36.78 1.06.78 2.14v3.15c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .8Z"/>',
  linkedin:
    '<rect x="2" y="2" width="20" height="20" rx="2" fill="currentColor" stroke="none"/><path d="M7 10v7.5M11 17.5V10m0 3.3c0-4.6 6-4.6 6 0v4.2" stroke="var(--paper)" stroke-width="2.2" stroke-linecap="butt"/><circle cx="7" cy="6.9" r="1.25" fill="var(--paper)" stroke="none"/>',
  moon: '<path d="M20.6 14a8.9 8.9 0 0 1-10.7-11A9.1 9.1 0 1 0 20.6 14Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.6" ry="9.5"/><path d="M2.5 12h19"/>',
  expand: '<path d="M14 4h6v6m-6 0 6-6M4 14v6h6m0-6-6 6"/>',
};

export function icon(name: keyof typeof icons) {
  return `<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

const repeat = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join("");

export const mark = `<svg class="mark" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.65">
  ${repeat(6, (i) => `<path transform="rotate(${i * 60} 24 24)" d="M24 24C1 3 27-7 28 13Q28 19 24 24Z"/>`)}
</svg>`;

export const glint = `<svg aria-hidden="true" viewBox="0 0 46 54" fill="currentColor"><path d="M23 0C25 22 26 24 46 27C26 29 25 32 23 54C21 32 20 29 0 27C20 24 21 22 23 0Z"/></svg>`;

export const orbit = `<svg class="orbit" viewBox="0 0 640 560" fill="none" aria-hidden="true">
  <defs><radialGradient id="pearl" cx=".3" cy=".24" r=".78"><stop stop-color="#fff"/><stop offset=".31" stop-color="#f6e7cd"/><stop offset=".69" stop-color="#be9e70"/><stop offset=".87" stop-color="#887353"/><stop offset="1" stop-color="#ede0bb"/></radialGradient></defs>
  <g transform="rotate(-25 320 280)">
    <ellipse cx="320" cy="280" rx="338" ry="157" stroke="currentColor"/>
    <circle cx="47" cy="187.45" r="6" fill="url(#pearl)"/>
  </g>
  <g class="orbit-ring">
    <circle cx="320" cy="280" r="263" stroke="currentColor" stroke-width=".9" stroke-dasharray="1.1 5"/>
    <circle cx="140" cy="471" r="4" fill="url(#pearl)"/>
    <circle cx="493" cy="82" r="3.8" fill="url(#pearl)"/>
  </g>
</svg>`;

// Keep the moving pearl in front of the glass, on the same tilted ellipse.
export const traveler = `<svg class="pearl-track" viewBox="0 0 640 560" aria-hidden="true">
  <g transform="rotate(-25 320 280) translate(589 375)">
    <circle r="9" fill="url(#pearl)"/>
  </g>
</svg>`;

export const spiral = `<svg class="spiral" viewBox="-50 -50 100 100" aria-hidden="true">
  ${repeat(19, (i) => {
    const angle = (i * 137.508 * Math.PI) / 180;
    const radius = Math.sqrt(i + 0.5) * 9.8;
    return `<circle cx="${(radius * Math.cos(angle)).toFixed(2)}" cy="${(radius * Math.sin(angle)).toFixed(2)}" r="1.25"/>`;
  })}
</svg>`;

function plate(content: string) {
  return `<svg class="diagram" viewBox="0 0 580 318" aria-hidden="true" fill="none" stroke="currentColor">${content}</svg>`;
}

function sheet(i: number) {
  return `<path d="M-157 ${46 - i * 3.6}l188 -59 126 59-188 59Z" transform="rotate(${i * 1.9 - 24})" stroke-width="1.1" fill="var(--cover)"/>`;
}

function loop(i: number) {
  return `<ellipse rx="${100 + i * 0.53}" ry="${31 + i * 0.29}" transform="rotate(${i * 1.83}) translate(${44 * Math.cos(i * 0.064)} 0)" opacity=".8" stroke-width=".87"/>`;
}

function wave(i: number) {
  return `M-8 ${176 + i * 2.3}C135 ${52 + i * 2.5} 179 ${325 - i * 7} 242 ${144 - i * 2}S357 ${330 - i * 3.3} 411 ${147 + i * 2}S521 ${44 + i * 5} 600 ${120 - i * 2.3}`;
}

export function print(id: "gateway" | "diagnet" | "copilot", home = false) {
  switch (id) {
    case "gateway":
      return plate(`<g transform="translate(290 160) rotate(-11)">
        ${repeat(10, sheet)}
        <g class="sheets">${repeat(9, (i) => sheet(i + 10))}
        <g class="sheets">${repeat(9, (i) => sheet(i + 19))}
        <g transform="rotate(27.3) translate(0 -51)">
        ${repeat(17, (i) => `<path d="M${-128 + i * 7} ${-i * 2.2}l${i % 3 === 0 ? 80 : 105} ${i % 3 === 0 ? 37 : 49}" opacity=".68" />`)}
        <circle cx="70" cy="-6" r="13" fill="currentColor"/></g></g></g></g>`);
    case "diagnet":
      return plate(`<g transform="translate(290 170) scale(.81) rotate(-16)">
        <g class="loops">${repeat(44, loop)}</g>${repeat(54, (i) => loop(i + 44))}
        <circle cx="0" cy="0" r="8" fill="currentColor"/></g>`);
    case "copilot":
      return plate(`${repeat(38, (i) => `<path d="${wave(i)}" stroke-width="1.05" opacity=".79"/>`)}${
        home ? `<path class="wave-trace" d="${wave(37)}" pathLength="100" opacity="0"/>` : ""
      }
        <g fill="var(--cover)"><circle cx="242" cy="70" r="6"/><circle cx="411" cy="147" r="7"/><circle cx="411" cy="221" r="4"/></g>`);
  }
}
