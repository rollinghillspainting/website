/* Rolling Hills Painting Co. — site behavior (no dependencies) */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menu-btn'), mobileNav = $('#mobile-nav');
  if (menuBtn && mobileNav) {
    const setOpen = open => {
      menuBtn.setAttribute('aria-expanded', String(open));
      mobileNav.classList.toggle('open', open);
      $('use', menuBtn).setAttribute('href', `${menuBtn.dataset.sprite}#${open ? 'i-close' : 'i-menu'}`);
      $('span', menuBtn).textContent = open ? 'Close' : 'Menu';
    };
    menuBtn.addEventListener('click', () => setOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
    mobileNav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && mobileNav.classList.contains('open')) { setOpen(false); menuBtn.focus(); } });
    matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
  }

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Before / after sliders ---------- */
  $$('.ba').forEach(ba => {
    const r = $('input[type=range]', ba);
    if (r) r.addEventListener('input', () => ba.style.setProperty('--pos', r.value + '%'));
  });

  /* ---------- Gallery filter ---------- */
  $$('[data-filter-for]').forEach(group => {
    const gallery = document.getElementById(group.dataset.filterFor);
    group.addEventListener('click', e => {
      const b = e.target.closest('button[data-f]'); if (!b) return;
      $$('button[data-f]', group).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.dataset.f;
      $$('figure', gallery).forEach(fig => { fig.hidden = !(f === 'all' || fig.dataset.k === f); });
    });
  });

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    const img = $('img', lb), cap = $('.lb-cap', lb);
    let items = [], idx = 0;
    const show = i => {
      idx = (i + items.length) % items.length;
      const fig = items[idx], thumb = $('img', fig);
      img.src = fig.dataset.full; img.alt = thumb.alt;
      cap.textContent = $('figcaption', fig)?.textContent || '';
    };
    $$('.gallery[data-lightbox]').forEach(g => g.addEventListener('click', e => {
      const btn = e.target.closest('button'); if (!btn) return;
      items = $$('figure', g).filter(f => !f.hidden);
      show(items.indexOf(btn.closest('figure')));
      lb.showModal();
    }));
    $('[data-lb=prev]', lb).addEventListener('click', () => show(idx - 1));
    $('[data-lb=next]', lb).addEventListener('click', () => show(idx + 1));
    $('[data-lb=close]', lb).addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---------- Quote form ----------
     GitHub Pages can't receive form posts. Two ways this form delivers:
     1. data-endpoint="https://formspree.io/f/XXXX" (or any service that accepts
        a POST with FormData and answers JSON) → sent in the background.
     2. No endpoint → opens the visitor's email app with the request filled in,
        addressed to data-email. */
  const form = $('#quote-form');
  if (form) {
    const status = $('#q-status');
    const setErr = (id, msg) => {
      const input = document.getElementById(id), field = input.closest('.field');
      document.getElementById(id + '-err').textContent = msg;
      if (msg) { field.setAttribute('data-invalid', ''); input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id + '-err'); }
      else { field.removeAttribute('data-invalid'); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
      return !msg;
    };
    const val = id => document.getElementById(id).value.trim();
    const say = (msg, isError) => { status.textContent = msg; status.classList.toggle('is-error', !!isError); };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (val('q-company')) return; // honeypot: bots fill hidden fields
      const name = val('q-name'), phoneDigits = val('q-phone').replace(/\D/g, ''), email = val('q-email');
      const ok = [
        setErr('q-name', name ? '' : 'Add your name so we know who to ask for.'),
        setErr('q-phone', phoneDigits.length >= 10 ? '' : 'Enter a 10-digit phone number so we can call you back.'),
        setErr('q-email', !email || /^\S+@\S+\.\S+$/.test(email) ? '' : 'That email looks incomplete. Check for the @ and the domain.'),
      ].every(Boolean);
      if (!ok) { say(''); $('[aria-invalid=true]', form).focus(); return; }

      const data = new FormData(form);
      const scope = data.getAll('scope').join(', ') || 'Not specified';
      const endpoint = (form.dataset.endpoint || '').trim();
      const btn = $('button[type=submit]', form);

      if (endpoint) {
        btn.disabled = true; say('Sending…');
        try {
          const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error(res.status);
          form.reset(); say('Thanks! Your request is in. We usually call back within one business day.');
        } catch {
          say('That didn’t go through. Please try again, or call us instead.', true);
        } finally { btn.disabled = false; }
        return;
      }

      const body = [
        `Name: ${name}`, `Phone: ${val('q-phone')}`, email && `Email: ${email}`,
        `Work: ${scope}`, `Timing: ${val('q-when')}`, val('q-msg') && `\n${val('q-msg')}`,
      ].filter(Boolean).join('\n');
      const href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Quote request from ' + name)}&body=${encodeURIComponent(body)}`;
      say('Opening your email app with your request filled in. Just press send.');
      window.location.href = href;
    });
  }

  /* ---------- Scrolling van ----------
     A drawing of the company van drives through the gaps between sections as the
     visitor scrolls, and parks at the button marked data-van-park.
     The full design is in design/van-animation.md. */
  const vanPark = $('[data-van-park]');
  if (vanPark) {
    fetch('assets/images/van.svg')
      .then(r => (r.ok ? r.text() : Promise.reject(r.status)))
      .then(svg => { document.body.insertAdjacentHTML('afterbegin', svg); startVan(vanPark); })
      .catch(() => {}); // no drawing means no van; the rest of the page is unaffected
  }

  function startVan(park) {
    // The drawing: every view shares this box and puts the ground at y = 738 of 750.
    const ART_W = 1672, ART_H = 750, GROUND = 738;
    const FRONT_W = 0.46;        // the front view is about this fraction of the side view's length
    const WHEEL_R = 120 / ART_W; // wheel radius as a fraction of the van's length
    const READ = 0.6;            // the van stays near this line on screen (0 = top, 1 = bottom)
    const MAX_V = 1600, ACCEL = 2600, BRAKE = 3000, CURVE_V = 380; // px/s and px/s²
    const LEAD = 0.4;            // the page may run this many window-heights ahead of the van before it waits
                                 // (any more and the van could slip up under the sticky header)
    const TURN_TIME = 0.45;      // seconds to swing around
    const TURNS = { // the views a turn steps through, from one facing to the opposite one
      'right>left': ['right', 'down-right', 'down', 'down-left', 'left'],
      'down>up': ['down', 'down-right', 'right', 'up-right', 'up'],
    };
    // What counts as content the van must drive around (decoration like the hills doesn't).
    const CONTENT = 'img, video, iframe, svg, p, h1, h2, h3, h4, li, blockquote, figcaption, dt, dd, label, input, select, textarea, button, .btn, table, .stars';
    // Photo frames: the road may run along a row of these, weaving over one and under the next.
    const VAN_PHOTOS = '.gallery figure, .story-photo, .svc-photo, .service .ph';

    const layer = document.createElement('div');
    layer.className = 'van-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="van"><svg class="van-art" viewBox="0 0 1672 750" focusable="false">' +
      '<use href="#van-right" width="1672" height="750"/></svg></div>';
    document.body.append(layer);
    const vanEl = $('.van', layer), art = $('.van-art', layer), use = $('use', art);
    const menu = $('#mobile-nav'), viewer = $('#lightbox');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let route = null, W = 120, H = 54;
    // s = how far along the route the van is, v = its speed along the route,
    // facing = +1 along the route or -1 turned around.
    let s = 0, v = 0, facing = 1, view = 'right', turn = null, backedUp = 0;
    let dip = 0, dipV = 0, bounce = 0, bounceV = 0, spin = 0, tilt = 0, prevFwd = 0;
    let moving = false, parked = false, lampT = -1, lastTime = 0;
    // Scroll holding: where the visitor asked the page to go, and what moved it last.
    let wantY = null, ourY = scrollY, lastInput = -1e9, touching = false, touchEnd = -1e9;

    function pageBox(el) {
      const r = el.getBoundingClientRect();
      return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left + scrollX, right: r.right + scrollX };
    }

    // Points along the top edge of a hill drawing, between x0 and x1, in page coordinates.
    function crest(path, x0, x1) {
      const m = path.getScreenCTM(), len = path.getTotalLength(), edge = [];
      for (let i = 0; i <= 300; i++) {
        const p = path.getPointAtLength(len * i / 300);
        if (edge.length && p.x <= edge[edge.length - 1].x) break; // the top edge ends where the outline turns back
        edge.push(p);
      }
      const top = edge.map(p => { const q = new DOMPoint(p.x, p.y).matrixTransform(m); return { x: q.x + scrollX, y: q.y + scrollY }; });
      const yAt = x => {
        if (x <= top[0].x) return top[0].y;
        for (let i = 1; i < top.length; i++) {
          if (x <= top[i].x) { const a = top[i - 1], b = top[i]; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); }
        }
        return top[top.length - 1].y;
      };
      const n = Math.max(2, Math.ceil(Math.abs(x1 - x0) / 24));
      return Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return { x, y: yAt(x) }; });
    }

    /* The route: a road that zig-zags down the page. It runs straight across in the clear bands
       between content and behind rows of photos, drops straight down the side margins, and
       turns from one to the other in big curves at the page edges.
       Returns the points (page px; s = distance along the route), the curves, and the keys
       that say which scroll position belongs to which point. */
    function buildRoute() {
      const vw = document.documentElement.clientWidth, vh = innerHeight;
      W = art.getBoundingClientRect().width;
      H = W * ART_H / ART_W;
      const front = FRONT_W * W;
      // Cards and panels count too: anything inside a section with a background, border or shadow.
      const drawn = el => {
        const c = getComputedStyle(el);
        return !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) || c.backgroundImage !== 'none' ||
          parseFloat(c.borderTopWidth) > 0 || parseFloat(c.borderBottomWidth) > 0 || c.boxShadow !== 'none';
      };
      // Content the van must keep clear of. Photo frames (and what's inside them) are marked as
      // photos: the van may drive over or under those, so they don't block the road.
      const boxes = $$('main section *')
        .filter(el => !el.closest('.hills, .cta-hills, .sun, dialog, .van-layer') && (el.matches(CONTENT) || drawn(el)))
        .map(el => Object.assign(pageBox(el), { cover: !!el.closest(VAN_PHOTOS) }))
        .filter(b => b.right - b.left > 1 && b.bottom - b.top > 1);
      const solid = boxes.filter(b => !b.cover);
      // Would the van, at point p heading along d, touch content that isn't a photo?
      const hits = (p, d) => {
        const a = Math.abs(Math.atan2(d.y, d.x) * 180 / Math.PI), fromSide = Math.min(a, 180 - a);
        const half = (fromSide < 25 ? W : fromSide > 65 ? front : 0.75 * W) / 2;
        return solid.some(b => b.left < p.x + half + 4 && b.right > p.x - half - 4 && b.top < p.y + 4 && b.bottom > p.y - H - 4);
      };
      // Page height covered by a list of boxes, as merged [top, bottom] spans; and the gaps between them.
      const merge = list => {
        const out = [];
        list.map(b => [b.top, b.bottom]).sort((a, b) => a[0] - b[0])
          .forEach(([t, b]) => { const m = out[out.length - 1]; if (m && t <= m[1]) m[1] = Math.max(m[1], b); else out.push([t, b]); });
        return out;
      };
      const gapsOf = spans => spans.slice(1).map((sp, i) => ({ a: spans[i][1], b: sp[0] }));

      // Where a straight crossing can run: (1) clear bands with no content across the whole page,
      // and (2) rows of photos with nothing else beside them, where the van weaves over and under them.
      const lines = [];
      const lineY = band => Math.min(band.b - 6, Math.max(band.a + H + 6, (band.a + band.b) / 2 + H / 2));
      const all = merge(boxes);
      gapsOf(all).forEach(band => { if (band.b - band.a >= H + 12) lines.push({ y: lineY(band), band }); });
      gapsOf(merge(solid)).forEach(open => {
        merge(boxes.filter(b => b.cover && b.top >= open.a - 1 && b.bottom <= open.b + 1)).forEach(([t, b]) => {
          if (b - t >= H + 24) lines.push({ y: b - 14, band: { a: t, b }, photos: true }); // wheels near the photos' bottom edge
        });
      });
      lines.sort((p, q) => p.y - q.y);

      // The side margins, where the road turns. Phones have no room, so it turns just off-screen.
      const wrapEl = $('main .wrap'), cs = getComputedStyle(wrapEl), wrap = pageBox(wrapEl);
      const edgeL = wrap.left + parseFloat(cs.paddingLeft), edgeR = wrap.right - parseFloat(cs.paddingRight);
      const roomy = edgeL >= front + 16;
      const xL = roomy ? edgeL / 2 : -W, xR = roomy ? (vw + edgeR) / 2 : vw + W;

      // Choose the crossings, top to bottom, ending at the parking spot.
      const parkSec = park.closest('main > section');
      const minGap = vh * 0.3; // crossings closer than this would make the road zig-zag too tightly
      const legs = [];
      const add = leg => { // keep the earlier of two crossings that are too close, unless the later one must stay
        const tooClose = () => legs.length && leg.y - legs[legs.length - 1].y < minGap;
        if (!leg.keep) { if (!tooClose()) legs.push(leg); return; }
        while (tooClose() && !legs[legs.length - 1].keep) legs.pop();
        legs.push(leg);
      };
      const straight = y => (a, b) => [{ x: a, y }, { x: b, y }];
      const parkBox = pageBox(park), inCta = parkSec.classList.contains('cta-band');
      const stopAt = inCta ? pageBox(parkSec).top + 1 : parkBox.bottom; // crossings must start above here
      lines.forEach(({ y, band, photos }) => {
        const hero = !photos && $$('.page-hero').find(h => { const hb = pageBox(h); return hb.bottom > band.a && hb.bottom <= band.b + 1; });
        if (hero && $('.hills path', hero)) {
          const hills = $('.hills path', hero);
          add({ y: crest(hills, vw / 2, vw / 2)[0].y, make: (a, b) => crest(hills, a, b), keep: true });
        } else if (band.a < stopAt && y < stopAt) {
          add({ y, make: straight(y), photos });
        }
      });
      // The last crossing: along the quote band's hills to beside the buttons, or under the form's button.
      let parkX;
      if (inCta) {
        const buttons = $$('.btn', park.closest('.actions') || park.parentNode).map(pageBox);
        parkX = Math.min(Math.max(...buttons.map(b => b.right)) + 14 + W / 2, vw - W / 2 - 8);
        const hills = $('.cta-hills path', parkSec);
        add({ y: crest(hills, vw - 1, vw - 1)[0].y, make: (a, b) => crest(hills, a, b), keep: true });
      } else {
        const band = gapsOf(all).find(b => b.a >= parkBox.bottom - 1) || { a: parkBox.bottom, b: parkBox.bottom + H + 40 };
        parkX = (parkBox.left + parkBox.right) / 2;
        add({ y: lineY(band), make: straight(lineY(band)), keep: true });
      }

      // Lay the road: straight crossings that alternate direction (the last always drives right
      // to left), joined by straight drives down the margins.
      const raw = [], corners = [];
      legs.forEach((leg, k) => {
        const leftward = (legs.length - 1 - k) % 2 === 0;
        let a = leftward ? xR : xL, b = leftward ? xL : xR;
        if (k === 0) a = leftward ? Math.min(a, vw - W / 2 - 8) : Math.max(a, W / 2 + 8); // start on screen
        if (k === legs.length - 1) b = parkX;
        const line = leg.make(a, b);
        if (k > 0) corners.push(raw.length);       // down, then across
        line.forEach(p => raw.push({ x: p.x, y: p.y, kind: 'across' }));
        if (k < legs.length - 1) corners.push(raw.length - 1); // across, then down
      });
      // The first point after each drive down marks that stretch as 'down'.
      corners.forEach((c, i) => { if (i % 2 === 1) raw[c].kind = 'down'; });

      // Weaving: along each crossing through a row of photos, every other photo is lifted above
      // the van (the covers-van class in site.css), so it drives over one and under the next.
      // Each row starts the opposite way to the one before, like a woven checkerboard.
      $$('.covers-van').forEach(el => el.classList.remove('covers-van'));
      legs.filter(leg => leg.photos).forEach((leg, row) => {
        $$(VAN_PHOTOS).map(el => ({ el, box: pageBox(el) }))
          .filter(({ box }) => box.top < leg.y && box.bottom > leg.y - H)
          .sort((p, q) => p.box.left - q.box.left)
          .forEach(({ el }, i) => { if ((i + row) % 2) el.classList.add('covers-van'); });
      });

      // Round each corner into a curve that starts r before the corner and ends r after it.
      const r = roomy ? Math.min(140, (edgeL + front) * 0.9) : 70; // big, even turns at the page edges
      const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
      const along = (from, to, d) => { const L = dist(from, to) || 1; return { x: from.x + (to.x - from.x) * d / L, y: from.y + (to.y - from.y) * d / L }; };
      const run = [0]; // distance along the unrounded line, to keep each curve within half of its stretch
      for (let i = 1; i < raw.length; i++) run.push(run[i - 1] + dist(raw[i - 1], raw[i]));
      const pts = [], cornerMid = [], curveIdx = [];
      for (let i = 0; i < raw.length; i++) {
        const p = raw[i], c = corners.indexOf(i);
        if (c < 0) { pts.push(p); continue; }
        const before = run[i] - run[c > 0 ? corners[c - 1] : 0], after = run[c < corners.length - 1 ? corners[c + 1] : raw.length - 1] - run[i];
        // A: r back along what's already laid down; B: r forward along the points still to come.
        const backAt = rr => {
          let need = rr, cur = p;
          for (let k = pts.length - 1; k >= 0; k--) {
            const d = dist(pts[k], cur);
            if (d >= need) return { A: along(cur, pts[k], need), keep: k + 1 };
            need -= d; cur = pts[k];
          }
          return { A: cur, keep: 0 };
        };
        const fwdAt = rr => {
          let need = rr, cur = p, j = i + 1;
          for (; j < raw.length; j++) {
            const d = dist(cur, raw[j]);
            if (d >= need) return { B: along(cur, raw[j], need), j };
            need -= d; cur = raw[j];
          }
          return { B: cur, j };
        };
        const curve = (A, B) => Array.from({ length: 13 }, (_, n) => { // a quadratic curve with the corner as its control point
          const t = n / 12, u = 1 - t;
          return { x: u * u * A.x + 2 * u * t * p.x + t * t * B.x, y: u * u * A.y + 2 * u * t * p.y + t * t * B.y };
        });
        // the widest curve that keeps the van clear of content
        let rr = Math.min(r, before / 2, after / 2), back, fwd, arc;
        for (;;) {
          back = backAt(rr); fwd = fwdAt(rr); arc = curve(back.A, fwd.B);
          const clearOfContent = arc.every((q, n) => !hits(q, { x: arc[Math.min(12, n + 1)].x - arc[Math.max(0, n - 1)].x, y: arc[Math.min(12, n + 1)].y - arc[Math.max(0, n - 1)].y }));
          if (clearOfContent || rr <= 16) break;
          rr *= 0.75;
        }
        pts.length = back.keep;
        const kindA = pts.length ? pts[pts.length - 1].kind : 'across';
        const start = pts.length;
        arc.forEach((q, n) => {
          pts.push({ x: q.x, y: q.y, kind: n ? 'curve' : kindA });
          if (n === 6) cornerMid.push(pts.length - 1);
        });
        curveIdx.push([start, pts.length - 1]);
        i = fwd.j - 1; // carry on from the first point after the curve
      }
      let total = 0;
      pts.forEach((p, i) => { if (i) total += dist(pts[i - 1], p); p.s = total; });
      const curves = curveIdx.map(([a, b]) => ({ a: pts[a].s, b: pts[b].s }));
      // Each crossing belongs to the stretch of scrolling where its gap passes through the middle of the screen.
      const keys = [];
      legs.forEach((leg, k) => {
        const next = legs[k + 1], prev = legs[k - 1];
        const h = Math.min(vh * 0.22, next ? (next.y - leg.y) / 3 : vh * 0.22, prev ? (leg.y - prev.y) / 3 : vh);
        keys.push({ read: leg.y - h, s: k ? pts[cornerMid[2 * k - 1]].s : 0 });
        keys.push({ read: leg.y + h, s: next ? pts[cornerMid[2 * k]].s : total });
      });
      return { pts, curves, keys, L: total };
    }

    // Where the scroll position asks the van to be (route distance).
    function targetS() {
      const read = scrollY + innerHeight * READ, k = route.keys;
      if (read <= k[0].read) return k[0].s;
      for (let i = 1; i < k.length; i++) {
        if (read <= k[i].read) return k[i - 1].s + (k[i].s - k[i - 1].s) * (read - k[i - 1].read) / (k[i].read - k[i - 1].read);
      }
      return route.L;
    }
    // The other way round: the scroll position that belongs to route distance d.
    function scrollFor(d) {
      const k = route.keys;
      if (d <= k[0].s) return -Infinity;
      if (d >= route.L) return Infinity;
      for (let i = 1; i < k.length; i++) {
        if (d <= k[i].s) return k[i - 1].read + (k[i].read - k[i - 1].read) * (d - k[i - 1].s) / ((k[i].s - k[i - 1].s) || 1) - innerHeight * READ;
      }
      return Infinity;
    }

    function pointAt(d) {
      const p = route.pts;
      let lo = 1, hi = p.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (p[mid].s < d) lo = mid + 1; else hi = mid; }
      let i = lo;
      while (i < p.length - 1 && p[i].s - p[i - 1].s < 0.01) i++; // skip repeated points
      const a = p[i - 1], b = p[i], len = b.s - a.s;
      const k = len > 0 ? Math.min(1, Math.max(0, (d - a.s) / len)) : 0;
      const dir = len > 0 ? { x: (b.x - a.x) / len, y: (b.y - a.y) / len } : { x: -1, y: 0 };
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dir, kind: b.kind };
    }

    // Which drawing to show. Across a gap it's always a side, even on steep hills; anywhere
    // else the view follows the van's heading: side, then the corner view, then front or rear.
    function viewAt(p, f) {
      const x = p.dir.x * f, y = p.dir.y * f;
      const side = x > 0 ? 'right' : 'left', end = y > 0 ? 'down' : 'up';
      if (p.kind === 'across') return side;
      const angle = Math.abs(Math.atan2(y, x) * 180 / Math.PI); // 0 = right, 90 = down/up, 180 = left
      const fromSide = Math.min(angle, 180 - angle);
      return fromSide < 25 ? side : fromSide > 65 ? end : end + '-' + side;
    }

    function rebuild() {
      const frac = route && route.L ? s / route.L : null;
      layer.style.height = '0'; // let the page shrink back before measuring it
      route = buildRoute();
      layer.style.height = document.documentElement.scrollHeight + 'px';
      vanEl.style.transformOrigin = `${W / 2}px ${H * GROUND / ART_H}px`;
      if (reduceMotion) s = route.L;                 // parked and still
      else if (frac === null) s = targetS();         // first build: start where the reader is
      else s = frac * route.L;                       // resized: same share of the trip
      draw(pointAt(s));
    }

    function draw(p) {
      const next = turn ? turn.steps[Math.min(turn.steps.length - 1, Math.floor(turn.t / TURN_TIME * turn.steps.length))] : viewAt(p, facing);
      if (next !== view) { view = next; use.setAttribute('href', '#van-' + view); }
      const side = view === 'right' || view === 'left';
      // On a side view the van leans with the hill; atan(y/x) gives the same lean whichever way it faces.
      const want = side && p.kind === 'across' && p.dir.x ? Math.atan(p.dir.y / p.dir.x) * 180 / Math.PI : 0;
      // Ease the tilt so curves don't snap (a still, reduced-motion van takes the full tilt at once).
      tilt += (Math.max(-25, Math.min(25, want)) - tilt) * (reduceMotion ? 1 : 0.3);
      vanEl.style.transform = `translate(${p.x - W / 2}px, ${p.y - H * GROUND / ART_H}px) rotate(${tilt}deg)`;
      const perPx = ART_W / W; // drawing units per screen pixel
      art.style.setProperty('--bounce', `${bounce * perPx}px`);
      art.style.setProperty('--dip', `${side ? dip : 0}deg`);
      art.style.setProperty('--spin', `${spin}rad`);
      art.style.setProperty('--lamp', lampT >= 0 ? Math.sin(Math.PI * Math.min(1, lampT / 0.45)).toFixed(3) : '0');
    }

    /* Holding the page: scrolling by wheel, trackpad or the arrow, space and page keys goes
       through here, and the page may only run a short way ahead of (or behind) the van.
       Jumps the visitor didn't scroll to (scrollbar, Home/End, links to a spot on the page)
       aren't held: the van just appears there. */
    const busy = () => (menu && menu.classList.contains('open')) || (viewer && viewer.open);
    const maxY = () => document.documentElement.scrollHeight - innerHeight;
    const scrollsItself = el => { // a box inside the page that scrolls on its own keeps its own wheel
      for (; el instanceof Element && el !== document.body; el = el.parentElement) {
        const o = getComputedStyle(el).overflowY;
        if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight) return true;
      }
      return false;
    };
    function ask(dy) {
      wantY = Math.max(0, Math.min(maxY(), (wantY === null ? scrollY : wantY) + dy));
      lastInput = performance.now();
    }
    if (!reduceMotion) {
      addEventListener('wheel', e => {
        if (e.ctrlKey || busy() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollsItself(e.target)) return;
        e.preventDefault();
        ask(e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1));
      }, { passive: false });
      addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey || busy() || (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable], button, dialog'))) return;
        const page = innerHeight * 0.875;
        const dy = { ArrowDown: 40, ArrowUp: -40, PageDown: page, PageUp: -page, ' ': e.shiftKey ? -page : page }[e.key];
        if (dy === undefined) return;
        e.preventDefault();
        ask(dy);
      });
      addEventListener('touchstart', () => { touching = true; lastInput = performance.now(); }, { passive: true });
      addEventListener('touchend', () => { touching = false; touchEnd = performance.now(); }, { passive: true });
    }
    const jump = y => { ourY = y; scrollTo({ top: y, behavior: 'instant' }); };

    function frame(now) {
      const dt = Math.min(0.05, (now - (lastTime || now)) / 1000);
      lastTime = now;
      const vh = innerHeight, vw = document.documentElement.clientWidth;
      layer.classList.toggle('is-hidden', !!busy() ||
        (vw <= 720 && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)));

      // The page may be at most this far ahead of the van, or behind it.
      const lead = vh * LEAD, lo =Math.max(0, scrollFor(s - lead)), hi = Math.min(maxY(), scrollFor(s + lead));
      const fingers = touching || now - touchEnd < 900; // a swipe and its glide afterwards
      if (wantY !== null) {
        const goal = Math.max(lo, Math.min(hi, wantY));
        const y = Math.abs(goal - scrollY) < 0.5 ? goal : scrollY + (goal - scrollY) * (1 - Math.exp(-dt / 0.09));
        jump(y);
        wantY = Math.max(lo - vh, Math.min(hi + vh, wantY)); // a hard flick doesn't keep scrolling long after
        if (now - lastInput > 1200 && Math.abs(goal - scrollY) < 1) wantY = null;
      } else if (fingers && (scrollY > hi + 1 || scrollY < lo - 1)) {
        jump(Math.max(lo, Math.min(hi, scrollY)));
      } else if (Math.abs(scrollY - ourY) > 1 && now - lastInput > 300 && !fingers) {
        s = targetS(); v = 0; // moved by the scrollbar, a link or Home/End: the van is simply there
      }
      ourY = scrollY;

      const target = targetS(), diff = target - s;
      let p = pointAt(s);

      // Backing up a long way: the van swings around and drives back facing forward.
      if (turn) {
        turn.t += dt;
        if (turn.t >= TURN_TIME) { facing = -facing; turn = null; }
      } else if (backedUp > vh / 3) {
        const from = viewAt(p, facing), to = viewAt(p, -facing), back = TURNS[to + '>' + from];
        turn = { t: 0, steps: TURNS[from + '>' + to] || (back ? [...back].reverse() : [from, to]) };
        backedUp = 0; v = 0;
      }

      const before = s;
      if (!turn) {
        // Speed: head for the target, brake to arrive, and slow down for curves.
        let want = Math.sign(diff) * Math.min(MAX_V, Math.sqrt(2 * BRAKE * Math.abs(diff)));
        route.curves.forEach(c => {
          const d = diff > 0 ? c.a - s : s - c.b; // distance to the curve in the direction of travel
          const limit = d <= 0 && (diff > 0 ? s < c.b : s > c.a) ? CURVE_V : d > 0 && d < Math.abs(diff) ? Math.sqrt(CURVE_V ** 2 + 2 * BRAKE * d) : Infinity;
          want = Math.sign(want) * Math.min(Math.abs(want), limit);
        });
        const rate = (Math.abs(want) > Math.abs(v) && want * v >= 0 ? ACCEL : BRAKE) * dt;
        v += Math.max(-rate, Math.min(rate, want - v));
        if (Math.abs(diff) < 0.5 && Math.abs(v) < 8) v = 0;
        s = Math.max(0, Math.min(route.L, s + v * dt));
        p = pointAt(s);
      }
      const ds = s - before;
      if (ds * facing < 0) backedUp -= ds * facing; else if (ds * facing > 0) backedUp = 0;

      // Springs: the body pitches as the van speeds up and brakes, and settles when it stops.
      const fwd = v * facing;                          // speed in the direction the van faces
      const accel = dt ? (fwd - prevFwd) / dt : 0;
      prevFwd = fwd;
      if (Math.abs(fwd) > 60) moving = true;
      if (moving && Math.abs(fwd) < 5) { moving = false; bounceV += 22; } // settles on its springs as it stops
      dipV += (180 * (Math.max(-1, Math.min(1, -accel / BRAKE)) * 1.5 - dip) - 9 * dipV) * dt;
      dip += dipV * dt;
      bounceV += (-180 * bounce - 9 * bounceV) * dt;
      bounce += bounceV * dt;
      spin += ds * facing / (WHEEL_R * W);

      // Parking: a nod and one blink of the headlights each time the van arrives.
      if (!parked && facing === 1 && s >= route.L - 1 && Math.abs(v) < 5) { parked = true; dipV += 40; lampT = 0; }
      if (parked && s < route.L - 40) parked = false;
      if (lampT >= 0) { lampT += dt; if (lampT > 0.6) lampT = -1; }

      const oldTilt = tilt;
      draw(p);
      if (view === 'right' || view === 'left') bounceV += Math.abs(tilt - oldTilt) * 4; // a little kick over each hill crest
      requestAnimationFrame(frame);
    }

    let pending = false;
    new ResizeObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; rebuild(); });
    }).observe(document.body);
    rebuild();
    if (!reduceMotion) requestAnimationFrame(frame);
  }
})();
