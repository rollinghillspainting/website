# Rolling Hills Painting Co. — Design System

Source of truth: [originals/branding/brand-guidelines.pdf](originals/branding/brand-guidelines.pdf) (12-page brand outline). Live reference page: [design/design-system.html](design/design-system.html).
Everything in this file is taken from that PDF and the logo files, except where it is marked **[web addition]**. Those are decisions made for the website that the brand guide doesn't cover.

## Brand at a glance

- **Name:** Rolling Hills Painting Co. (wordmark reads "Rolling Hills" with "PAINTING CO." beneath it)
- **Established:** the badge logo says 2026, but the owner calls 2025 the first full year in business. Leave founding years out of the copy until the owner settles it, and don't claim long tenure.
- **Symbol:** a lone oak on a hilltop with a winding path through rolling hills, set in a sun-like circle.
- **Feel:** rural, grounded, trustworthy and classic, not slick. The look is warm cream paper, deep forest greens, one bright orange accent, and a traditional serif.

---

## Logos

The official files are in `originals/branding/`. **Every PNG has a solid background, not a transparent one.** Put each file only on a surface that matches its background color, or crop it into a container of that color.

**For the website use `assets/logos/` instead.** Those are trimmed, web-sized copies with the background keyed out to transparency. Parts of the mark that match the background color go see-through too, so each file only works on the background its name says:

| Web file | Use on |
|---|---|
| `logo-horizontal-for-light.png` | Cream or white (header, light sections) |
| `logo-badge-for-light.png` | Cream or white |
| `logo-badge-for-forest.png` | Forest `#245027` (footer, dark bands) |
| `logomark-circle-for-light.png` | Cream or white |
| `logomark-for-green.png` | Hill green `#437738` |

| File | What it is | Size | Background | Use for |
|---|---|---|---|---|
| `logo-primary-horizontal-cream.png` | Primary logo: circle mark + "Rolling Hills" + orange "PAINTING CO." | 8000×4500 | Cream `#f4f6d1` | Site header, footer, invoices, anything wide |
| `logo-badge-on-cream.png` | Round badge: "Rolling Hills / est 2026 / PAINTING CO." | 4500×4500 | Cream `#f4f6d1` | Social avatar, stickers, "about" section |
| `logo-badge-on-forest.png` | Same badge, knocked out on forest green | 4500×4500 | Forest `#245027` | Dark sections, footer on forest |
| `logomark-circle-on-cream.png` | Circle tree mark only, with outline ring | 4500×4500 | Cream `#f4f6d1` | Favicon source, small spaces |
| `logomark-on-green.png` | Tree mark, no ring, light green on mid green | 4500×4500 | Green `#437738` | App icon, decorative tile |
| `brand-guidelines.pdf` | Full brand outline | — | — | Reference |

**Variants shown in the PDF that have no file here:**
- Primary horizontal logo on forest green (cream text and mark, orange "PAINTING CO."). The page 1 bottom panel shows it.
- "RH" monogram in an arch (light-green mark, cream "RH", orange "PAINTING CO." on green). The page 3 right panel shows it.
- Four logomark colorways: forest on forest, amber on orange, leaf on green, cream on leaf (page 2).

> **To do [web addition]:** ask the designer for **SVG or transparent PNG** exports of the primary logo (both colorways) and the logomark. Until those arrive, the site uses the keyed copies in `assets/logos/`. Don't recolor or redraw the logo by hand.

### Logo rules (from the guide)

- **Clearspace:** keep empty space of at least **¼ of the logo's height** on every side (page 9 shows ¼ boxes at the corners of each lockup).
- Use only the approved colorways above. Don't stretch, rotate, recolor, add effects, or rebuild the wordmark in live type. The wordmark is not set in Crimson Text.
- On cream or light backgrounds, use the green logo. On forest, use the cream knockout version.
- **[web addition]** Minimum size: horizontal logo at least 160px wide on screen; logomark at least 32px.

---

## Color

Six brand colors, exactly as listed on the palette page (page 4). Names are ours; hex values are the guide's.

