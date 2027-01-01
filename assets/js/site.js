// ---------- Web address ----------
// Keeps the address short: no "#services" after a jump and, online, no ".html" (on your own computer the pages need it)
function tidyAddress() {
  let address = location.pathname + location.search;
  if (location.hostname === 'rollinghillspainting.com') address = address.replace(/(index)?\.html/, '');
  history.replaceState(null, '', address);
}
addEventListener('hashchange', tidyAddress);   // after a click on a menu link
addEventListener('load', tidyAddress);         // not sooner: the page first has to jump to its section

// ---------- Menu (small screens) ----------
const menu = document.querySelector('#menu');
const menuButton = document.querySelector('.menu-button');

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', open);   // screen readers announce this
}

menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));

// the links only scroll this page, so the menu would stay open on top of it
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});

// the Tab key can move on into the page, where the open menu would cover things
document.querySelector('main').addEventListener('focusin', () => setMenu(false));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();   // otherwise the focus is lost with the hidden link
  }
});

// past 1199px the links are always in the bar. Close the menu, so it isn't open when the window shrinks again
matchMedia('(min-width: 1200px)').addEventListener('change', () => setMenu(false));

// marks the menu link of the section that is at the middle of the screen
const middleOfScreen = new IntersectionObserver(entries => entries.forEach(entry => {
  const link = menu.querySelector(`a[href="#${entry.target.id}"]`);
  if (entry.isIntersecting) link.setAttribute('aria-current', 'true');   // screen readers announce this too
  else link.removeAttribute('aria-current');
}), { rootMargin: '-50% 0px' });
document.querySelectorAll('#our-story, #services, #our-work, #contact').forEach(section => middleOfScreen.observe(section));

// ---------- Swiping (photo viewer) ----------
// While a finger moves sideways, --drag holds how far, and site.css moves the photo along with it.
// At the end onSwipe gets 1 (to the next one) or -1 (to the one before). A mouse has the buttons for that.
function addSwipe(element, onSwipe) {
  let startX = null;

  function finish(event) {
    if (startX === null) return;
    const moved = event.clientX - startX;
    startX = null;
    element.classList.remove('dragging');
    element.style.removeProperty('--drag');
    if (event.type === 'pointerup' && Math.abs(moved) > 40) onSwipe(moved < 0 ? 1 : -1);
  }

  element.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    if (event.isPrimary) startX = event.clientX;
    else finish(event);   // a second finger means zooming, so let go of the photo
  });
  element.addEventListener('pointermove', event => {
    if (startX === null) return;
    element.classList.add('dragging');
    element.style.setProperty('--drag', `${event.clientX - startX}px`);
  });
  element.addEventListener('pointerup', finish);
  element.addEventListener('pointercancel', finish);   // the browser took over, to scroll the page
}

// ---------- Photo viewer ----------
// A click on a Recent Work photo opens it large. Without JavaScript the link opens the photo file.
const photoLinks = [...document.querySelectorAll('.gallery a')];
const viewer = document.querySelector('.viewer');
const viewerFigure = viewer.querySelector('figure');
let currentPhoto = 0;

function showPhoto(number) {
  // adding the length first turns -1 into the last photo, and the remainder (%) turns 8 back into the first
  currentPhoto = (number + photoLinks.length) % photoLinks.length;
  const photo = largePhoto(currentPhoto);
  const caption = photoLinks[currentPhoto].querySelector('figcaption').cloneNode(true);
  viewerFigure.replaceChildren(photo, caption);
  // decode() waits until the photo is ready to be drawn, so it fades in whole. If it can't load, the alt text shows
  photo.decode().catch(() => {}).then(() => photo.classList.add('loaded'));
  largePhoto((currentPhoto + 1) % photoLinks.length);   // the browser already fetches the next one
}

function largePhoto(number) {
  const photo = photoLinks[number].querySelector('img').cloneNode();   // the copy keeps the alt text
  photo.loading = 'eager';
  photo.sizes = '100vw';   // the tile only needed the small file, this asks for a large one
  return photo;
}

