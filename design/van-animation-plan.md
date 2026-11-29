# Scrolling van: build plan

**Goal:** build the van described in [van-animation.md](van-animation.md).

**How it fits together:**
- **The drawing:** `assets/images/van.svg` holds eight `<symbol>` views. Every view uses the same `viewBox="0 90 1672 750"`, the same scale and the same ground line, so swapping views never makes the van jump or change size.
- **The behaviour:** a new section at the end of `assets/js/site.js`:
  1. load the drawing;
  2. build the route from the page layout;
  3. every frame, move the van toward the reading line and pick the view.
- **The look:** a short section in `assets/css/site.css` covers the layer, size, wheel spin, bounce and the lamp.

**Stack:** plain HTML, CSS and JavaScript. No library, no build step. The views are traced in the scratchpad with Python and Pillow. That is a drawing aid only: it isn't part of the site or the repo.

**Spec:** [design/van-animation.md](van-animation.md) (approved 2026-11-29).

## Global constraints

- **Paths:** every path is relative (`assets/images/van.svg`, never `/assets/...`).
- **Colours:** in CSS, use the `--rh-*` variables. Inside the SVG file, hex values are fine: it's artwork, like the hill drawings already in the pages.
- **Off-limits:**
  - the van never takes clicks (`pointer-events: none`);
  - it is hidden from screen readers (`aria-hidden="true"`);
  - it never makes the page scroll sideways.
- **Sizes:**
  - **length:** 120px on desktop, 90px at 720px wide and under;
  - **reading line:** 60% of the way down the window;
  - **turn-around:** after going back more than a third of the window height;
  - **turn time:** about 0.5s.
- **Reduced motion:** the van is parked and still.
- **404:** there's no van, because 404 has no `data-van-park` button.
- **Commits:** none. The owner commits.
- **Code style:** code a student can read. Each non-obvious line gets one short comment saying why.

## Review focus

These are the conditions most likely to go wrong. Each one has a check in the task that owns it.

1. **A jump to the bottom** (End key, or tapping a footer link). The van must not crawl the whole route on screen. *Expected:* while it's off-screen it catches up out of sight, then arrives normally. (Task 1, check 1g)
2. **The window is resized mid-page.** *Expected:* the route is rebuilt, and the van carries on from the same fraction of its trip. (Task 1, check 1h)
3. **Fonts or photos load late and the page grows.** *Expected:* a ResizeObserver on `<body>` rebuilds the route. (Task 1, check 1h)
4. **The phone layout:** the margins are too thin and the quote buttons stack. *Expected:*
   - the down stretches run off-screen;
   - the parking spot still doesn't cover a button;
   - the page never scrolls sideways.

   (Task 1, check 1e; Task 5)
5. **`van.svg` fails to load,** for example on `file://`. *Expected:* no van, no error in the console, and the rest of `site.js` still runs. (Task 1, check 1i)

---

### Task 1: the layer, the route and the motion (with placeholder boxes)

