# Rolling Hills Painting Co. — website

A static website (plain HTML, CSS and a little JavaScript, no build step) ready for GitHub Pages.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: hero, story, services, how it works, recent projects, reviews, service area |
| `services.html` | Interior, exterior, trim/doors/stairs, accent walls & color, commercial |
| `our-work.html` | Full photo gallery with Interior/Exterior filter and a photo viewer |
| `about.html` | Story, values, "local & independent" |
| `contact.html` | Free-quote form, phone and email, service area |
| `404.html` | Not-found page (GitHub Pages serves it automatically) |

Shared files: `assets/css/site.css`, `assets/js/site.js`, `assets/icons/` (favicons, share image, icon sprite), `assets/images/` (web photos), `assets/logos/` (web logos).
The masters are in `originals/` (the official brand PDF and logos, plus the original photos) and no page loads them.
Brand rules are in [DESIGN.md](DESIGN.md). [design/design-system.html](design/design-system.html) shows the colors, type and components on one page.
Folder layout and project rules are in [CLAUDE.md](CLAUDE.md).

## Preview locally

```sh
python -m http.server 8000
```
Then open http://localhost:8000. Open the site through a server like this, not by double-clicking the files, because the icons load from a shared sprite file that browsers block on `file://`.

## Publish on GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, and save.
4. After a minute or two the site is live at `https://<username>.github.io/<repo-name>/`.

All links are relative, so the site works at that address or on a custom domain (add it under **Settings → Pages → Custom domain**). The `.nojekyll` file tells GitHub to serve the files as-is.

> **Original photos aren't in git.** `originals/photos/` (about 185 MB) is listed in `.gitignore` because the site only needs the web copies. Back the originals up somewhere else, like a cloud drive.

## Before launch: replace placeholders

Find and replace these across all `.html` files:

| Placeholder | Where | Replace with |
|---|---|---|
| `(555) 010-0123` | every page | Real phone number |
| `tel:+15550100123` | every page | `tel:+1` followed by the 10 digits |
| `hello@example.com` | every page | Real email |
| `License #000000` | footer, every page | License / insurance line, or delete it |
| `Mon–Fri · 7am–5pm` and the lines after it | footer, every page | Real hours |
| `[Customer review goes here…]`, `[Customer name]` | `index.html` reviews | Real reviews only |
| `href="#"` on the Facebook / Instagram buttons | `about.html` | Real profile links |

Also worth a look: the trust chips under the home headline ("Free written estimates", "On time, every day", "Clean job sites"). Keep only promises the company makes.

## The quote form

GitHub Pages can't receive form submissions, so the form on `contact.html` works in one of two ways:

- **Now (no setup):** pressing **Request my free quote** opens the visitor's email app with the request filled in, addressed to the email in `data-email`.
- **Better:** create a free form at [formspree.io](https://formspree.io) (or a similar service), copy its endpoint URL, and paste it into the form tag:
  ```html
  <form class="form" id="quote-form" data-endpoint="https://formspree.io/f/yourid" …>
  ```
  The form then sends in the background and shows a thank-you message.

The form has a hidden honeypot field to cut down on spam bots.

## Adding photos

1. Put the original in `originals/photos/` and name it `<interior|exterior|commercial>-<subject>.jpg`.
2. Run `python tools/web_images.py` from the repo root. It writes `assets/images/<name>.jpg` (1600px) and `assets/images/<name>-sm.jpg` (800px) for any photo that doesn't have them yet. It needs Pillow (`python -m pip install Pillow`).
3. Copy an existing `<figure>` in `our-work.html`, then change the file names, alt text and caption.

A **before/after slider** is built and ready. In `our-work.html`, find the commented `BEFORE / AFTER` section, point it at a real before photo and after photo, and uncomment it.

## The scrolling van

A drawing of the company van drives through each page as visitors scroll and parks at the quote button. It runs on the five main pages: the button it parks at carries `data-van-park`. To turn the van off on a page, remove that attribute. To turn it off everywhere, remove it from all five pages. The drawing is `assets/images/van.svg`; how it moves is described in `design/van-animation.md`.

## Photos left out on purpose

These photos are in `originals/photos/` but not on the site until someone clears them (see DESIGN.md):
- `exterior-stone-house-front-porch.jpg`: house number visible
- `commercial-entry-door-red-barnwood.jpg`: client's business sign visible
- `interior-garage-door-slate-gray.jpg`: photographer's reflection in the door glass
