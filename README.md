# Rolling Hills Painting Co. — website

A static website (plain HTML, CSS and a little JavaScript, no build step) ready for GitHub Pages.

## Pages

`index.html` is the whole site, one scrolling page. Its sections, in order:

| Section | id |
|---|---|
| Opening | `#opening` |
| Our Story | `#our-story` |
| Services | `#services` |
| Recent Work (gallery) | `#our-work` |
| Reviews | `#reviews` |
| Our Process | `#process` |
| Service Area | `#service-area` |
| Call to Action (quote form) | `#contact` (the form is `#quote`) |

`services.html`, `our-work.html`, `about.html` and `contact.html` only redirect to their section, so old links keep working. `404.html` is the not-found page.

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

## Before launch: fill in the placeholders

Every placeholder in `index.html` has `class="todo"`, which gives it the orange or dashed look. Search for `todo`, replace the text, and delete that class.

**Don't merge into `main` until these are filled in.** GitHub Pages would show them to visitors.

| Placeholder | Section | Needed from the owner |
|---|---|---|
| Company slogan | Opening | Final slogan (and the phrase from Marla) |
| Short intro, six timeline entries, two years | Our Story | Story text |
| Photo slots | Our Story | Caden with the van, Caden with family, and any optional ones |
| Eight photo captions | Recent Work | Town, date, what was painted, color, type of paint |
| Three reviews | Reviews | Real reviews, word for word, with first name and last initial |
| Google reviews button | Reviews | The link |
| More towns | Service Area | The rest of the town list, for the list and the map |

Not on the page until confirmed: business hours, deck painting, a photo of Lancaster County hills.

Also to confirm with the owner: the "Fully Licensed" wording, the "est 2026" on the logo badge, and the service card descriptions.

## The quote form

GitHub Pages can't receive form submissions, so the form works in one of two ways:

- **Now (no setup):** the button opens the visitor's email app with the request filled in, addressed to the email in `data-email`.
- **Better, once the owner approves a form service:** create a form at [formspree.io](https://formspree.io) that sends to that email, and paste its URL into the form tag:
  ```html
  <form class="form" id="quote-form" data-endpoint="https://formspree.io/f/yourid" …>
  ```
  The form then sends in the background and shows a thank-you message.

The form has a hidden honeypot field to cut down on spam bots.

## Adding photos

1. Put the original in `originals/photos/` and name it `<interior|exterior|commercial>-<subject>.jpg`.
2. Run `python tools/web_images.py` from the repo root. It writes `assets/images/<name>.jpg` (1600px) and `assets/images/<name>-sm.jpg` (800px) for any photo that doesn't have them yet. It needs Pillow (`python -m pip install Pillow`).
3. Copy an existing `<figure>` in the Recent Work section of `index.html`, then change the file names, alt text and caption.

## The scrolling van

A drawing of the company van drives down the page as visitors scroll and parks below the quote form, which carries `data-van-park`. To turn the van off, remove that attribute. The drawing is `assets/images/van.svg`; how it moves is described in `design/van-animation.md`.

## Photos left out on purpose

These photos are in `originals/photos/` but not on the site until someone clears them (see DESIGN.md):
- `exterior-stone-house-front-porch.jpg`: house number visible
- `commercial-entry-door-red-barnwood.jpg`: client's business sign visible
- `interior-garage-door-slate-gray.jpg`: photographer's reflection in the door glass