| Token | Hex | Name | Role |
|---|---|---|---|
| `--rh-forest` | `#245027` | Forest | Primary dark. Headings, dark sections, footer, body text on cream |
| `--rh-green` | `#437738` | Hill Green | Logo green. Secondary surfaces, links, icons, borders |
| `--rh-leaf` | `#84bb41` | Leaf | Bright accent green. Highlights, dots, decorative shapes, used **on forest** |
| `--rh-cream` | `#f4f6d1` | Cream | Primary light background. Text on dark sections |
| `--rh-orange` | `#f37330` | Sunset Orange | Brand accent ("PAINTING CO."). CTAs, emphasis, decoration |
| `--rh-amber` | `#faaa53` | Amber | Secondary warm accent. Highlights, used **on forest** |

**[web addition] supporting tones** (derived, not in the guide):

| Token | Hex | Why |
|---|---|---|
| `--rh-ember` | `#b84a18` | Darker orange for **text and button fills** that must pass WCAG AA. Brand orange fails on light backgrounds (see below). Cream on ember = 4.70:1 |
| `--rh-paper` | `#fbfcef` | A lighter cream for cards that sit on a cream page |
| `--rh-ink` | `#1c2b1d` | Near-black green for long body copy when forest feels heavy (13.4:1 on cream) |

### Contrast (WCAG 2.1, computed)

| Foreground → Background | Ratio | Verdict |
|---|---|---|
| Forest on Cream | **8.42** | ✅ All text |
| Cream on Forest | **8.42** | ✅ All text |
| Hill Green on Cream | **4.82** | ✅ All text (just above the 4.5 minimum) |
| Leaf on Forest | **4.07** | ⚠️ Large text (≥24px, or ≥19px bold) and icons only |
| Amber on Forest | **4.86** | ✅ All text |
| Forest on Amber | **4.86** | ✅ All text |
| Ember on Cream / Cream on Ember | **4.70** | ✅ All text |
| Forest on Orange | 3.24 | ⚠️ Large or bold text only |
| **Orange on Cream** | **2.59** | ❌ Not for text. Decoration only |
| **White on Orange** | **2.87** | ❌ Never use for button labels |
| Leaf on Cream | 2.07 | ❌ Not for text |

**Rules that follow from these numbers:**
1. Most of the page is **cream with forest text**. Forest sections with cream text create rhythm and weight.
2. **Primary CTA button:** `--rh-ember` fill with cream text. Hover goes to `--rh-orange` fill with forest text, bold and at least 18px. Brand orange alone is for accents: underlines, rules, icons, the "PAINTING CO." echo, and large display words.
3. Leaf and amber only work **on forest**, never on cream.
4. Keep orange scarce, the way the logo uses it. Roughly 5% of any screen, as in the logo file itself.

---

## Typography

