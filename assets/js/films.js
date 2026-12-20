// The film cards: filters and sorting, cards that come out of their sleeve
// and turn over, and the tilt under the mouse. The look is in films.css.
// Without this script the page still shows every card, latest seen first.

const sleeves = document.querySelector('.sleeves');
const tools = document.querySelector('.film-tools');
const dialog = document.querySelector('.card-dialog');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const countryNames = new Intl.DisplayNames(['fr'], { type: 'region' });
const byName = new Intl.Collator('fr').compare;

// ------------------------------------------------------------ filters, sorting
const films = [...sleeves.querySelectorAll('.pocket:not(.pocket--empty)')].map((pocket) => {
  const { year, director, countries, watched } = pocket.dataset;
  return {
    pocket,
    year,
    director,
    watched, // YYYY, YYYY-MM, YYYY-MM-DD, or empty when unknown
    directors: director.split(', '),
    countries: countries.split(' ').map((code) => countryNames.of(code)),
  };
});

// valuesOf: what the filter looks at, a film matches when one of them is picked;
// chip: how the picked value reads under the filters
const filters = {
  watched: {
    valuesOf: (film) => (film.watched ? [film.watched.slice(0, 4)] : []),
    chip: (value) => `Vu en ${value}`,
  },
  year: { valuesOf: (film) => [film.year], chip: (value) => `Sorti en ${value}` },
  director: { valuesOf: (film) => film.directors, chip: (value) => value },
  country: { valuesOf: (film) => film.countries, chip: (value) => value },
};

// ISO dates and years sort as plain text; unknown dates go last both ways
const byDate = (key, direction) => (a, b) => {
  if (!a[key] || !b[key]) return !a[key] - !b[key];
  return direction * ((a[key] > b[key]) - (a[key] < b[key]));
};
const sorts = {
  'watched-desc': byDate('watched', -1),
  'watched-asc': byDate('watched', 1),
  'year-desc': byDate('year', -1),
  'year-asc': byDate('year', 1),
  director: (a, b) => byName(a.director, b.director),
  country: (a, b) => byName(a.countries[0], b.countries[0]),
};

const chips = tools.querySelector('.film-chips');
const emptyPockets = sleeves.querySelectorAll('.pocket--empty');

/** One removable chip per picked filter. */
function showChips(picked) {
  chips.replaceChildren(
    ...picked.map((name) => {
      const text = filters[name].chip(tools.elements[name].value);
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.ariaLabel = `Retirer le filtre ${text}`;
      button.addEventListener('click', () => {
        const position = picked.indexOf(name);
        tools.elements[name].value = '';
        refresh();
        // the button is gone: keep the keyboard on its neighbour, or on its filter
        const left = chips.querySelectorAll('button');
        (left[Math.min(position, left.length - 1)] ?? tools.elements[name]).focus();
      });
      const item = document.createElement('li');
      item.append(button);
      return item;
    })
  );
}

function refresh() {
  const picked = Object.keys(filters).filter((name) => tools.elements[name].value);
  const shown = films
    .filter((film) =>
      picked.every((name) => filters[name].valuesOf(film).includes(tools.elements[name].value))
    )
    .sort(sorts[tools.elements.sort.value]);
  // the CSS shows as many empty pockets as the last row needs
  sleeves.replaceChildren(...shown.map((film) => film.pocket), ...emptyPockets);
  tools.querySelector('[role="status"]').textContent =
    shown.length > 1 ? `${shown.length} films` : shown.length ? '1 film' : 'Aucun film';
  showChips(picked);
  tools.querySelector('[type="reset"]').hidden = picked.length < 2;
}

for (const [name, { valuesOf }] of Object.entries(filters)) {
  const values = [...new Set(films.flatMap(valuesOf))].sort(byName);
  if (name === 'watched' || name === 'year') values.reverse();
  const select = tools.elements[name];
  select.append(...values.map((value) => new Option(value, value)));
  select.disabled = !values.length;
}

tools.addEventListener('change', refresh);
tools.addEventListener('submit', (e) => e.preventDefault());
// clears the filters but keeps the chosen order
tools.addEventListener('reset', (e) => {
  e.preventDefault();
  for (const name of Object.keys(filters)) tools.elements[name].value = '';
  refresh();
  tools.elements.watched.focus();
});
refresh();

