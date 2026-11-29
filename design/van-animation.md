# The scrolling van: design

Status: written 2026-11-29 for review. Nothing in this document is built yet.

## What it is

A small cartoon of the company's real van, a white 2016 Chevy Express with the Rolling Hills wrap, drives through each page while the visitor scrolls. It travels through the empty space between sections, never over text, photos or buttons. It ends its trip parked at the free-quote button.

It appears on the five main pages: Home, Services, Our Work, About and Contact. It does not appear on 404.

**Why:** it makes the site feel like this company and no other, and it leads the eye toward the quote button.

**It works when:**
- the van never covers content or blocks a click;
- it looks like the same van from every angle;
- it moves smoothly at desktop and phone width, in both scroll directions;
- visitors who have asked their device to reduce motion see a still van.

## 1. The drawings

### The eight views

| View | Shown when the van faces | Source |
|---|---|---|
| Passenger side | right | done (approved 2026-11-28) |
| Driver side | left | `ref-left.png`, built on a mirror of the approved side (see below) |
| Front | down the page (toward the visitor) | `ref-front.png` |
| Rear | up the page (away from the visitor) | `ref-rear.png` |
| Front-right corner | between right and down | `ref-front-right.png` |
| Front-left corner | between left and down | `ref-front-left.png` |
| Rear-right corner | between right and up | `ref-rear-right.png` |
| Rear-left corner | between left and up | `ref-rear-left.png` |

The reference images are the owner's seven generated drawings, saved in the scratchpad as `van-mockup/refs/`.

**The driver side.** The real van's body is the same shape on both sides. `ref-left.png` is almost an exact mirror of the passenger-side reference: its outline lands within a few pixels.

The driver side therefore starts as a mirror image of the approved passenger side. That keeps the outline, wheels, roof rack and size exactly the same in both directions. The parts that differ are then traced from `ref-left.png`:
- the driver's door, window and mirror;
- the one door handle;
- the panel seams, with no sliding door;
- the black rub strip on the rear panel.

The logo is drawn fresh, so it is not mirrored.

### Rules for every view

- **Style:** the same style as the approved side: thick dark outline, flat colours, teal glass with highlight stripes, and the soft green ground shadow.
- **Scale:** every view is drawn at the same scale, so the van's height is the same from every angle.
- **No Chevy bowtie:** the badges in the references are left off. The grille centre and hubcaps are plain.
- **Livery:** the wrap goes on every view where that part of the van shows:
  - **Sides:** the green hills, sun, cream path and logo. In the corner views they are drawn in perspective.
  - **Rear:** the hills band runs across the bottom of the rear doors. The logo sits on the left rear door, clear of the door seam and the plate.
  - **Front:** white, with no wrap. Only a sliver of the side wrap shows at the lower corners.
- **Clean:** checked the same way as the side view: measure the reference, then compare with a mismatch map. Then take screenshots and zoom in until no lines overlap oddly and the proportions are true.

### The file

All eight views go in one file, `assets/images/van.svg`, one `<symbol>` per view, with ids like `van-right`, `van-left`, `van-down`, `van-up`, `van-down-right` and so on.

`site.js` loads this file once and inserts it into the page. It has to be inside the page, not loaded as an `<img>`, because the logo inside the van is a separate PNG. A picture loaded as an `<img>` cannot load other files.

## 2. The route

The route is a line through the page that the van drives along. `site.js` builds it from the page's own layout when the page loads, and again whenever the layout changes size, for example after a resize or once fonts have loaded. Nothing is drawn by hand for each page.

Changed 2026-11-29 after the owner tried the first version (with a sketch): the road zig-zags down the whole page, straight on every line, curving only at the page edges, and it can run behind photos.

