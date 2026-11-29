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
})();