photoLinks.forEach((link, number) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;   // leave "open in a new tab" alone
  event.preventDefault();
  if (event.detail > 1) return;   // the second click of a double-click on Close lands here and would open it again
  showPhoto(number);
  link.focus({ preventScroll: true });   // closing gives focus back to this link, but Safari doesn't focus a clicked link by itself
  viewer.showModal();
}));

document.querySelector('#previous-photo').addEventListener('click', () => showPhoto(currentPhoto - 1));
document.querySelector('#next-photo').addEventListener('click', () => showPhoto(currentPhoto + 1));
document.querySelector('#close-photo').addEventListener('click', () => viewer.close());

// the viewer fills the screen, so everything around the photo, caption and buttons counts as the backdrop
viewer.addEventListener('click', event => {
  // detail is 2 for the second click of a double-click. The first one just opened the viewer, so that one must not close it
  if (event.detail < 2 && !event.target.closest('img, figcaption, button')) viewer.close();
});
addSwipe(viewerFigure, step => showPhoto(currentPhoto + step));
// Escape needs no code, a dialog closes on it by itself
document.addEventListener('keydown', event => {
  if (!viewer.open) return;
  if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
});

// ---------- Reviews ----------
const cards = document.querySelector('.cards');
const reviews = [...cards.querySelectorAll('.review')];
const dashes = [...document.querySelectorAll('.dashes button')];
const spokenReview = document.querySelector('.carousel .spoken');
const count = reviews.length;
let turn = 0;   // how many cards the carousel has turned. It can be 1.5 during a drag, below 0, or past the last card
let currentReview = 0;   // the one in the middle

// site.css works out every card's place from --turn
cards.style.setProperty('--count', count);
reviews.forEach((review, number) => review.style.setProperty('--number', number));

function turnTo(newTurn) {
  turn = newTurn;
  cards.style.setProperty('--turn', turn);
  const middle = (Math.round(turn) % count + count) % count;   // the same trick as in the photo viewer: after the last comes the first
  if (middle !== currentReview) spokenReview.textContent = dashes[middle].getAttribute('aria-label');   // a screen reader says whose review it is now
  currentReview = middle;
  reviews.forEach((review, number) => review.classList.toggle('middle', number === middle));
  dashes.forEach((dash, number) => dash.setAttribute('aria-current', number === middle));
  document.querySelector('.dashes').style.setProperty('--current', middle);   // the gold dash slides there
}

// turns to one review, the short way round
function showReview(number) {
  let steps = number - currentReview;
  if (steps > count / 2) steps -= count;
  if (steps < -count / 2) steps += count;
  turnTo(Math.round(turn) + steps);
}

document.querySelector('#previous-review').addEventListener('click', () => turnTo(Math.round(turn) - 1));
document.querySelector('#next-review').addEventListener('click', () => turnTo(Math.round(turn) + 1));
dashes.forEach((dash, number) => dash.addEventListener('click', () => showReview(number)));
reviews.forEach((review, number) => {
  review.addEventListener('click', () => showReview(number));
  // The Tab key can reach Read More on a card that is out of view. A mouse click gives focus too, but the card must not
  // slide away while the button is still pressed, and :focus-visible is only true for the keyboard
  review.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) showReview(number); });
});
turnTo(0);

// Spinning the carousel by hand, with the mouse or a finger
let press = null;      // where and when the press began
let dragged = false;   // whether it became a drag, or is just a click

cards.addEventListener('pointerdown', event => {
  if (!event.isPrimary) return letGo(event);   // a second finger means zooming
  if (event.button !== 0) return;   // only the left mouse button
  press = { x: event.clientX };
  dragged = false;
});

