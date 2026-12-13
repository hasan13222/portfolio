---
version: 1
slug: "src-app-page-js"
primary_target: "src/app/page.js"
related_targets: []
---

# Surface brief: home page (one-page portfolio)

Scope: the whole one-page site (navbar, hero, projects, about, skills, contact, footer, project dialog).
Mode: Experience (portfolio; the work leads).
Audience and job: see PRODUCT.md. Recruiters and freelance clients decide in minutes, then contact or download the CV.
Constraints: styling only. Content, routes, structure, behaviour and tests stay. Light and dark themes both ship.
User decisions (2026-12-13): skill pills keep the tech logo with no accent dot; project buttons keep their labels ("Live site", "Source code", "All N features"/"Details"); accent text uses #115E59 and the placeholder is darkened to #54675E so both pass WCAG AA.

## Direction contract

THESIS: The page is one moulded sage material: every surface is the same #DCE6E1 clay pressed up (raised) or down (inset), never bordered or tinted. It refuses the category default of white cards with hairlines and glassy sticky nav.

OWN-WORLD: Ground and elements #DCE6E1; dual shadows #AFC1B9/#F7FFFB; deep green ink #15302A, muted #40564D; one teal accent #0F766E (pressed #115E59). Space Grotesk 700 headlines, Inter body. Pills for every action, 32-36px section slabs, 14-16px inner tiles and wells.

STORY: The visitor sees who Jamil is and that he is free for work, sees shipped projects pressed into raised cards, checks experience in inset tiles, then contacts him through an inset form or downloads the CV.

FIRST VIEWPORT: Floating raised nav bar (20px radius). Left: inset availability badge, ~68px Space Grotesk headline, subtitle, bio, raised accent "Contact me" pill, raised "Download CV" pill, raised social circles. Right: avatar in a raised disc with an inset ring.

FORM: seed: none (pinned) — "Restyle my portfolio site with a 'Sage' neumorphism (soft UI) theme ... Change only the styling."

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