**One typeface: Crimson Text** (Google Fonts, free). Weights in the guide: Regular 400, Italic, Semibold 600, Semibold Italic, Bold 700, Bold Italic.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
```

Fallback stack: `"Crimson Text", Georgia, "Times New Roman", serif`.

### Scale

The guide's print hierarchy is Display 100pt · H1 75pt · H2 36pt · Caption 24pt · Body 20pt. **[web addition]** Mapped to screen with the same proportions relative to body. Crimson Text has a small x-height, so body copy is set larger than the usual 16px.

| Role | Guide | Web (mobile → desktop) | Weight | Line height |
|---|---|---|---|---|
| Display (hero only) | 100pt | `clamp(2.75rem, 7vw, 5.5rem)` | 600 | 1.0 |
| H1 | 75pt | `clamp(2.25rem, 5vw, 4.25rem)` | 600 | 1.05 |
| H2 | 36pt | `clamp(1.75rem, 3vw, 2.25rem)` | 600 | 1.15 |
| H3 / Caption-lead | 24pt | `1.375rem` | 600 | 1.3 |
| Body | 20pt | `1.1875rem` (19px) | 400 | 1.6 |
| Small / labels **[web addition]** | — | `1rem` | 600 | 1.4 |

- Headings use Semibold (600). The guide's own slide titles are set this way.
- Use italic for pull quotes and testimonials.
- Use uppercase with `letter-spacing: 0.08em` for small eyebrow labels, echoing "PAINTING CO." Keep it under about four words.
- Limit body measure to about 65 characters (`max-width: 38rem`).

---

## Shapes & motifs

Taken from the guide's own layouts:

- **The arch.** The palette page uses tall arch and half-round swatches, and the RH monogram sits in an arch. Use one arch-topped frame (`border-radius: 999px 999px 0 0`), on the opening photo. It is an accent; every other photo is nearly square.
- **The circle / sun.** The logomark is a circle with a hill cutting across it. Use circles for the sun, the logo badge and the step numbers.
- **Rolling hill line.** **[web addition]** Use a soft wavy SVG divider in green tones between sections, matching the hills in the mark.
- **Corners:** nearly square, `3px`, on cards, buttons, photos, form fields and tags. (Changed 2026-12-07 at the owner's request for a more angular look.)
- **Paper feel:** cream backgrounds, flat color, no gradients and no glossy shadows. If a shadow is needed, keep it soft, low, and green-tinted (`0 8px 24px rgb(36 80 39 / .12)`).

---

## CSS tokens

```css
:root {
  /* brand (from guide) */
  --rh-forest: #245027;
  --rh-green:  #437738;
  --rh-leaf:   #84bb41;
  --rh-cream:  #f4f6d1;
  --rh-orange: #f37330;
  --rh-amber:  #faaa53;
  /* web additions */
  --rh-ember:  #b84a18;
  --rh-paper:  #fbfcef;
  --rh-ink:    #1c2b1d;

  --font: "Crimson Text", Georgia, "Times New Roman", serif;
  --fs-display: clamp(2.75rem, 7vw, 5.5rem);
  --fs-h1: clamp(2.25rem, 5vw, 4.25rem);
  --fs-h2: clamp(1.75rem, 3vw, 2.25rem);
  --fs-h3: 1.375rem;
  --fs-body: 1.1875rem;
  --fs-small: 1rem;

  --radius: 3px;
  --radius-arch: 999px 999px 0 0;
  --shadow: 0 8px 24px rgb(36 80 39 / .12);
  --measure: 38rem;
  --container: 72rem;
}
```

---

## Photography

Original project photos are in `originals/photos/` (gitignored). Web copies are in `assets/images/`. Files are named `<category>-<subject>-<detail>.jpg`, where category is `exterior`, `interior`, or `commercial`.

**Technical notes**
- Originals are 4–5 MB phone shots (3072×4096 or 2448×3264). **Never ship them directly.** `python tools/web_images.py` makes the web copies: a 1600px `<name>.jpg` and an 800px `<name>-sm.jpg`, both JPEG at quality 78.
- **Only 5 of 36 are landscape**, so hero and banner slots will need portrait crops (`object-fit: cover` with a set `object-position`) or a split layout with the photo on one side.
- Some shots show very wide-angle distortion (`interior-bathroom-sage-wall`, `interior-bathroom-charcoal-door`, the stairwells). Use these small or in galleries rather than as features.

**Check before publishing**
- `exterior-stone-house-front-porch.jpg`: the **house number "4024" is clearly visible**. Get the homeowner's OK or crop/blur it.
- `commercial-entry-door-red-barnwood.jpg`: shows the **client's business sign ("MainJoy Unlimited") and suite number**. Get permission or crop it.
- `interior-garage-door-slate-gray.jpg`: the **photographer's reflection is visible** in the door glass, and the shelving is cluttered. Gallery use only, or skip.
- `interior-living-room-brown-accent-wall-*`, `interior-coral-accent-wall-kitchen`, and `interior-sunroom-arched-window` show furnished, lived-in homes. Confirm with the homeowners.

### Image library

**Best hero / feature candidates:** `exterior-stone-house-front-porch` (strongest exterior), `interior-sunroom-arched-window` (landscape, bright), `exterior-side-porch-white-columns`, `exterior-dormer-trim-black-windows` (landscape), `exterior-historic-yellow-clapboard`.

| File | Orient. | Subject | Good for |
|---|---|---|---|
| **Exterior** | | | |
| `exterior-stone-house-front-porch.jpg` | P | Stone colonial, white porch columns, stained double doors | Hero, exterior service |
| `exterior-side-porch-white-columns.jpg` | P | Side porch with white columns, flagstone path | Exterior service, gallery |
| `exterior-portico-white-columns-brick.jpg` | P | Brick entry portico, white columns and trim, wood door | Exterior / trim |
| `exterior-white-bumpout-stone-house.jpg` | P | White-trimmed bump-out with black windows, dormer above | Trim and siding |
| `exterior-dormer-bumpout-closeup.jpg` | P | Close-up of the same dormer and bump-out | Gallery |
| `exterior-dormer-trim-black-windows.jpg` | **L** | Crisp white trim around black triple window | Banner, trim detail |
| `exterior-historic-yellow-clapboard.jpg` | P | Historic yellow clapboard, brown door and shutters, white rails | Exterior, "character homes" |
| `exterior-historic-white-clapboard-green-trim.jpg` | P | Historic white clapboard with green trim, trellis | Exterior, gallery |
| `exterior-door-white-blue-trim-1.jpg` | P | White entry door, slate-blue trim, stone veneer | Doors and trim |
| `exterior-door-white-blue-trim-2.jpg` | P | Second white door with blue trim | Gallery |
| `exterior-door-slate-gray.jpg` | P | Slate-gray painted door on beige siding | Doors |
| **Commercial** | | | |
| `commercial-entry-door-red-barnwood.jpg` | P | Red entry door and sidelights in barn-wood facade | Commercial service (see privacy note) |
| **Interior** | | | |
| `interior-sunroom-arched-window.jpg` | **L** | Sunroom, cream walls, arched window | Hero, interior service |
| `interior-coral-accent-wall-kitchen.jpg` | **L** | Coral accent wall with kitchen pass-through | Color / accent walls |
| `interior-living-room-brown-accent-wall-1.jpg` | P | Living room, chocolate accent wall | Accent walls |
| `interior-living-room-brown-accent-wall-2.jpg` | **L** | Same room, wide view | Accent walls, banner |
| `interior-foyer-two-story-chandelier.jpg` | P | Two-story foyer, high walls, chandelier | "High ceilings" / interior |
| `interior-hallway-upstairs-greige.jpg` | P | Upstairs hallway, greige walls | Interior, gallery |
| `interior-hallway-long-greige-1.jpg` | P | Long hallway, fresh greige, white doors | Interior |
| `interior-hallway-long-greige-2.jpg` | P | Same hallway, second angle | Gallery |
| `interior-stairway-gray-black-treads.jpg` | P | Gray stairwell, white risers, black treads, exposed beams | Stairs / trim, feature |
| `interior-stairway-ochre-wall.jpg` | P | Ochre wall, white risers, wood treads | Stairs / color |
| `interior-stairwell-window-1.jpg` | P | Cream stairwell with window | Gallery |
| `interior-stairwell-window-2.jpg` | P | Same stairwell looking down | Gallery |
| `interior-bedroom-vaulted-two-windows.jpg` | P | Empty vaulted bedroom, cream walls | Interior, new construction |
| `interior-bedroom-vaulted-corner.jpg` | P | Same bedroom, corner | Gallery |
| `interior-bedroom-door-trim.jpg` | P | Shaker door and trim, cream walls | Trim and doors |
| `interior-window-trim-detail.jpg` | P | Window casing and sill detail | Trim detail |
| `interior-bedroom-sloped-ceiling.jpg` | P | Bedroom with sloped ceiling, sunlight | Interior, gallery |
| `interior-bathroom-sage-ceiling.jpg` | **L** | Bathroom walls and ceiling, soft sage/cream | Bathrooms |
| `interior-bathroom-sage-wall.jpg` | P | Same bathroom, wall and towel bar | Gallery |
| `interior-bathroom-sage-door.jpg` | P | Same bathroom, wall and white door | Gallery |
| `interior-bathroom-charcoal-shower.jpg` | P | Charcoal bathroom, shower | Bold color |
| `interior-bathroom-charcoal-sink.jpg` | P | Charcoal walls, white window trim, sink | Bold color, feature |
| `interior-bathroom-charcoal-door.jpg` | P | Charcoal wall, gray door | Gallery |
| `interior-garage-door-slate-gray.jpg` | P | Garage/workshop door painted slate gray | Gallery only (see note) |

<details>
<summary>Original filename → new filename</summary>

| Original | New |
|---|---|
| IMG20260408173526 | interior-hallway-upstairs-greige |
| IMG20260408173603 | interior-foyer-two-story-chandelier |
| IMG20260608174115 | exterior-door-white-blue-trim-1 |
| IMG20260608174207 | exterior-door-white-blue-trim-2 |
| IMG20260609174122 | exterior-dormer-trim-black-windows |
| IMG20260609174741 | exterior-white-bumpout-stone-house |
| IMG20260609174747 | exterior-dormer-bumpout-closeup |
| IMG20260609174805 | exterior-stone-house-front-porch |
| IMG20260609174930 | exterior-side-porch-white-columns |
| IMG20260609175006 | exterior-portico-white-columns-brick |
| IMG20260618191951 | exterior-historic-yellow-clapboard |
| IMG20260618192245 | exterior-historic-white-clapboard-green-trim |
| IMG20260626185219 | commercial-entry-door-red-barnwood |
| IMG20260724163241 | interior-bedroom-vaulted-two-windows |
| IMG20260724163250 | interior-bedroom-vaulted-corner |
| IMG20260724163302 | interior-bedroom-door-trim |
| IMG20260724163315 | interior-window-trim-detail |
| IMG20260803101818 | interior-living-room-brown-accent-wall-1 |
| IMG20260803101821 | interior-living-room-brown-accent-wall-2 |
| IMG20260805161039 | interior-bathroom-sage-ceiling |
| IMG20260805161042 | interior-bathroom-sage-wall |
| IMG20260805161050 | interior-bathroom-sage-door |
| IMG20260829085716 | interior-bedroom-sloped-ceiling |
| IMG20260829090031 | interior-stairwell-window-1 |
| IMG20260829090032 | interior-stairwell-window-2 |
| IMG20260915123714 | interior-coral-accent-wall-kitchen |
| IMG20260915123718 | interior-sunroom-arched-window |
| IMG20260918142113 | interior-bathroom-charcoal-shower |
| IMG20260918142121 | interior-bathroom-charcoal-sink |
| IMG20260918142133 | interior-bathroom-charcoal-door |
| IMG20260918143017 | interior-stairway-gray-black-treads |
| IMG20260925115057 | interior-stairway-ochre-wall |
| IMG20261106175437 | interior-hallway-long-greige-1 |
| IMG20261106175439 | interior-hallway-long-greige-2 |
| IMG20261111144344 | interior-garage-door-slate-gray |
| IMG20261111154129 | exterior-door-slate-gray |
| Official Logos_Artboard 8 | logo-primary-horizontal-cream |
| Official Logos_Artboard 9 | logo-badge-on-cream |
| Official Logos_Artboard 10 | logo-badge-on-forest |
| Official Logos_Artboard 11 | logomark-circle-on-cream |
| Official Logos_Artboard 12 | logomark-on-green |
| Brand Outline.pdf | brand-guidelines.pdf |

</details>

---

## Not defined by the brand guide (decide before launch)

- Tagline, full town list, hours
- Icon style (suggestion: simple line icons in `--rh-green`, 2px stroke, rounded caps)
- Dark mode (suggestion: none. The cream/forest system already provides both light and dark surfaces)