// ------------------------------------------------------------ card out of its pocket
const stage = dialog.querySelector('.card-stage');
const flipper = dialog.querySelector('.card-flipper');

let pocketOut = null; // the pocket whose card is out
let showsBack = false;
let flight = null; // the running animation

/** Moves the card, from wherever it is right now. */
function move(transform, done) {
  const from = flight ? getComputedStyle(flipper).transform : flipper.style.transform;
  flight?.cancel();
  flight = null;
  flipper.style.transform = transform;
  if (reducedMotion.matches) {
    done?.();
    return;
  }
  flight = flipper.animate([{ transform: from }, { transform }], {
    duration: 550,
    easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)',
  });
  flight.onfinish = () => {
    flight = null;
    done?.();
  };
}

const place = (x, y, scale, angle) =>
  `translate(${x}px, ${y}px) scale(${scale}) perspective(75rem) rotateY(${angle}deg)`;

/** The transform that lays the card exactly over its pocket. */
function inPocket() {
  const from = pocketOut.querySelector('.card').getBoundingClientRect();
  const to = stage.getBoundingClientRect();
  return place(
    from.left + from.width / 2 - to.left - to.width / 2,
    from.top + from.height / 2 - to.top - to.height / 2,
    from.width / to.width,
    0
  );
}

function turn(toBack, done) {
  showsBack = toBack;
  const [front, back] = flipper.children;
  front.inert = showsBack;
  back.inert = !showsBack;
  move(place(0, 0, 1, showsBack ? 180 : 0), done);
}

function takeOut(pocket) {
  pocketOut = pocket;
  const front = pocket.querySelector('.card').cloneNode(true);
  front.removeAttribute('style'); // the tilt of the moment
  front.querySelector('.card-heading').remove();
  const back = pocket.querySelector('template').content.cloneNode(true);
  stage.style.cssText = pocket.style.cssText;
  flipper.replaceChildren(front, back);
  dialog.ariaLabel = pocket.dataset.title;
  dialog.classList.remove('is-leaving');
  dialog.showModal();
  dialog.scrollTop = 0; // on a short screen, the focused button pulls it down
  flipper.style.transform = inPocket();
  pocket.classList.add('pocket--out');
  turn(true);
}

function putAway() {
  if (!pocketOut || dialog.classList.contains('is-leaving')) return;
  dialog.classList.add('is-leaving');
  move(inPocket(), () => dialog.close());
}

// also runs when the browser closes the dialog by itself
dialog.addEventListener('close', () => {
  flight?.cancel();
  flight = null;
  const pocket = pocketOut;
  pocketOut = null;
  pocket.classList.remove('pocket--out');
  pocket.querySelector('.card-open').focus({ preventScroll: true });
});
dialog.addEventListener('cancel', (e) => {
  e.preventDefault();
  putAway();
});
dialog.addEventListener('click', (e) => {
  if (dialog.classList.contains('is-leaving')) return;
  if (e.target.closest('.card-flipper, [data-action="flip"]')) turn(!showsBack);
  else if (!e.target.closest('.card-actions') || e.target.closest('[data-action="close"]')) putAway();
});
sleeves.addEventListener('click', (e) => {
  const button = e.target.closest('.card-open');
  if (button) takeOut(button.closest('.pocket'));
});

// ------------------------------------------------------------ tilt under the mouse
const MAX_TILT = 9; // degrees
const canTilt = window.matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
);

for (const { pocket } of films) {
  const card = pocket.querySelector('.card');

  // measured on the pocket, which stays still while the card tilts
  pocket.addEventListener('pointermove', (e) => {
    if (!canTilt.matches) return;
    const box = pocket.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    card.style.setProperty('--tilt-x', `${(0.5 - y) * 2 * MAX_TILT}deg`);
    card.style.setProperty('--tilt-y', `${(x - 0.5) * 2 * MAX_TILT}deg`);
    card.style.setProperty('--light-x', `${x * 100}%`);
    card.style.setProperty('--light-y', `${y * 100}%`);
  });

  pocket.addEventListener('pointerleave', () => {
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
  });
}