**Files:**
- Modify: `assets/js/site.js`. Add a "Scrolling van" section at the end of the IIFE.
- Modify: `assets/css/site.css`. Add a "Scrolling van" section before the footer section.
- Create: `assets/images/van.svg`, holding eight placeholder symbols. Each one is a labelled box with two wheels, on the shared viewBox and ground line.
- Modify: add `data-van-park` to one button on each of `index.html`, `services.html`, `our-work.html` and `about.html` (the amber cta-band button), and on `contact.html` (the form's submit button).

**What later tasks rely on:**
- **Symbol ids:** `van-right`, `van-left`, `van-down`, `van-up`, `van-down-right`, `van-down-left`, `van-up-right`, `van-up-left`.
- **The anchor:** the bottom centre of the ground line, at user point (836, 828). In the outer 0–750 box that is (836, 738).
- **Hooks inside a symbol:**
  - `.van-body` gets `translate(0, var(--bounce))` and `rotate(var(--dip))`;
  - `.van-wheel` gets `rotate(var(--spin))`;
  - `.van-lamp` gets `opacity: var(--lamp)`.

  JS sets those custom properties on the outer `<svg class="van-art">`.

**Steps:**

- [ ] **1. Mark the parking buttons.** Add the `data-van-park` attribute to the five buttons listed above. Leave 404 alone.

- [ ] **2. Write the placeholder `van.svg`.** It is a zero-size `<svg>` holding the eight symbols. Each placeholder has:
  - a body rectangle, sized to that view's real proportions;
  - its name as text;
  - an arrow showing which way it faces;
  - two `.van-wheel` groups with a spoke, so the spin is visible;
  - a `.van-lamp` circle at the front.

- [ ] **3. Add the CSS:**
  - **`.van-layer`:** `position:absolute; left:0; top:0; width:100%; overflow:clip; pointer-events:none; z-index:40`. It sits below the header's `z-index:50`. Its height is set by JS.
  - **`.van`:** `position:absolute; left:0; top:0; will-change:transform`.
  - **`.van-art`:** width `var(--van-w)`, which is 120px, or 90px at 720px and under.
  - **Hiding:** `.van-layer.is-hidden { opacity:0 }`, with a 0.2s transition.
  - **Hook rules:** for `.van-body`, `.van-wheel` and `.van-lamp`, with `transform-box: fill-box; transform-origin: 50% 100%` on `.van-body` and `center` on `.van-wheel`.

- [ ] **4. Load and insert the drawing (JS):**
  ```js
  fetch('assets/images/van.svg')
    .then(r => r.ok ? r.text() : Promise.reject())
    .then(t => { document.body.insertAdjacentHTML('afterbegin', t); startVan(park); })
    .catch(() => {});
  ```
  A failed load means no van and no error.

- [ ] **5. Build the route (JS, `buildRoute()`).** It returns `{ pts: [{x, y, t, s}], corners: [s…], L }`:
  - `x` and `y` are page coordinates;
  - `t` is the trigger: the reading-line y at which this point opens up;
  - `s` is the distance along the route.

  How it is built:
  - **Sections:** take `main > section` in order.
  - **Stretches:** for each pair (A, B), make one across stretch:
    - if A is `.page-hero`, the stretch is the crest of A's `.hills` top path, sampled every 24px using `getPointAtLength` and `getScreenCTM`;
    - otherwise it is a flat line at y = A's bottom.
  - **Stop:** stop after the stretch at the parking spot.
    - **cta button:** one last stretch along the `.cta-hills` top path, ending with the van's centre at `actions.right + 14 + W/2`.
    - **Contact:** the stretch in the gap below the button's section, ending at the button's centre x.
  - **Margins:**
    - `left = wrap.left / 2`;
    - `right = (vw + wrap.right) / 2`.
    - If either margin is narrower than the front view's width plus 16px, use off-screen x values instead: `-W` and `vw + W`.
  - **Directions:** the last stretch always runs right to left. Work backwards from it, alternating direction for each earlier stretch.
  - **Joining:** consecutive stretches are joined by a straight down stretch at the margin x.
  - **Triggers:**
    - every point on an across or hill stretch gets `t` = that stretch's first y;
    - points on a down stretch get `t = y`.
  - **Corners:** every point where the direction turns between horizontal and vertical goes in `corners`.

- [ ] **6. Find the target (`targetS(readY)`).** Find the last point with `t ≤ readY`.
  - If the next point's `t` is larger, interpolate between the two by `t`.
  - Otherwise, return that point's `s`.

  This makes a whole across stretch open up at once, while a down stretch follows the page.

- [ ] **7. Write the motion loop (requestAnimationFrame).**
  - **Each frame:** `dt` is capped at 0.05s, and the target is `diff = targetS(scrollY + 0.6*vh) - s`.
  - **Turning around:**
    - if `facing = +1` and `diff < -vh/3`, or `facing = -1` and `diff > vh/3`, start a 0.5s turn;
    - during the turn, `v = 0` and the view steps through the turn sequence;
    - at the end of the turn, `facing` flips.
  - **Speed:**
    - aim for `want = sign(diff) * min(1400, sqrt(2*1800*|diff|))`;
    - cap it by the distance to the next corner in the direction of travel, `sqrt(220² + 2*1800*d)`;
    - move `v` toward `want` by at most `1400*dt` when speeding up and `1800*dt` when braking;
    - then `s += v*dt`, kept within 0 and `L`.
  - **Catch-up out of sight:** if the van is more than half a window outside the view and `|diff|` is more than one window height, step `s` toward the target 20px at a time while the point stays off-screen.
  - **Facing direction:** `f = facing * (direction of the route at s)`.
  - **View:**
    - within `0.35*W` of a corner, use the corner view made from the two directions (for example `down-right`);
    - otherwise use the straight view from the larger component of `f`.
  - **Tilt:** in the side views only, `atan(f.y / f.x)`.
  - **Wheel spin:** `spin += (v*dt*facing) / wheelRadiusPx`, in radians. The mirrored left view reverses it on its own.
  - **Springs:**
    - **dip:** follows braking, up to 1.5°;
    - **bounce:** gets a kick at each hill crest (from the change in slope times speed) and a kick when the van comes to rest from above 60px/s;
    - both settle on a damped spring with `k = 180` and `c = 9`.
  - **Parking:** when `s ≥ L - 1`, `|v| < 5` and `facing = +1`:
    - nod (a dip kick of 2.5°);
    - then `--lamp` goes 0 → 1 → 0 over 0.45s, once;
    - it is re-armed once `s < L - 40`.
  - **Position:** `translate(x - W/2, y - H*738/750)`, then `rotate(tilt)` about the bottom centre.

- [ ] **8. Hiding.** Toggle `.is-hidden` on the layer while any of these is true:
  - `#mobile-nav.open`;
  - `#lightbox[open]`;
  - the window is 720px wide or under and `document.activeElement` is an input, textarea or select.

  Check this every frame. It's cheap.

- [ ] **9. Rebuilding.** Watch `<body>` with a ResizeObserver. When it fires, rebuild on the next frame:
  1. keep the van's place in the trip as a fraction, `s/L`;
  2. rebuild the route;
  3. set `s` to the same fraction of the new length;
  4. set the layer height to `document.documentElement.scrollHeight`.

- [ ] **10. Reduced motion.** If `matchMedia('(prefers-reduced-motion: reduce)').matches`:
  - build the route;
  - put the van at `s = L` in its final view;
  - skip the loop, but still rebuild on resize.

- [ ] **11. Check in the browser** at 1440px and 400px, on all five pages, through `python -m http.server`:
  - **1a.** There are no console errors.
  - **1b.** Draw the route as a debug overlay (a temporary dotted polyline). Every across point sits in a gap or on a hill crest, never over content.
  - **1c.** Scroll down slowly: the van follows, brakes at corners, and shows the corner boxes.
  - **1d.** Scroll back a little: it reverses. Scroll back a long way: it turns around.
  - **1e.** At 400px, the down stretches are off-screen, and `document.documentElement.scrollWidth === innerWidth`.
  - **1f.** It parks next to the buttons (or under the contact button), nods and blinks once.
  - **1g.** Press End from the top: the van appears near the bottom within about 2s and drives in.
  - **1h.** Resize mid-page: the van stays near where it was.
  - **1i.** Block `van.svg` (rename it for a moment): no van, no console error, and the menu still works.
  - **1j.** With reduced motion emulated, the van is parked and still.

  Remove the debug overlay afterwards.

### Task 2: the side views (passenger and driver)

**Files:** modify `assets/images/van.svg`.

- [ ] **1. Passenger side.** Copy the approved drawing from the scratchpad's `defs_v13.svg` into the `van-right` symbol, with three changes:
  - **groups:** split it into `.van-body` (everything except the shadow and wheels), then the wheels, each one `<g transform="translate(cx cy)"><g class="van-wheel"><use href="#van-wheel-art"/></g></g>`;
  - **ids:** give every id a `van-` prefix so nothing clashes with the page;
  - **logo:** point the logo at `assets/logos/logo-horizontal-for-light.png`.
- [ ] **2. Lamp.** Add a `.van-lamp` glow over the headlight lens (1612, 495, 14×42): a soft cream ellipse.
- [ ] **3. Driver side (`van-left`).** Mirror it inside `<g transform="matrix(-1 0 0 1 1672 0)">`:
  - mirror the shadow, under-body, hills wrap and over-body, but leave out the sliding-door handle (the one at x = 975);
  - add the logo un-mirrored at x = 1104, the rear-quarter panel's mirrored position.
- [ ] **4. Check:** open a scratch page with both symbols at 600px wide next to `ref-left.png` and `target-van.png`.
  - Zoom to 2x: no line overlaps oddly, and the logo reads correctly.
  - On the site, the wheels spin forwards in both directions and the bounce moves the body only.

### Task 3: the tracing tool, then the front and rear

**Files:**
- Create (scratchpad only): `trace_view.py`.
- Modify: `assets/images/van.svg`.

- [ ] **1. Write `trace_view.py <ref> <symbol-id>`** (Pillow only):
  1. **Separate the van from the background:** flood-fill in from the border over every pixel lighter than the outline. What the flood can't reach is the van, so the soft grey ground shadow is left out.
  2. **Sort the pixels into colour classes:** ink, dark, chrome, light grey, white, dark glass, light glass, red and amber. Each class maps to the colour the side view already uses.
  3. **Remove the badges:**
     - the gold bowtie in the grille becomes grille colour;
     - small gold specks on the hubcaps become rim colour.
  4. **Trace each class:**
     - the class's region is "this class or any class painted after it", so no thin dark seams appear between neighbouring colours;
     - blur the region by 1px and run marching squares at the halfway level;
     - simplify the outline to within 0.7px and drop specks under 25px².
  5. **Scale and place the result:**
     - rack top to tyre bottom becomes 720 units;
     - the lowest tyre point goes on y = 828;
     - the van is centred on x = 836.
  6. **Write the output:** the ink silhouette first, then the classes in order, wrapped in `<g class="van-body">`, plus the shared ground shadow ellipse. `.van-lamp` ellipses go over the headlight lenses, found from the light-grey regions inside the headlight boxes.
- [ ] **2. Front (`van-down`):** trace `ref-front.png`. The front has no wrap.
- [ ] **3. Rear (`van-up`):** trace `ref-rear.png`, then add the wrap:
  - the hills band across the lower rear doors, clipped to the white door region;
  - the logo on the left door, clear of the seam and plate.
- [ ] **4. Check** each view against its reference at 2x with the mismatch map and by eye:
  - clean edges;
  - no badge;
  - no stray specks;
  - the same height as the side view.

  The file stays small: under 40KB per view.

### Task 4: the four corner views

**Files:** modify `assets/images/van.svg`.

- [ ] **1. Trace them:**
  - `ref-front-right.png` → `van-down-right`;
  - `ref-front-left.png` → `van-down-left`;
  - `ref-rear-right.png` → `van-up-right`;
  - `ref-rear-left.png` → `van-up-left`.
- [ ] **2. Add the wrap to the visible side.**
  1. Measure the side's corner points on the reference.
  2. Fit the passenger-side wrap coordinates (the side's x 40–1628, y 203–714) to that side with an affine `matrix()`.
  3. Clip it to the traced white and light-grey body regions on that side.
  4. Fit the logo the same way, un-mirrored on both sides.
- [ ] **3. Check** at 2x against each reference and side by side with the straight views: same height, same colours, clean.

### Task 5: finish and full check

**Files:**
- `CLAUDE.md`: a "What we have learned" line about the van, `data-van-park`, and `van.svg` in `assets/images/`.
- `README.md`: one line on how to turn the van off (remove `data-van-park`).

- [ ] **1.** Run the full test list from the spec (section 7), on all five pages, at 1440px and 400px.
- [ ] **2.** Fix anything found, then repeat the failing check.
- [ ] **3.** Report to the owner, with screenshots.