// on the window, because the mouse can leave the cards during a drag
addEventListener('pointermove', event => {
  if (!press) return;
  if (event.buttons === 0) return letGo(event);   // the button was let go outside the browser
  if (!dragged) {
    if (Math.abs(event.clientX - press.x) < 6) return;   // a hand is never perfectly still during a click
    dragged = true;
    press.goal = turn;   // where it goes back to if the browser takes over
    press.turn = Number(getComputedStyle(cards).getPropertyValue('--turn'));   // it may still be turning, so this is where it is right now
    press.before = press.last = { turn: press.turn, time: event.timeStamp };
    cards.classList.add('dragging');
  }
  turnTo(press.turn - (event.clientX - press.x) / (reviews[0].offsetWidth + 16));   // 16 is the gap between two cards
  if (event.timeStamp - press.last.time > 50) {   // a note of where it was a moment ago, to know the speed
    press.before = press.last;
    press.last = { turn, time: event.timeStamp };
  }
});

function letGo(event) {
  if (press && dragged) {
    const speed = (turn - press.before.turn) / (event.timeStamp - press.before.time || 1);   // in cards per millisecond
    const extra = Math.max(-3, Math.min(3, speed * 250));   // a quick flick turns it further than the hand went, 3 cards at most
    let goal = Math.round(turn + extra);
    const moved = event.clientX - press.x;
    if (goal === press.goal && Math.abs(moved) > 40) goal -= Math.sign(moved);   // a short drag is enough for the next card
    if (event.type !== 'pointerup') goal = press.goal;   // the browser took over, to scroll or zoom the page
    cards.classList.remove('dragging');
    turnTo(goal);
  }
  press = null;
}
addEventListener('pointerup', letGo);
addEventListener('pointercancel', letGo);
// The browser counts a drag as a click too. This stops it before it reaches a card. (detail is 0 for the keyboard, which never drags)
cards.addEventListener('click', event => { if (dragged && event.detail) event.stopPropagation(); }, true);

// Erin's review is too long for its card, so Read More opens all of it
const fullReview = document.querySelector('.full-review');
document.querySelector('.read-more').addEventListener('click', () => {
  getSelection().removeAllRanges();   // text selected earlier would stop a click outside from closing the window
  fullReview.showModal();
  fullReview.querySelector('div').focus();
  fullReview.scrollTop = 0;   // it would open where the last reader stopped
});
fullReview.querySelector('button').addEventListener('click', () => fullReview.close());
fullReview.addEventListener('click', event => {
  // The words fill the window, so a click on the dialog itself was outside it. Two of those must not close it:
  // the second click of a double-click on Read More (detail is 2), and letting go of the mouse after selecting text
  if (event.target === fullReview && event.detail < 2 && getSelection().isCollapsed) fullReview.close();
});
// on a phone this link can lie right behind Close, where a double-tap would open it
document.querySelector('#reviews > .button').addEventListener('click', event => { if (event.detail > 1) event.preventDefault(); });

// ---------- Arriving ----------
// Titles, photos and the process steps stay hidden until the visitor reaches them, then come in one after another.
// Only things below the screen wait, so the top of the page never does. With "less motion" nothing waits
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const arrivals = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach((entry, order) => {
      entry.target.style.setProperty('--order', order);
      entry.target.classList.replace('waiting', 'arrive');
      arrivals.unobserve(entry.target);   // once is enough
    });
  }, { rootMargin: '0px 0px -12%' });   // a little way up the screen, so it gets seen

  [...document.querySelectorAll('h2, .story-photo, .interior img, .services li, .gallery a, .steps li, .map')]
    .filter(item => item.getBoundingClientRect().top > innerHeight)
    .forEach(item => {
      item.classList.add('waiting');
      arrivals.observe(item);
    });
}

