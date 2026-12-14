---
name: Celadon studies
description: A computational botanical plate and an engineering portfolio.
colors:
  paper: "#faf7ef"
  ink: "#16362b"
  secondary: "#475d51"
  jade: "#30664f"
  wash: "#e6eee4"
  line: "#ccd5c8"
  orbit: "#b19159"
  focus: "#895916"
  night-paper: "#121c1b"
  night-ink: "#f6f0de"
  night-secondary: "#c4cfc3"
  night-jade: "#9ed8bc"
  night-wash: "#1c302c"
  night-line: "#3b534b"
  night-orbit: "#dbb776"
  night-focus: "#f4cf8a"
typography:
  display:
    fontFamily: "Instrument, Instrument fallback, Times New Roman, serif"
    fontSize: "min(1rem + 9.5vw, 10rem)"
    fontWeight: 400
    lineHeight: 0.91
    letterSpacing: "-0.035em"
  introduction:
    fontFamily: "Instrument, Instrument fallback, Times New Roman, serif"
    fontSize: "clamp(1.4rem, 0.9rem + 1vw, 1.875rem)"
    fontWeight: 400
    lineHeight: 1.26
  section:
    fontFamily: "Instrument, Instrument fallback, Times New Roman, serif"
    fontSize: "clamp(3rem, 5.1vw, 5rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.028em"
  metadata:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.65
rounded:
  pill: "999px"
  project: "6px"
spacing:
  gutter: "clamp(24px, 7.6vw, 140px)"
  section: "clamp(68px, 8.5vw, 140px)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
---

## Overview

Two related collections: Linh's computational sculptures and the tools she builds. The first is navigable by figure; the second opens to reveal the engineering decisions and scope of each result.

## Colors

Day pairs warm alabaster paper with deep forest ink and jade emphasis. Keep champagne to the ornaments, not body text. Night uses forest-slate paper, cream type, celadon accents and warm gold for the orbit and code highlights. Use the stronger focus gold for keyboard outlines. Preserve the original colors in the project art and screenshots.

Start with the system theme unless the visitor has saved a choice. The browser theme color follows the paper on both the portfolio and article pages. Without scripting, use the day palette and omit the toggle.

## Typography

Instrument Serif roman and italic give the name two voices. Keep the compact line height for the signature alone. Set the short introduction in italic with balanced lines. Manrope carries the prose, navigation and measurements. Use 600 weight for location and figure metadata and 650 for project fields and dates.

Preload all three local font files. If they miss first paint, keep the readable fallback for that navigation instead of reflowing the page. The local Times-compatible cuts are sized to the signature (81%) and italic introduction (86.4%).

Article pages use the same local faces (the CSS alias `Instrument` is Instrument Serif). Their two-part headlines use 3.7–6rem on wide screens and 3–4.25rem on phones. The reading scale uses 1.115rem prose, 1.025rem on phones, 0.875rem captions, 2.2rem pull quotes and 2.4–3.35rem chapter titles. Code and data labels use their own compact scale.

## Layout

At wide sizes the artwork and signature face each other. The location and illustration legend align at the foot of the spread. Below 741px, place the location between the introduction's actions and the sculpture, keep both arrows beside the legend and use a single-column work index. Set the Ho Chi Minh City clock in tabular numerals (HH:mm ICT); update on the minute in Asia/Ho_Chi_Minh. Without scripting, show just the city.

Use native decimal markers for the experience timeline, with a fine rule between jobs. Stack skill categories above their lists on narrower screens and keep multiword technology names together where they fit.

For case studies, replace the sculpture with a piece of evidence. Use a 680px reading column and a left contents rail, moving the rail above the article at 980px. The green and champagne diagram grounds echo the original project covers. Code examples use the night palette in both themes, with one highlighted decision line. Each illustration needs its own caption, and synthetic data must be identified.

## Elevation & Depth

Reserve shadows for overlapping product screenshots and the mobile navigation. Use whitespace and 1px rules instead of card shadows.

## Shapes

The six-loop floral mark recurs in the favicon. Keep project covers rectangular with 6px corners. Reserve pill shapes for actions, not tags.

## Components

Case-study covers and titles share one native link with a visible “Read case study” label. Keep the smaller “Quick overview” disclosure separate and below it. A project without a story keeps the full summary as its disclosure. Align the brief, approach and outcome in that order. Escape closes the active overview and returns focus to its summary.

Use a dialog only to inspect full screenshots. Pair English and Vietnamese captions with a position and mock-data label. Navigate in reading order with the arrows, and return focus to the original thumbnail on close. Without scripts the images link directly to their full-size files.

Celadon bloom rests on arrival. Only the arrows advance the plate. Keep the ellipse fixed while the pearl ring turns one 18° step in the chosen direction. Crossfade and turn the specimens slightly around the same center; keep the previous one in view while the next image loads. Press feedback moves the glyph, not the 44px target. Reduced motion swaps the figure directly with the orbit at rest. Without scripting, retain the first plate and legend but omit the arrows.

## Do's and Don'ts

Preserve the reduced-motion override, 44px button targets and visible focus rings. Keep outcome claims next to their scope. Never present illustrative artwork as benchmark data.