**The pieces:**
- **Crossings.** The road runs dead straight across the page in two kinds of places:
  - **Clear bands:** strips of page height with no content anywhere across them, such as the gaps between sections or between rows. Content means text, photos, buttons, and anything drawn with a background, border or shadow, such as the review cards. The van rides in the middle of the band.
  - **Rows of photos:** where only photos are in the way, such as the gallery rows and the service tiles' pictures. The van's wheels run near the photos' bottom edge, and it weaves through the row: over one photo, under the next, and so on. Each row starts the opposite way to the one before, like a checkerboard. `site.js` lifts the photos the van goes under one layer above it with the `covers-van` class; the photo frames it may weave through are listed in `site.js` as `VAN_PHOTOS`.

  Crossings closer together than 30% of the window height are skipped (the earlier one is kept), so the road doesn't zig-zag too tightly.
- **Hill stretches.** Where a band has hills, the van drives along the crest of the top hill instead:
  - the hills at the bottom of the green header on Services, Our Work, About and Contact;
  - the hills in the quote band.

  The crest is read from the hill drawing itself, so the van always sits on it at any width.
- **Drives down.** Straight down the middle of the side margin, joining one crossing to the next. The crossings alternate direction, so the drives down alternate sides.
- **Turns.** Each turn between a crossing and a drive down is a big, even curve (up to 140px), so the road curves around the page edges. A curve is made tighter only if the van would touch content.
- **Start.** The first crossing is the first clear band below the top of the page.
- **End (the parking spot).** This is the button marked `data-van-park` in the HTML:
  - On Home, Services, Our Work and About, that is the amber "Get a free quote" button in the quote band. The hill crest under the buttons rises higher than the buttons' bottom edge, so a van parked there would cover them. Instead, the van parks on the crest just to the right of the buttons, facing them. It arrives from the right, driving left.
  - On Contact, it is the form's "Request my free quote" button. The van parks in the clear band just below the form.

  The road is laid out backwards from the parking spot, so the last stretch always arrives the right way.
- **Phones.** There is no room beside the content (the margins are about 16px). On phones the drives down run just outside the screen: the van drives off one side and comes back on the same side at the next crossing.

The `data-van-park` attribute is also the switch: a page with no button marked that way gets no van. That is how 404 is left out.

## 3. Motion

Changed 2026-11-29 at the owner's request: the van drives at its own speed and the page waits for it ("scroll-jacking").

**Following the reader.** Picture a line across the window, 60% of the way down. Each crossing belongs to the stretch of scrolling where its band passes through the middle of the screen. The drives down belong to the scrolling in between. So every scroll position points to one spot on the road, and the van drives there.

**Driving.** The van has a top speed (1600px/s) and speeds up and brakes smoothly. It slows to 380px/s through every curve, and the body dips forward slightly when it brakes.

**Holding the page.** The page may only run a short way ahead of the van, or behind it: 40% of the window height along the road, so the van never slips up under the sticky header. Scrolling faster than that doesn't move the page further: it waits until the van catches up.
- **Wheel, trackpad, and the arrow, space and Page Up/Down keys:** handled by `site.js`, which scrolls the page itself and stops it at the limit.
- **Touch:** the page scrolls as normal, and is pulled back to the limit if a swipe goes past it.
- **Not held:**
  - dragging the scrollbar;
  - the Home and End keys;
  - links to a spot on the page;
  - moving between links with Tab.

  These jump straight there, and the van simply appears in the right spot, so the scrollbar, deep links and keyboard navigation keep working.
- **Also not held:**
  - while the phone menu or the photo viewer is open;
  - inside anything that scrolls on its own;
  - with reduced motion.

**Curves.** Through a curve, the view follows the van's heading: side, then the corner view, then front (or rear).

**Weaving through photos.** On a crossing along a row of photos, the van passes in front of one photo (covering it for a moment), behind the next, and so on.

**Hills.** On hill stretches the van tilts to follow the slope. The body bounces a little on its springs over each crest, while the wheels stay on the hill.

**Wheels.** In the two straight side views the wheels spin at a speed that matches the distance travelled. In the other views the wheels are seen from an angle, so they don't spin. The van is in those views only for short moments.