// ---------- Map ----------
// Pointing at a town, on the map or in the list, marks it in both places.
// The numbers are each town's x and y on the map. The comment in the map's code says how to work them out.
const towns = {
  'Akron': [722, 347], 'Annville': [396, 103], 'Avon': [534, 89], 'Bainbridge': [238, 442],
  'Brickerville': [633, 251], 'Brownstown': [706, 390], 'Campbelltown': [315, 182], 'Clay': [684, 261],
  'Cleona': [429, 94], 'Columbia': [400, 521], 'Conestoga': [580, 652], 'Cornwall': [500, 203],
  'East Petersburg': [567, 423], 'East Prospect': [381, 608], 'Elizabethtown': [294, 354],
  'Falmouth': [187, 386], 'Goldsboro': [133, 350], 'Hallam': [293, 564], 'Hershey': [243, 168],
  'Hopeland': [659, 248], 'Hummelstown': [176, 197], 'Lancaster': [614, 513], 'Landisville': [506, 442],
  'Lebanon': [487, 91], 'Leola': [738, 438], 'Lititz': [611, 348], 'Manchester': [169, 482],
  'Manheim': [517, 339], 'Marietta': [349, 488], 'Maytown': [316, 462], 'Middletown': [156, 288],
  'Millersville': [563, 560], 'Mount Gretna': [435, 224], 'Mount Joy': [401, 414], 'Mount Wolf': [184, 482],
  'Mountville': [480, 508], 'Palmdale': [272, 154], 'Palmyra': [304, 136], 'Penryn': [544, 294],
  'Quentin': [473, 172], 'Rheems': [329, 392], 'Rohrerstown': [555, 495], 'Rothsville': [675, 354],
  'Royalton': [164, 308], 'Salunga': [481, 438], 'Schaefferstown': [625, 153], 'Union Deposit': [211, 157],
  'Washington Boro': [438, 559], 'Willow Street': [649, 595], 'Witmer': [715, 497], 'Wrightsville': [371, 534],
  'York Haven': [174, 413], 'Yorkana': [313, 601],
};
const map = document.querySelector('.map > svg');
const marker = map.querySelector('.marker');
const markerName = marker.querySelector('text');
const nameBox = marker.querySelector('.name-box');
const townList = document.querySelector('.towns');

// every name in the list gets its own <span>, so one name can light up
townList.querySelectorAll('h3 + p').forEach(names => {
  names.innerHTML = names.textContent.split(', ').map(town => `<span>${town}</span>`).join(', ');
});

function markTown(town) {
  const names = [...map.querySelectorAll('.served text')];
  [...names, ...townList.querySelectorAll('span')].forEach(name => name.classList.toggle('on', name.textContent === town));
  const spot = towns[town];
  if (!spot) {
    marker.classList.remove('on');
    nameBox.remove();
    return;
  }
  marker.style.translate = `${spot[0]}px ${spot[1]}px`;
  marker.getBoundingClientRect();   // makes the browser move it now. Otherwise it would slide in from the last town
  marker.classList.add('on');

  // small towns aren't named on the map (on a phone even fewer are), so the marker shows their name itself
  const drawn = names.find(name => name.textContent === town && name.getClientRects().length);
  markerName.textContent = drawn ? '' : town;
  const name = drawn ?? markerName;
  const size = name.getBBox();
  nameBox.setAttribute('x', size.x - 7);
  nameBox.setAttribute('y', size.y + size.height * .1);   // a little lower than the letters' own space, to stay off other names
  nameBox.setAttribute('width', size.width + 14);
  nameBox.setAttribute('height', size.height * .8);
  nameBox.classList.toggle('city', name.classList.contains('city'));   // on phones Lancaster's name is moved, so the box goes along
  name.before(nameBox);   // right behind the name
}

// the town whose name is under the pointer, or else the nearest one within 22 pixels
function townAt(event) {
  if (towns[event.target.textContent]) return event.target.textContent;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(map.getScreenCTM().inverse());   // from screen to map
  let nearest;
  let closest = 22 * 900 / map.clientWidth;   // the map is 900 wide in its own numbers
  for (const town in towns) {
    const distance = Math.hypot(point.x - towns[town][0], point.y - towns[town][1]);
    if (distance < closest) { nearest = town; closest = distance; }
  }
  return nearest;
}

map.addEventListener('pointermove', event => { if (event.pointerType === 'mouse') markTown(townAt(event)); });
map.addEventListener('click', event => markTown(townAt(event)));   // a tap on a touch screen
map.addEventListener('pointerleave', () => markTown());
townList.addEventListener('pointerover', event => { if (event.pointerType === 'mouse') markTown(event.target.textContent); });
townList.addEventListener('pointerleave', () => markTown());
townList.addEventListener('click', event => {
  if (!towns[event.target.textContent]) return;
  markTown(event.target.textContent);
  if (innerWidth < 1200) map.scrollIntoView({ block: 'nearest' });   // there the map is above the list, maybe off the screen
});

