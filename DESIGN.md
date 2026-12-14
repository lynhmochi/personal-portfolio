---
name: Celadon studies
description: A computational botanical plate and an engineering portfolio.
colors:
  paper: "#f9f9f3"
  ink: "#172e28"
  secondary: "#495d55"
  jade: "#386854"
  wash: "#e5eee5"
  line: "#c8d3c8"
  orbit: "#b5a17a"
  focus: "#916120"
typography:
  display:
    fontFamily: "Instrument Serif, Times New Roman, serif"
    fontSize: "clamp(6.25rem, 9.6vw, 9.6rem)"
    fontWeight: 400
    lineHeight: 0.89
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.65
rounded:
  pill: "32px"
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

Use ink for work and identity, jade for emphasis and metadata. Champagne is decorative, not body text. The dark palette changes paper to #10201e, ink to #f3f4e9 and jade to #addeca. Preserve the original colors in the project art and screenshots.

## Typography

Instrument Serif roman and italic give the name two voices. Keep the compact line height for the signature alone. Manrope carries the prose, navigation and measurements.

Article pages use the same local faces (the CSS alias `Instrument` is Instrument Serif). Their two-part headlines use 3.7–6rem on wide screens and 3–4.25rem on phones. The reading scale uses 1.115rem prose, 1.025rem on phones, 0.875rem captions, 2.2rem pull quotes and 2.4–3.35rem chapter titles. Code and data labels use their own compact scale.

## Layout

At wide sizes the artwork and signature face each other. The location and illustration legend align at the foot of the spread. Below 741px the introduction precedes the sculpture, the work index becomes a single column and the legend keeps both arrows visible.

For case studies, replace the sculpture with a piece of evidence. Use a 680px reading column and a left contents rail, moving the rail above the article at 980px. The green and champagne diagram grounds echo the original project covers. Code examples use the night palette in both themes, with one highlighted decision line. Each illustration needs its own caption, and synthetic data must be identified.

## Elevation & Depth

Reserve shadows for overlapping product screenshots and the mobile navigation. Use whitespace and fine rules instead of card shadows.

## Shapes

The six-loop floral mark recurs in the favicon. Keep project covers rectangular. Rounded controls are actions, not tags.

## Components

Case-study covers and titles share one native link with a visible “Read case study” label. Keep the smaller “Quick overview” disclosure separate and below it. A project without a story keeps the full summary as its disclosure. Use a dialog only to inspect full screenshots. The sculpture never advances automatically.

## Do's and Don'ts

Preserve the reduced-motion override, 44px button targets and visible focus rings. Keep outcome claims next to their scope. Never present illustrative artwork as benchmark data.