**Stopping.** When the van comes to a stop, it settles on its springs: one or two small, fading bounces. Then it sits still.

**Scrolling up: backing up or turning around.**
- **Short moves the other way:** the van reverses along the road, with the wheels turning backwards. This keeps small scroll nudges from making it spin around.
- **Longer moves:** once the van has backed up more than a third of the window's height, it turns around and drives back facing forward:
  - It shows the rear view going up the page, the rear corner views on the turns, and the driver or passenger side going across.
  - The same rule applies the other way: once it is facing back up the page, a long scroll down turns it around again.
- **How the turn looks:** the van swings around on the spot in about half a second, stepping through the views in between. For example, facing right to facing left goes passenger side, front-right, front, front-left, driver side. Facing down to facing up goes front, front-right, passenger side, rear-right, rear.

**Parking.** When the van reaches the parking spot:
- it gives a small forward nod as it stops;
- it blinks its headlights once.

The blink plays once per arrival. If the visitor scrolls back up and down again, it plays again.

## 4. Staying out of the way

- **Size:** 120px long on desktop, 90px on phones (720px wide and under).
- **Clicks:** the van ignores the mouse and touch (`pointer-events: none`). Every click goes to whatever is under it.
- **Screen readers:** the van is hidden from them (`aria-hidden="true"`). It adds nothing to read.
- **Layering:** the sticky header passes over the van, and the photo viewer opens above it.
- **No sideways scrolling:** the van's layer clips anything outside the page, so a van driving off the edge never makes the page scroll sideways.
- **Hiding:** the van fades out while any of these is true:
  - the phone menu is open;
  - the photo viewer is open;
  - on a phone, someone is typing in a form field (the on-screen keyboard leaves little room).
- **Reduced motion:** if the device asks to reduce motion, the van appears already parked at the quote button, in the side view. It doesn't move, bounce or blink.
- **If loading fails:** if `van.svg` can't load, there is no van and no error message. The page works exactly as it does today.

## 5. Files

| File | Change |
|---|---|
| `assets/images/van.svg` | **New.** The eight views. |
| `assets/js/site.js` | A new van section: load the drawing, build the route, run the motion. |
| `assets/css/site.css` | A short van section: the layer, size, layering, fade, phone size, and `.covers-van`, which lifts a photo one layer above the van. |
| `index.html`, `services.html`, `our-work.html`, `about.html`, `contact.html` | Add `data-van-park` to one button each. |
| `CLAUDE.md` | Note the van, `data-van-park`, and that `assets/images/` now holds `van.svg` as well as photos. |

No new library, CDN script or tool.

## 6. Order of work

1. **Motion first.** Build the route and motion in `site.js`, using plain labelled boxes in place of the views, so the movement can be checked on its own.
2. **Draw the views.** Draw the seven new views one at a time. Each one is checked clean before the next one starts.
3. **Swap them in.** Put the real views in place of the boxes.

## 7. Testing

The van is checked in Chrome through the local server, on all five pages, at desktop (1440px) and phone (about 400px) width. On each page:
- **Scrolling down:** slowly, quickly, and by jumping straight to the bottom.
- **Scrolling up:** short nudges (it backs up) and long scrolls (it turns around).
- **Placement:** the van never covers text, photos or buttons.
- **Hills:** the van sits on the hill crest at both widths.
- **Parking:** it parks at the right button, nods and blinks once.
- **Hiding:**
  - the phone menu hides it;
  - the photo viewer on Our Work hides it;
  - typing in the Contact form on a phone hides it.
- **Reduced motion:** with the device set to reduce motion, the van is parked and still.
- **Resizing:** changing the window width mid-page rebuilds the route without the van jumping somewhere strange.
- **Sideways scroll:** the page never scrolls sideways.
- **404:** there is no van.

## Not part of this

- No visible road.
- No sound.
- No van on 404.
- No clicking on the van.
