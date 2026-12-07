# CLAUDE.md

Read this before doing anything in this repo.

## The project

I am building the marketing website for Rolling Hills Painting Co., a new house painting company owned by Caden.
The people it is for are mid to high range homeowners in Lancaster County, PA. It leads with interior painting.
I am building it so they trust the company enough to request a free quote or call.

## The stack

- Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no npm.
- Hosted on GitHub Pages, so it is static only: no server code, no database, no way to receive form posts.
- One font: Crimson Text from Google Fonts. Icons are an SVG sprite in `assets/icons/sprite.svg`.
- Python 3.12 + Pillow only for `tools/web_images.py`. Python is not part of the site.
- Do not suggest React, Tailwind, Jekyll, a static site generator, a CMS, or a JS library unless I ask.

## The structure

```
index.html            the whole site: one scrolling page, one <section id> per topic
services.html, our-work.html, about.html, contact.html   redirects to their section of index.html, so old links work
404.html              GitHub Pages serves this for missing URLs
favicon.ico
.nojekyll             tells GitHub Pages to serve files as-is
.gitignore
CLAUDE.md             this file
DESIGN.md             brand rules: colors, type, logos, photo catalog
README.md             how to run, publish, and replace placeholders
assets/css/site.css   the only stylesheet
assets/js/site.js     the only script (menu, active menu link, photo viewer, quote form, scrolling van)
assets/icons/         favicons, share image, sprite.svg
assets/images/        web photos the site loads: <name>.jpg (1600px) + <name>-sm.jpg (800px), plus van.svg (the scrolling van's 8 views)
assets/logos/         web logos with transparent backgrounds
originals/photos/     original phone photos, gitignored, never loaded by the site
originals/branding/   official brand PDF + logo PNGs from the designer
design/design-system.html   one-page reference of tokens and components (not linked from the site)
design/van-animation.md     design of the scrolling van; van-animation-plan.md is its build plan
tools/web_images.py   makes the web copies in assets/images/ from originals/photos/
```

The HTML pages must stay in the repo root: GitHub Pages serves the site from there.
New code goes in one of these. If something does not fit, tell me and we will decide together where it belongs.

## What we have learned

(2026-11-28)
- Brand colors and type come from `originals/branding/brand-guidelines.pdf`. DESIGN.md has the exact hex values and the CSS variables. Use the `--rh-*` variables, never raw hex in components.
- Brand orange `#f37330` fails contrast for text on cream (2.59:1) and white text on it fails too. Buttons and small orange text use `--rh-ember` `#b84a18`. Brand orange is for decoration and hover only.
- Leaf `#84bb41` and amber `#faaa53` only work on forest backgrounds, never on cream.
- The official logo PNGs have solid backgrounds. The site uses the keyed copies in `assets/logos/`, and each only works on the background in its name (`-for-light`, `-for-forest`, `-for-green`).
- Only 5 of the 36 photos are landscape. Layouts are built for portrait (3:4) photos.
- (2026-12-07) The site is one page. The only copied parts are the header logo and the footer, which are also in 404.html.
- Every path is relative (`assets/...`, never `/assets/...`) because a GitHub Pages project site lives at `username.github.io/repo-name/`. A leading slash breaks it.
- 404.html is the exception: it sets a `<base>` tag with a small script, because GitHub serves it at whatever URL was missing.
- The site has to be opened through a server (`python -m http.server 8000`), not by double-clicking: browsers block the icon sprite on `file://`.
- The quote form cannot post anywhere on GitHub Pages. With `data-endpoint` empty it opens the visitor's email app; with a Formspree URL in `data-endpoint` it sends in the background and shows a thank-you. The owner has not approved a form service yet.
- (2026-12-07) Phone, email, license and insurance on the site came from the owner's brief. Anything still missing is a visible placeholder with `class="todo"`; README.md has the full list. Don't fill one in by guessing. Hours are left off until the owner confirms them.
- Reviews must be real customer reviews. Never write or invent review text, even as filler that looks real.
- Copy must not claim years of experience, awards, or anything the owner hasn't confirmed. The logo badge says "est 2026" but the owner calls 2025 the first full year; the owner needs to settle that, so don't write a founding year. The owner writes the Our Story text. No mention of faith.
- Three photos are kept off the site for privacy until cleared: `exterior-stone-house-front-porch` (house number), `commercial-entry-door-red-barnwood` (client's sign), `interior-garage-door-slate-gray` (photographer's reflection).
- The before/after slider was removed in the one-page rebuild (2026-12-07) because nothing used it. It is in git history if real photo pairs arrive. Never fake a "before" photo.
- Service area (changed 2026-12-07): Lancaster County, PA only, shown as towns: Lititz, Manheim, Elizabethtown, Marietta, Maytown, with more to come from the owner. The map in index.html was drawn once from US Census data; a new town is one `<circle>` + `<text>`.
- (2026-11-29) Icons come from Tabler Icons (tabler.io/icons, MIT) and Lucide (lucide.dev, ISC), copied as paths into `sprite.svg`, not loaded as a library. Get a new icon from Tabler first (24px grid, 2px round strokes) and Lucide if Tabler lacks it. Keep the license notice at the top of `sprite.svg`. The design-system page has its own copy of the sprite; update both.
- (2026-11-29) The scrolling van: a drawing of the owner's real 2016 Chevy Express drives a road down the page, along the hill marked `van-road` in the hills artwork, and parks below the quote form (`data-van-park`). The road is built from the page layout, so layout changes need no van changes. Along rows of photos it weaves over one photo and under the next; every photo frame has the class `ph`. Its spot on the road comes straight from the scroll position. The owner tried holding the page back (scroll-jacking) and rejected it, so don't add it back. Design: `design/van-animation.md`, written when the site had five pages.
- (2026-12-07) Corners are nearly square (`--radius` 3px). Round shapes are accents only: hero arch, sun, logo badge, step numbers. Services are interior (the big card), exterior, exterior doors, trim & stairs, accent walls. No commercial, and no decks for now. No photo is used twice.
- The van's views in `assets/images/van.svg` were traced from the owner's reference drawings with scratch scripts that aren't in the repo. To change a view, edit the SVG, or ask to re-trace it. Never add a Chevy bowtie.
- `design/design-system.html` is also published as a claude.ai artifact and has no `<!doctype>` or `<head>` on purpose (the artifact adds them). It is a reference, not a site page.

** UPDATE THIS AS WE GO AGENT **
You have never seen the business. Do not guess facts about it (location, prices, services offered, licenses). Ask.

## Rules

- No secrets belong in this repo. If an API key, password or private form token ends up in a file, stop and tell me. (A Formspree form URL is public and is fine.)
- Explain what you are about to change, and which files, before changing it.
- Prefer the simplest version that works. One file over three. No config systems, no abstractions, no "for later" code.
- Ask before adding a library, a CDN script, or a new tool.
- One change at a time. Do not refactor files I did not ask about.
- If you are unsure about the business, the design, or what I meant, ask. Guessing wastes more of my time than asking does.
- Write code I can read. I am learning. Clear beats clever, always.
- Check changes in a browser at desktop and phone width (about 400px) before saying they are done.

## How I work

I am a student learning this. When you write something non-obvious, add one short comment saying why, not what. If I ask what a line does and the answer is complicated, that line is probably too complicated.