// ---------- Quote form ----------
// With a data-endpoint the request is sent in the background. Without one the visitor's email app opens.
const quoteForm = document.querySelector('#quote form');
const quoteFields = quoteForm.querySelectorAll('[required]');
const quoteStatus = document.querySelector('#quote .status');
const quoteButton = quoteForm.querySelector('button');
const callLink = '<a href="tel:+17172980275">(717) 298-0275</a>';

// Shows or clears the message under one field. Answers true when the field is fine.
function checkField(field) {
  const digits = field.value.replace(/\D/g, '').replace(/^1/, '');   // \D is anything that isn't a digit. A 1 in front is the country code
  const fine = field.type === 'tel' ? digits.length >= 10 : field.value.trim() !== '';
  field.setAttribute('aria-invalid', !fine);
  document.getElementById(field.id + '-error').textContent = fine ? '' : field.dataset.message;
  return fine;
}

async function sendRequest() {
  quoteButton.disabled = true;   // so a second click can't send it twice
  quoteStatus.textContent = 'Sending…';
  try {
    const response = await fetch(quoteForm.dataset.endpoint, {
      method: 'POST',
      body: new FormData(quoteForm),
      headers: { Accept: 'application/json' },   // form services answer with their own web page unless asked for JSON
    });
    if (!response.ok) throw new Error(response.status);
    quoteForm.hidden = true;
    quoteStatus.textContent = 'Thank you! Your request is in, and we’ll get back to you.';
    quoteStatus.focus();   // the button is gone, so keyboard users would lose their place
  } catch {
    quoteButton.disabled = false;
    quoteButton.focus();
    quoteStatus.innerHTML = `That didn’t go through. Please try again, or call us at ${callLink}.`;
    quoteStatus.scrollIntoView({ block: 'nearest' });   // only scrolls if the message is off the screen
  }
}

function openEmail() {
  const answers = Object.fromEntries(new FormData(quoteForm));
  const subject = `Quote request from ${answers.name}`;
  const body = `Name: ${answers.name}\r\nPhone: ${answers.phone}\r\nTown: ${answers.town}\r\n\r\n${answers.project.replace(/\n/g, '\r\n')}`;   // email needs \r\n for a new line
  quoteStatus.innerHTML = `Your email app should open with your request filled in. Press send there to finish, or call us at ${callLink} if nothing opened.`;
  quoteStatus.scrollIntoView({ block: 'nearest' });
  quoteButton.disabled = true;   // so a double-click can't open two emails
  setTimeout(() => quoteButton.disabled = false, 1000);
  location.href = `mailto:${quoteForm.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

quoteForm.addEventListener('submit', event => {
  event.preventDefault();
  if (quoteForm.elements.company.value) return;   // only a bot fills in the hidden field
  const missing = [...quoteFields].filter(field => !checkField(field));
  quoteStatus.textContent = '';
  if (missing.length) missing[0].focus();
  else if (quoteForm.dataset.endpoint) sendRequest();
  else openEmail();
});

// once a message is showing, clear it as soon as the field is filled in
quoteFields.forEach(field => field.addEventListener('input', () => {
  if (field.getAttribute('aria-invalid') === 'true') checkField(field);
}));

// a service photo or button that leads here starts the answer with its name
const project = quoteForm.elements.project;
const serviceLinks = document.querySelectorAll('[data-service]');
const serviceNames = [...serviceLinks].map(link => `${link.dataset.service}: `);
serviceLinks.forEach((link, number) => link.addEventListener('click', () => {
  if (project.value && !serviceNames.includes(project.value)) return;   // never replace what the visitor typed
  project.value = serviceNames[number];
  checkField(project);   // clears its message, if there was one
  project.classList.add('filled');
}));
project.addEventListener('animationend', () => project.classList.remove('filled'));

// ---------- Footer year ----------
document.querySelector('[data-year]').textContent = new Date().getFullYear();
