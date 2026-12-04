/* Chapter 1 destination articles.
   The words come untouched from chapter-content.js; this file only decides how
   they are laid out and what you can do on the page.
   Entry points used by book.js: renderChapterArticle(), bindChapterArticle() and storyGo(). */
const articlePlaceNames = [
  ['Senso-ji', '浅草寺'],
  ['Meiji Jingu', '明治神宮'],
  ['Shibuya', '渋谷'],
  ['Mount Fuji', '富士山']
];
const articlePlaceSlugs = ['senso-ji', 'meiji-jingu', 'shibuya', 'mount-fuji'];
const articleRouteParagraphGroups = [
  [[0], [1, 2], [3], []],
  [[0], [1, 2], [3], []],
  [[0], [1], [2, 3], [4]],
  [[0, 1], [2], [3], [4]]
];
const articleImagePath = id => {
  const image = placeCleanImage(id);
  return 'img/' + (/\.(?:webp|png|jpe?g)$/i.test(image) ? image : image + '.webp');
};
let articleRevealObserver;

/* ───────── small helpers ───────── */
const paCleanups = [];
const paEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const paReduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const paClamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const paLerp = (a, b, t) => a + (b - a) * t;
const paEase = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const paOn = (target, type, fn, opts) => {
  target.addEventListener(type, fn, opts);
  paCleanups.push(() => target.removeEventListener(type, fn, opts));
};
const paAlive = el => el.isConnected && !el.closest('[hidden]');
/* Runs fn(dt) every frame while `el` is on screen and the article is showing. */
function paLoop(el, fn) {
  let raf = 0, last = 0, visible = true;
  const tick = now => {
    raf = 0;
    if (!el.isConnected) return;
    if (visible && paAlive(el)) { fn(Math.min(64, now - (last || now)), now); last = now; } else last = 0;
    if (visible) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); }
  });
  io.observe(el);
  raf = requestAnimationFrame(tick);
  paCleanups.push(() => { io.disconnect(); cancelAnimationFrame(raf); visible = false; });
}

/* A very short opening sentence belongs to the paragraph that follows it. */
const paJoinShort = list => {
  const out = [];
  list.forEach(t => {
    if (out.length && out[out.length - 1].length < 60) out[out.length - 1] += ' ' + t; else out.push(t);
  });
  return out;
};
const paFig = (src, caption, cls = '') =>
  `<figure class="editorialImage ${cls}"><img src="${articleImagePath(src)}" alt="${paEsc(caption)}" loading="lazy" decoding="async"><figcaption>${caption}</figcaption></figure>`;
const paParas = list => list.map(t => `<p>${t}</p>`).join('');
const paHeading = (jp, title) => `<div class="sectionHeading"><p lang="ja">${jp}</p><h2>${title}</h2></div>`;

/* What the panel shows for one stop: the book's own paragraphs. */
function paStopCopyHTML(n, i) {
  const c = fullPlaces[n];
  const copy = paJoinShort(articleRouteParagraphGroups[n][i].map(k => c.routeCopy[k]));
  const last = i === c.route.length - 1;
  const bridge = !copy.length
    ? `<a class="pa-bridge" href="#" data-jump="end">${c.endTitle} <span lang="ja">${c.endJP}</span> <i>↓</i></a>`
    : (last ? '' : `<button class="pa-next" type="button" data-next>Next stop <i>→</i></button>`);
  return `<div class="pa-panel-head"><b>0${i + 1}</b><h3>${c.route[i].name}</h3></div><div class="pa-panel-body">${paParas(copy)}${bridge}</div>`;
}

/* ───────── markup ───────── */
/* The hero photo is the front of a postcard; its back (the book's own introduction) is revealed by turning it over. */
const paFlipIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.6L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.6l1.7-2.1"/><path d="M20 20v-4.5h-4.5"/></svg>';
const paCardPhoto = n => `img/postcard-small-${n}.webp`;
const paHeroSrc = n => `img/postcard-hero-${n}.webp`;
function paCardBack(n) {
  const c = fullPlaces[n], jp = articlePlaceNames[n][1];
  return `<div class="pa-card-face pa-card-back" inert>
    <div class="pa-pc-stamp" aria-hidden="true"></div>
    <div class="pa-pc-text pa-pc-a">${c.opening.map(t => `<p>${t.split(" ").map(w => `<span class="pa-w">${w}</span>`).join(" ")}</p>`).join("")}</div>
    <img class="pa-pc-photo" src="${paCardPhoto(n)}" alt="" decoding="async">
  </div>`;
}
function paHeroCard(n, frontHTML, caption, cls = '') {
  return `<figure class="editorialImage pa-hero ${cls}"><div class="pa-card pa-card-land"><div class="pa-card-inner">
    <div class="pa-card-face pa-card-front">${frontHTML}</div>
    ${paCardBack(n)}</div></div><figcaption>${caption}</figcaption></figure>`;
}

function paOpening(n) {
  const c = fullPlaces[n], jp = articlePlaceNames[n][1];
  const rail = `<div class="titleRail"><h1 lang="ja">${jp}</h1></div>`;
  const heroImg = `<img src="${paHeroSrc(n)}" alt="${paEsc(c.heroCaption)}" decoding="async">`;
  return `<section class="pa-open pa-open-${n}" data-open><div class="pa-open-pin"><div class="pa-open-words">${rail}<h2>${c.title}</h2></div><div class="pa-open-media">${paHeroCard(n, heroImg, c.heroCaption)}</div></div></section>`;
}

/* The walk: the four stops' stickers run down the right of the screen, zig-zagging and overlapping a
   little, out to the screen's edges (placeCollages); scrolling moves through the stops and the one
   being read is lifted to the top in colour. */
function paCollageLayers(n) {
  const c = fullPlaces[n];
  const stickers = c.route.map((t, i) => {
    const [x, y, w, r, z] = placeCollages[n][i];
    const [bx, by, bw, bh, ar] = placeStickerBox[t.image];
    return `<span class="pa-layer" data-i="${i}" style="--x:${x};--y:${y};--w:${w};--r:${r}deg;--z:${z};--ar:${ar};--bx:${bx};--by:${by};--bw:${bw};--bh:${bh}"><img src="${articleImagePath(t.image)}" alt="${paEsc(t.name)}" decoding="async" draggable="false"></span>`;
  }).join('');
  return `<div class="pa-layers pa-collage"><div class="pa-collage-box">${stickers}</div></div>`;
}
function paWalk(n) {
  const c = fullPlaces[n];
  return `<section class="pa-walk" data-walk aria-label="${c.routeTitle}"><div class="pa-walk-pin">
    ${paCollageLayers(n)}
    ${paHeading(c.routeJP, c.routeTitle)}
    <div class="pa-walk-view">
      <div class="pa-walk-copy" aria-live="polite">${c.route.map((t, i) => `<div class="pa-copy" data-i="${i}">${paStopCopyHTML(n, i)}</div>`).join('')}</div>
      <p class="pa-hint" aria-hidden="true">Scroll to walk <i>↓</i></p>
    </div>

  </div></section>`;
}

/* Meiji Jingu, Shibuya, Mount Fuji: a drawn map with the book's stickers on it. */
function paStage(n) {
  const c = fullPlaces[n], s = placeStages[n];
  const stops = c.route.map((t, i) => {
    const p = s.stops[i];
    return `<button class="pa-stop" type="button" data-stop="${i}" aria-pressed="false" style="left:${(p.x / s.w * 100).toFixed(2)}%;top:${(p.y / s.h * 100).toFixed(2)}%;width:${(p.w / s.w * 100).toFixed(2)}%;--r:${p.r}deg"><img src="${articleImagePath(t.image)}" alt=""><span class="pa-stop-label"><b>0${i + 1}</b> — ${t.name}</span></button>`;
  }).join('');
  const extra = n === 2 ? `<button class="pa-signal" type="button" aria-label="Pedestrian signal. Press to change the lights." data-signal><span class="pa-lamp pa-lamp-red"></span><span class="pa-lamp pa-lamp-green"></span></button>` : '';
  return `<section class="pa-route pa-route-${n} reveal" data-stage="${n}">
    ${paHeading(c.routeJP, c.routeTitle)}
    <div class="pa-route-grid">
      <div class="pa-stage" style="--ar:${s.w}/${s.h}">
        <svg class="pa-map" viewBox="0 0 ${s.w} ${s.h}" aria-hidden="true">${s.svg}
          <defs><mask id="pa-mask-${n}" maskUnits="userSpaceOnUse" x="0" y="0" width="${s.w}" height="${s.h}"><path class="pa-mask-path" d="${s.path}" fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
          <path class="pa-route-path" d="${s.path}"/>
          <path class="pa-trail pa-trail-${s.trail}" d="${s.path}" mask="url(#pa-mask-${n})"/>
        </svg>
        ${stops}${extra}
        <svg class="pa-map pa-map-top" viewBox="0 0 ${s.w} ${s.h}" aria-hidden="true"><g class="pa-marker">${placeMarkers[s.marker]}</g></svg>
      </div>
      <div class="pa-copy-panel" aria-live="polite">${c.route.map((t, i) => `<div class="pa-copy" data-i="${i}">${paStopCopyHTML(n, i)}</div>`).join('')}</div>
    </div>
  </section>`;
}

/* Closing (after the BBC long-form pattern): the place's last photograph fills the screen and
   holds still while its heading (same words, same left edge) travels up over it; once the heading
   has crossed, the photograph scrolls away and the body text follows straight on below. */
const paCloseFocus = ['50% 55%', '50% 50%', '50% 30%', '50% 60%'];
function paClosing(n) {
  const c = fullPlaces[n];
  const groups = placeEndGroups[n] || c.endCopy.map((_, i) => [i]);
  const end = groups.map(g => `<p>${g.map(k => c.endCopy[k]).join(' ')}</p>`).join('');
  const src = articleImagePath(c.detail);
  const pic = `<img class="pa-fs-img" src="${src}" alt="${paEsc(c.detailCaption)}" decoding="async">`;
  return `<section class="pa-close pa-close-${n} pa-fs" data-end style="--focus:${paCloseFocus[n]}">
    <div class="pa-fs-hold">
      <div class="pa-fs-stage">
        ${pic}
        <div class="pa-fs-shade" aria-hidden="true"></div>
        <p class="pa-fs-cap">${c.detailCaption}</p>
      </div>
      <div class="pa-fs-flow">
        <div class="pa-fs-lead" aria-hidden="true"></div>
        <div class="pa-fs-head">${paHeading(c.endJP, c.endTitle)}</div>
        <div class="pa-fs-tail" aria-hidden="true"></div>
      </div>
    </div>
    <div class="pa-fs-body reveal">
      <div class="articleText">${end}</div>
    </div>
  </section>`;
}

/* Scrolling darkens the photograph a little once the heading arrives, so the white words stay legible. */
function paBindCloseStage(article) {
  const sec = article.querySelector('.pa-fs-hold'), head = sec && sec.querySelector('.pa-fs-head');
  if (!sec) return;
  let queued = false;
  const update = () => {
    queued = false;
    if (!paAlive(sec)) return;
    const h = innerHeight, hr = head.getBoundingClientRect();
    /* the heading fades in as it rises from the bottom edge; the picture darkens a little behind it */
    const rise = paClamp((h - hr.top) / (h * .28));
    sec.style.setProperty('--rise', rise.toFixed(3));
    sec.style.setProperty('--shade', paClamp((h - hr.top) / (h * .5)).toFixed(3));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  paOn(window, 'scroll', queue, { passive: true });
  paOn(window, 'resize', queue);
  update();
}

/* ───────── behaviour ───────── */
/* Scrolling turns the postcard over: the opening is pinned and the page's own scroll drives the flip. */
function paBindCard(article) {
  const sec = article.querySelector('[data-open]'), card = article.querySelector('.pa-card');
  if (!sec || !card) return;
  const front = card.querySelector('.pa-card-front'), back = card.querySelector('.pa-card-back');
  const words = [...back.querySelectorAll('.pa-w')];
  const pin = sec.querySelector('.pa-open-pin');
  const compact = window.matchMedia('(max-width: 900px), (max-width: 1200px) and (hover: none) and (pointer: coarse)');
  let queued = false, shown = -1;
  const update = () => {
    queued = false;
    if (compact.matches) {
      shown = -1;
      card.style.setProperty('--flip', '0');
      card.classList.remove('is-flipped');
      words.forEach(w => w.style.setProperty('--o', '1'));
      front.inert = back.inert = false;
      return;
    }
    const span = sec.offsetHeight - sec.querySelector('.pa-open-pin').offsetHeight;
    const p = span > 0 ? paClamp(-sec.getBoundingClientRect().top / span) : 0;
    const t = paClamp((p - .04) / .38), f = t * t * (3 - 2 * t);
    card.style.setProperty('--flip', f.toFixed(4));
    pin.style.setProperty('--ch', card.offsetHeight + 'px');
    const rv = paClamp((p - .46) / .42), N = words.length;
    words.forEach((w, i) => w.style.setProperty('--o', paClamp((rv * (N + 8) - i) / 8).toFixed(3)));
    const on = f > .5;
    if (on !== shown) { shown = on; card.classList.toggle('is-flipped', on); front.inert = on; back.inert = !on; }
  };
  paOn(window, 'scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  paOn(window, 'resize', update);
  paOn(compact, 'change', update);
  update();
}

/* The whole chapter is one long page: intro, then the four places. Entry points for book.js:
   renderChapterArticle(), bindChapterArticle(), storyGo(index, smooth). */
const storyIntro = {
  title: 'A Route Through Tokyo and Beyond',
  paras: [
    'Tokyo reveals itself through changes in pace and atmosphere. A temple gate opens onto a busy shopping street; a wooded path creates distance from the surrounding city; a crossing briefly fills with people moving in every direction. Beyond these urban scenes, Mount Fuji offers a wider horizon, shifting attention from small details to the landscape as a whole.',
    'This chapter moves through Senso-ji in Asakusa, the wooded grounds of Meiji Jingu, and the movement of Shibuya Crossing before looking beyond Tokyo towards Fuji. Each place invites a different way of seeing: following the details of a building, noticing light between trees, watching people pass, or waiting for a mountain to emerge from cloud.',
    'Together, these destinations form a journey through contrasting surroundings. Take time between the familiar viewpoints to notice what photographs often leave outside the frame: sounds, textures, small gestures, and pauses. These impressions give each stop its character and make the journey more than a sequence of landmarks.'
  ],
  note: 'From city streets to mountain views.'
};
function renderChapterArticle() {
  const tabs = articlePlaceNames.map(([name, jp], n) =>
    `<a class="pc-tab" href="#place-${articlePlaceSlugs[n]}" data-tab="${n}" style="--i:${n}" aria-label="${name}"><img src="${paHeroSrc(n)}" alt="" draggable="false"><span class="pc-jp" lang="ja">${jp}</span><span class="pc-no">0${n + 1}</span></a>`).join('');
  const places = [0, 1, 2, 3].map(n => {
    const [name] = articlePlaceNames[n];
    return `<article class="placeArticle" id="ps-${n}" data-destination="${n}" aria-label="${name}">
    ${paOpening(n)}
    ${paWalk(n)}
    ${paClosing(n)}
  </article>`;
  }).join('');
  return `<div class="chapterStory">
    <div class="pa-progress" aria-hidden="true"><i></i></div>
    <section class="storyIntro" id="ps-intro" aria-label="${storyIntro.title}">
      <div class="si-text"><h2>${storyIntro.title}</h2>${paParas(storyIntro.paras)}</div>
      <div class="si-title" aria-hidden="true"><span class="si-ghost">TOKYO<br>&amp; BEYOND</span><span class="si-jp" lang="ja">東京と、その先へ</span></div>
    </section>
    <section class="storyPause" aria-label="${storyIntro.note}"><p class="reveal">${storyIntro.note}</p></section>
    ${places}
    <nav class="pc-nav" aria-label="Places in this chapter">${tabs}</nav>
    <nav class="edgeNotes" aria-label="Article navigation"><a class="edgeNote previous" href="#chapters"><span>←</span> Back to<br>chapters</a><a class="edgeNote next" href="#read-2">Next chapter<span>→</span></a></nav>
  </div>`;
}

function bindPlace(article) {
  const n = +article.dataset.destination;
  paBindCard(article);
  paBindWalk(article);
  paBindCloseStage(article);
  if (n === 1) { paBindKomorebi(article); }
  if (n === 3) { paBindFuji(article); }
  article.querySelectorAll('[data-jump="end"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    article.querySelector('[data-end]').scrollIntoView({ behavior: paReduce() ? 'auto' : 'smooth', block: 'start' });
  }));
  /* the postcard is pulled out of the stack each time its place comes into view */
  const card = article.querySelector('.pa-open .pa-card');
  if (card && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => card.classList.toggle('is-drawn', e.isIntersecting)), { threshold: 0, rootMargin: '0px 0px -25% 0px' });
    io.observe(article.querySelector('.pa-open'));
    paCleanups.push(() => io.disconnect());
  } else card?.classList.add('is-drawn');
}

function storyTop(i) {
  const el = document.querySelector(i < 0 ? '#ps-intro' : '#ps-' + i);
  const compact = window.matchMedia('(max-width: 900px), (max-width: 1200px) and (hover: none) and (pointer: coarse)').matches;
  const offset = compact && i >= 0 ? (document.querySelector('.pc-nav')?.offsetHeight || 0) + 12 : 0;
  return el ? Math.max(0, scrollY + el.getBoundingClientRect().top - offset) : 0;
}
let storySettling = false, storyMark = null, storyEpoch = 0;
function storyGo(i, smooth) {
  const my = ++storyEpoch;
  const go = b => window.scrollTo({ top: i < 0 ? 0 : storyTop(i), behavior: b });
  if (smooth && !paReduce()) { storySettling = false; go('smooth'); return; }
  go('auto');
  /* the page is still laying out when we arrive: keep the target in place until the reader moves */
  storySettling = true;
  let moved = false;
  const stop = () => { moved = true; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, stop, { once: true, passive: true }));
  [60, 250, 600, 1200].forEach(ms => setTimeout(() => { if (!moved && my === storyEpoch) go('auto'); }, ms));
  setTimeout(() => { if (my === storyEpoch) { storySettling = false; storyMark?.(); } }, 1400);
}

function bindChapterArticle() {
  paCleanups.splice(0).forEach(f => { try { f(); } catch (e) { /* ignore */ } });
  articleRevealObserver?.disconnect();
  const root = document.querySelector('.chapterStory');
  if (!root) return;
  const chapterNav = root.querySelector('.pc-nav');
  if (chapterNav) root.prepend(chapterNav);
  storySettling = true;
  if ('IntersectionObserver' in window) {
    root.classList.add('motionReady');
    articleRevealObserver = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('inView'); articleRevealObserver.unobserve(e.target); }
    }), { threshold: .08 });
    root.querySelectorAll('.reveal').forEach(e => articleRevealObserver.observe(e));
  }
  paBindProgress(root);
  root.querySelectorAll('.placeArticle').forEach(bindPlace);

  /* left-hand postcard edges: show where you are, and take you there */
  const tabs = [...root.querySelectorAll('.pc-tab')];
  const arts = [...root.querySelectorAll('.placeArticle')];
  let queued = false;
  const mark = () => {
    queued = false;
    if (!paAlive(root)) return;
    let cur = -1;
    arts.forEach((a, i) => { if (a.getBoundingClientRect().top <= innerHeight * .45) cur = i; });
    tabs.forEach((t, i) => t.classList.toggle('is-active', i === cur));
    root.style.setProperty('--ac', getComputedStyle(arts[Math.max(cur, 0)]).getPropertyValue('--ac'));
    const slug = cur < 0 ? 'intro' : articlePlaceSlugs[cur];
    if (!storySettling && location.hash !== '#place-' + slug) history.replaceState(history.state, '', '#place-' + slug);
  };
  paOn(window, 'scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  storyMark = mark;
  tabs.forEach((t, i) => paOn(t, 'click', e => { e.preventDefault(); storyGo(i, true); }));
  mark();
  if (location.hash === '#place-intro') storyDeal(root);
}

function paBindProgress(article) {
  const bar = article.querySelector('.pa-progress i');
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--pp', max > 0 ? paClamp(scrollY / max).toFixed(4) : 0);
  };
  paOn(window, 'scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  paOn(window, 'resize', update);
  update();
}

/* Senso-ji: scrolling walks you through the four gates. */
function paBindWalk(article) {
  const sec = article.querySelector('.pa-walk'), pin = sec.querySelector('.pa-walk-pin');
  const layers = [...sec.querySelectorAll('.pa-layer')], copies = [...sec.querySelectorAll('.pa-copy')];
  const buttons = [...sec.querySelectorAll('.pa-walk-nav button')], hint = sec.querySelector('.pa-hint');
  const N = layers.length;
  const compact = window.matchMedia('(max-width: 900px), (max-width: 1200px) and (hover: none) and (pointer: coarse)');
  let active = -1;
  /* Meiji Jingu and Fuji: a dotted route runs through the four pictures with a marker that follows your scroll */
  const wrap = sec.querySelector('.pa-layers'), under = sec.querySelector('.pa-wk-under'), over = sec.querySelector('.pa-wk-over');
  const routePath = under?.querySelector('path'), marker = over?.querySelector('.pa-wk-marker');
  let rLen = 0, lastP = 0, stopLens = null, markerFlip = marker?.firstElementChild, dirX = 1;
  const staged = wrap?.classList.contains('pa-stagemode');
  /* the sticker column reaches the right edge of the screen, wherever the page's column ends */
  const setEdge = () => { const r = pin.getBoundingClientRect(); if (r.width) pin.style.setProperty('--edge', Math.max(0, document.documentElement.clientWidth - r.right).toFixed(1) + 'px'); };
  setEdge(); requestAnimationFrame(setEdge);
  paOn(window, 'resize', setEdge);
  const layoutRoute = () => {
    if (!routePath || compact.matches) return;
    if (staged) {
      rLen = routePath.getTotalLength();
      const st = placeStages[article.dataset.destination];
      stopLens = st.stops.map(q => { let best = 0, bd = 1e9; for (let l = 0; l <= rLen; l += 3) { const a = routePath.getPointAtLength(l), d = (a.x - q.ax) ** 2 + (a.y - q.ay) ** 2; if (d < bd) { bd = d; best = l; } } return best; });
      stopLens[0] = 0; stopLens[N - 1] = rLen;
      setMarker(lastP); return;
    }
    const box = wrap.getBoundingClientRect();
    if (!box.width) return;
    const pts = layers.map(l => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
    [under, over].forEach(sv => { sv.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`); sv.setAttribute('width', box.width); sv.setAttribute('height', box.height); });
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    routePath.setAttribute('d', d);
    rLen = routePath.getTotalLength();
    setMarker(lastP);
  };
  const setMarker = p => {
    lastP = p;
    if (!marker || !rLen) return;
    let l = paClamp(p / (N - 1)) * rLen;
    if (stopLens) { const k = Math.min(N - 2, Math.floor(p)), f = paClamp(p - k); l = stopLens[k] + (stopLens[k + 1] - stopLens[k]) * f; }
    const a = routePath.getPointAtLength(l), b = routePath.getPointAtLength(Math.min(rLen, l + 1));
    const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, lim = Math.abs(ang) > 70 ? Math.sign(ang) * 70 : ang;
    if (Math.abs(b.x - a.x) > .01) dirX = b.x >= a.x ? 1 : -1;
    marker.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${lim.toFixed(1)})`);
    if (markerFlip) markerFlip.style.transform = `scaleX(${dirX})`;
  };
  if (routePath) {
    layers.forEach(l => { if (!l.complete) l.addEventListener('load', layoutRoute, { once: true }); });
    paOn(window, 'resize', layoutRoute);
    requestAnimationFrame(layoutRoute); setTimeout(layoutRoute, 600);
  }
  const setActive = i => {
    if (i === active) return;
    active = i;
    copies.forEach((el, k) => { el.classList.toggle('on', k === i); el.inert = k !== i; });
    buttons.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    layers.forEach((l, k) => l.classList.toggle('is-on', k === i));
  };
  sec.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => goTo(active + 1)));

  const scrollable = () => sec.offsetHeight - innerHeight;
  function goTo(i) {
    i = paClamp(i, 0, N - 1);
    if (compact.matches) { copies[i]?.scrollIntoView({ block: 'start', behavior: paReduce() ? 'auto' : 'smooth' }); return; }
    if (sec.classList.contains('pa-static')) { setActive(i); return; }
    const top = scrollY + sec.getBoundingClientRect().top;
    window.scrollTo({ top: top + (i / (N - 1)) * scrollable() * .92 + (i ? 2 : 0), behavior: paReduce() ? 'auto' : 'smooth' });
  }
  buttons.forEach((b, i) => b.addEventListener('click', () => goTo(i)));

  /* Each gate holds still for a while, then you pass through it. */
  const dwell = x => { const k = Math.floor(x), f = x - k; return k + (f < .22 ? 0 : f > .78 ? 1 : paEase((f - .22) / .56)); };
  let queued = false;
  function update() {
    queued = false;
    if (!paAlive(sec)) return;
    const isStatic = compact.matches || paReduce();
    sec.classList.toggle('pa-static', isStatic);
    if (isStatic) {
      layers.forEach(l => { l.style.transform = ''; l.style.opacity = ''; });
      pin.style.setProperty('--hin', '1');
      pin.style.setProperty('--tin', '1');
      hint.classList.add('gone');
      if (compact.matches) {
        active = -1;
        copies.forEach(el => { el.classList.add('on'); el.inert = false; });
        layers.forEach(el => el.classList.add('is-on'));
      } else if (active < 0) setActive(0);
      return;
    }
    const r = sec.getBoundingClientRect();
    const raw = paClamp(-r.top / (scrollable() * .92 || 1));
    const p = dwell(raw * (N - 1));
    pin.style.setProperty('--p', p.toFixed(3));
    /* entrance: the heading comes up with the stickers; the words follow once the heading has arrived */
    const h = innerHeight;
    /* nothing on the left until the stickers are half way up the screen; then the heading slides up, then the words */
    pin.style.setProperty('--hin', paEase(paClamp((h * .5 - r.top) / (h * .3))).toFixed(3));
    pin.style.setProperty('--tin', paEase(paClamp((h * .22 - r.top) / (h * .27))).toFixed(3));
    setMarker(p);
    hint.classList.toggle('gone', raw > .02);
    setActive(Math.round(p));
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  paOn(window, 'scroll', queue, { passive: true });
  paOn(window, 'resize', queue);
  paOn(compact, 'change', queue);
  update();
}

/* A road to walk along: sticker stops, a trail, a traveller, and the book's text. */
function paBindStage(article, n) {
  const sec = article.querySelector('.pa-route'), s = placeStages[n];
  const path = sec.querySelector('.pa-route-path'), mask = sec.querySelector('.pa-mask-path');
  const marker = sec.querySelector('.pa-marker'), flip = marker.firstElementChild;
  const buttons = [...sec.querySelectorAll('.pa-stop')], copies = [...sec.querySelectorAll('.pa-copy')];
  const total = path.getTotalLength();

  /* Where along the path each sticker's stop sits. */
  const at = s.stops.map(st => {
    let best = 0, bd = 1e9;
    for (let l = 0; l <= total; l += total / 400) {
      const p = path.getPointAtLength(l), d = (p.x - st.ax) ** 2 + (p.y - st.ay) ** 2;
      if (d < bd) { bd = d; best = l; }
    }
    return best;
  });

  let cur = 0, active = -1, raf = 0, dir = 1;
  const place = l => {
    cur = l;
    const p = path.getPointAtLength(l), q = path.getPointAtLength(Math.min(total, l + 1));
    const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    const a = Math.abs(ang) > 70 ? Math.sign(ang) * 70 : ang;
    marker.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(n === 2 ? 0 : a).toFixed(1)})`);
    flip.style.transform = `scaleX(${dir})`;
    mask.style.strokeDasharray = `${Math.max(.01, l)} ${total + 40}`;
  };
  function go(to, instant) {
    cancelAnimationFrame(raf);
    const from = cur, dist = Math.abs(to - from);
    dir = to >= from ? 1 : -1;
    if (instant || paReduce() || dist < 1) { place(to); return; }
    const dur = paClamp(dist * 3.4, 800, 2400), t0 = performance.now();
    const step = now => {
      const k = paClamp((now - t0) / dur);
      place(paLerp(from, to, paEase(k)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function show(i, instant) {
    if (i === active) return;
    active = i;
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    copies.forEach((el, k) => { el.classList.toggle('on', k === i); el.inert = k !== i; });
    go(at[i], instant);
  }
  buttons.forEach((b, i) => b.addEventListener('click', () => show(i)));
  sec.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => show(Math.min(buttons.length - 1, active + 1))));
  paCleanups.push(() => cancelAnimationFrame(raf));
  show(0, true);
}

/* Meiji Jingu: dappled light that follows you, then a lens for the small things. */
function paBindKomorebi(article) {
  const box = article.querySelector('.pa-komo-fig .pa-media');
  if (!box) return;
  const komo = box.querySelector('.pa-komo');
  paOn(box, 'pointermove', e => {
    const r = box.getBoundingClientRect();
    komo.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    komo.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  });
}
function paBindLoupe(article) {
  const box = article.querySelector('.pa-loupe-box');
  if (!box) return;
  const img = box.querySelector('img'), lens = box.querySelector('.pa-lens'), size = 190, zoom = 2.6;
  const src = () => img.currentSrc || img.src;
  paOn(box, 'pointermove', e => {
    const r = img.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) { lens.classList.remove('on'); return; }
    lens.style.backgroundImage = `url("${src()}")`;
    lens.style.backgroundSize = `${r.width * zoom}px ${r.height * zoom}px`;
    lens.style.backgroundPosition = `${-(x * zoom - size / 2)}px ${-(y * zoom - size / 2)}px`;
    lens.style.left = x + 'px'; lens.style.top = y + 'px';
    lens.classList.add('on');
  });
  paOn(box, 'pointerleave', () => lens.classList.remove('on'));
}

/* Senso-ji: the incense burner in front of the main hall. */
function paBindIncense(article) {
  const hall = article.querySelector('.pa-hall'), btn = hall.querySelector('.pa-incense'), smoke = hall.querySelector('.pa-smoke');
  const puff = () => {
    const i = document.createElement('i');
    i.style.setProperty('--dx', (Math.random() * 120 - 60).toFixed(0) + 'px');
    i.style.setProperty('--s', (.8 + Math.random() * 1).toFixed(2));
    i.style.setProperty('--d', (3.6 + Math.random() * 1.8).toFixed(1) + 's');
    smoke.appendChild(i);
    setTimeout(() => i.remove(), 5600);
  };
  let timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; };
  btn.addEventListener('click', () => { for (let k = 0; k < 9; k++) setTimeout(puff, k * 130); });
  btn.addEventListener('pointerenter', () => { if (!paReduce() && !timer) timer = setInterval(puff, 420); });
  btn.addEventListener('pointerleave', stop);
  paCleanups.push(stop);
}

/* Shibuya: people wait, the signal changes, everyone crosses. */
function paBindCrowd(article) {
  const sec = article.querySelector('.pa-route'), stage = sec.querySelector('.pa-stage'), s = placeStages[2];
  const svg = stage.querySelector('svg.pa-map'), ns = 'http://www.w3.org/2000/svg';
  const peopleG = svg.querySelector('.pa-people'), carsG = svg.querySelector('.pa-cars');
  const signal = stage.querySelector('[data-signal]');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const spot = z => [rnd(s.zones[z][0], s.zones[z][0] + s.zones[z][2]), rnd(s.zones[z][1], s.zones[z][1] + s.zones[z][3])];
  const tones = ['#1f2a44', '#c9374f', '#6b7a99', '#e0a23b', '#3b6f6a', '#8a5a7a', '#454545'];
  const make = (tag, attrs) => { const el = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); return el; };

  const people = Array.from({ length: 52 }, (_, i) => {
    const z = i % 4, [x, y] = spot(z);
    const el = make('circle', { r: rnd(3.4, 4.8).toFixed(1), fill: tones[i % tones.length], opacity: .9 });
    peopleG.appendChild(el);
    return { el, z, x, y, sx: x, sy: y, tx: x, ty: y, delay: 0, dur: 4, seed: rnd(0, 6.28) };
  });
  const carColors = ['#ffffff', '#2b2b2b', '#e9bf3a', '#c9374f', '#ffffff'];
  const lanes = [ // [horizontal?, fixed coordinate, direction]
    [1, 257, 1], [1, 321, -1], [0, 380, 1], [0, 618, -1]
  ];
  const cars = [];
  lanes.forEach(([h, c, d], li) => {
    for (let k = 0; k < 2; k++) {
      const w = h ? 40 : 20, hh = h ? 20 : 40;
      const el = make('rect', { width: w, height: hh, rx: 5, fill: carColors[(li + k) % carColors.length], stroke: '#bdb9b0', 'stroke-width': 1.2 });
      carsG.appendChild(el);
      cars.push({ el, h, c, d, w, hh, delay: 0, on: false });
    }
  });

  let phase = 'red', t0 = performance.now(), phaseLen = 5200;
  const setSignal = () => { signal.dataset.state = phase; };
  function enter(p, now) {
    phase = p; t0 = now; setSignal();
    if (p === 'green') {
      phaseLen = 7600;
      cars.forEach(c => { c.on = false; c.el.style.opacity = 0; });
      people.forEach(q => {
        let z2; do { z2 = Math.floor(Math.random() * 4); } while (z2 === q.z);
        const [tx, ty] = spot(z2);
        Object.assign(q, { sx: q.x, sy: q.y, tx, ty, z: z2, delay: rnd(0, 1.8) * 1000, dur: rnd(3.4, 5) * 1000 });
      });
    } else {
      phaseLen = 5600;
      cars.forEach((c, i) => { c.on = true; c.delay = rnd(0, 1.5) * 1000 + (i % 2) * 1300; c.el.style.opacity = 1; });
    }
  }
  enter('red', t0);
  const toggle = () => enter(phase === 'red' ? 'green' : 'red', performance.now());
  signal.addEventListener('click', toggle);

  paLoop(stage, (dt, now) => {
    const el = now - t0;
    if (el > phaseLen) { enter(phase === 'red' ? 'green' : 'red', now); return; }
    if (phase === 'green') {
      people.forEach(q => {
        const k = paClamp((el - q.delay) / q.dur), e = paEase(k);
        q.x = paLerp(q.sx, q.tx, e); q.y = paLerp(q.sy, q.ty, e);
        const wob = k > 0 && k < 1 ? Math.sin(k * 14 + q.seed) * 1.8 : 0;
        q.el.setAttribute('cx', (q.x + wob).toFixed(1)); q.el.setAttribute('cy', (q.y + wob * .6).toFixed(1));
      });
    } else {
      people.forEach(q => {
        q.el.setAttribute('cx', (q.x + Math.sin(now / 900 + q.seed) * .7).toFixed(1));
        q.el.setAttribute('cy', (q.y + Math.cos(now / 1100 + q.seed) * .5).toFixed(1));
      });
      cars.forEach(c => {
        if (!c.on) return;
        const k = (el - c.delay) / 3600;
        if (k < 0 || k > 1) { c.el.style.opacity = k > 1 ? 0 : 1; if (k < 0) { c.el.setAttribute('x', -200); c.el.setAttribute('y', -200); } return; }
        const span = 1000 + 120, pos = c.d > 0 ? -60 + k * span : 1060 - k * span;
        if (c.h) { c.el.setAttribute('x', pos - c.w / 2); c.el.setAttribute('y', c.c - c.hh / 2); }
        else { const vp = c.d > 0 ? -60 + k * 680 : 620 - k * 680; c.el.setAttribute('x', c.c - c.w / 2); c.el.setAttribute('y', vp); }
      });
    }
  });
}

/* Shibuya: the same view as the evening comes in. */
function paBindDusk(article) {
  const fig = article.querySelector('.pa-dusk');
  if (!fig) return;
  const sec = fig.closest('.pa-fs-hold') || fig;
  /* reading down the closing carries the view from daylight into evening */
  const apply = t => {
    const b = paLerp(1, .6, t), sat = paLerp(1, 1.2, t), glow = t * .7;
    fig.style.setProperty('--b', b.toFixed(3));
    fig.style.setProperty('--s', sat.toFixed(3));
    fig.style.setProperty('--glow', glow.toFixed(3));
    fig.style.setProperty('--tint', '0');
    fig.style.setProperty('--t', t.toFixed(3));
  };
  let queued = false;
  const update = () => {
    queued = false;
    if (!paAlive(fig)) return;
    const r = sec.getBoundingClientRect(), h = innerHeight;
    /* true colours while the photograph arrives; it deepens as the text goes by */
    apply(paClamp((-r.top) / Math.max(1, r.height - h)));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  paOn(window, 'scroll', queue, { passive: true });
  paOn(window, 'resize', queue);
  update();
}

/* Mount Fuji: clouds that leave when you wait, ripples where you touch. */
function paBindFuji(article) {
  const media = article.querySelector('.pa-fuji-media');
  if (!media) return;
  const water = media.querySelector('.pa-water'), wait = media.querySelector('.pa-wait');
  let clear = paReduce() ? 1 : 0, last = performance.now();
  const apply = () => {
    media.style.setProperty('--clear', clear.toFixed(3));
    wait.style.opacity = clear < .08 ? 0 : clear > .96 ? 0 : 1;
    media.classList.toggle('is-clear', clear > .96);
  };
  const nudge = () => { last = performance.now(); clear = Math.max(0, clear - .018); };
  paOn(media, 'pointermove', nudge);
  paLoop(media, (dt, now) => {
    if (now - last > 900) clear = Math.min(1, clear + dt / 5200);
    else clear = Math.max(0, clear - dt / 14000);
    apply();
  });
  apply();

  const ripple = (px, py) => {
    const r = document.createElement('span');
    r.className = 'pa-ripple';
    r.style.left = px + '%'; r.style.top = py + '%';
    r.innerHTML = '<i></i><i></i><i></i>';
    media.appendChild(r);
    setTimeout(() => r.remove(), 3800);
  };
  water.addEventListener('click', e => {
    const r = media.getBoundingClientRect();
    ripple(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    last = performance.now();
  });
  /* A fishing boat now and then gives the lake a reason to ripple. */
  const boat = setInterval(() => { if (paAlive(media) && !paReduce()) ripple(46 + Math.random() * 3, 72 + Math.random() * 2); }, 6500);
  paCleanups.push(() => clearInterval(boat));
}

/* Mount Fuji: the notebook the text asks you to keep. */
function paBindNotebook(article) {
  const nb = article.querySelector('.pa-nb');
  if (!nb) return;
  const ta = nb.querySelector('textarea'), cv = nb.querySelector('canvas'), ctx = cv.getContext('2d');
  const hint = nb.querySelector('.pa-nb-hint'), KEY = 'tokyo-beyond-fuji-notebook';
  let color = '#2f3a35', drawing = false, last = null, store = {}, timer = 0, dirty = false;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage may be unavailable */ } };
  store = read();
  if (store.t) ta.value = store.t;
  if (store.d) {
    const im = new Image();
    im.onload = () => { ctx.drawImage(im, 0, 0, cv.width, cv.height); hint.classList.add('gone'); };
    im.src = store.d;
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.4;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  const save = () => { clearTimeout(timer); timer = setTimeout(() => { store = { t: ta.value, d: dirty ? cv.toDataURL('image/png') : store.d }; if (dirty && isBlank()) delete store.d; write(); }, 350); };
  const isBlank = () => !ctx.getImageData(0, 0, cv.width, cv.height).data.some((v, i) => i % 4 === 3 && v);
  cv.addEventListener('pointerdown', e => {
    drawing = true; last = pt(e); dirty = true; cv.setPointerCapture(e.pointerId);
    ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(last[0] + .01, last[1] + .01); ctx.stroke();
    hint.classList.add('gone');
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = pt(e);
    ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
    last = p;
  });
  const up = () => { if (drawing) { drawing = false; save(); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  ta.addEventListener('input', save);
  nb.querySelectorAll('.pa-pen').forEach(b => b.addEventListener('click', () => {
    color = b.dataset.c; nb.querySelectorAll('.pa-pen').forEach(x => x.classList.toggle('on', x === b));
  }));
  nb.querySelector('[data-clear]').addEventListener('click', () => {
    ctx.clearRect(0, 0, cv.width, cv.height); dirty = true; hint.classList.remove('gone'); save();
  });
  paCleanups.push(() => clearTimeout(timer));
}


/* Opening of chapter 1: the four index cards themselves lie as a loose 2×2 stack over the text area (already in place on
   arrival, text hidden). After ~3 s they slide back to the index; only then does the text appear. The real tabs are animated
   (transform only), so there is no hand-over at the end. */
function storyDeal(root) {
  const tabs = [...root.querySelectorAll('.pc-tab')], zone = root.querySelector('.si-text');
  if (window.matchMedia('(max-width: 900px), (max-width: 1200px) and (hover: none) and (pointer: coarse)').matches || paReduce() || tabs.length < 4 || !zone || !('animate' in Element.prototype)) return;
  const z = zone.getBoundingClientRect();
  const cx = z.left + z.width / 2, cy = z.top + z.height / 2, S = Math.min(1.35, (innerHeight - 220) / 430);
  const rot = [-4, 3.5, 3, -3.5], ox = [-1, 1, -1, 1], oy = [-1, -1, 1, 1];
  const W = tabs[0].offsetWidth, H = tabs[0].offsetHeight;
  root.classList.add('dealing');
  const pose = tabs.map((t, n) => {
    t.style.transition = 'none';
    const natural = getComputedStyle(t).transform;           /* rotate(var(--r)) at rest */
    const r = parseFloat(getComputedStyle(t).getPropertyValue('--r')) || 0;
    t.style.transform = 'none';
    const b = t.getBoundingClientRect();                     /* natural box, origin = right-centre */
    const Ox = b.right, Oy = b.top + H / 2, th = rot[n] * Math.PI / 180;
    const Px = cx + ox[n] * W * S * .47, Py = cy + oy[n] * H * S * .47;
    const dx = Px - (Ox - Math.cos(th) * S * W / 2), dy = Py - (Oy - Math.sin(th) * S * W / 2);
    const start = `translate(${dx}px,${dy}px) rotate(${rot[n]}deg) scale(${S})`;
    t.style.transform = start;
    return { start, end: `translate(0px,0px) rotate(${r}deg) scale(1)` };
  });
  let phase = 0, hold, anims = [];
  const done = () => {
    if (phase === 3) return;
    phase = 3; clearTimeout(hold);
    anims.forEach(a => a.cancel());
    tabs.forEach(t => { t.style.transform = ''; t.style.transition = ''; });
    root.classList.remove('dealing');
    ['wheel', 'keydown', 'touchmove', 'click'].forEach(t => removeEventListener(t, skip, true));
  };
  const retreat = () => {
    if (phase !== 0) return;
    phase = 1;
    tabs.forEach((t, n) => anims.push(t.animate([{ transform: pose[n].start }, { transform: pose[n].end }],
      { duration: 1100, delay: n * 90, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'forwards' })));
    anims[3].finished.then(done).catch(() => {});
  };
  const skip = e => { if (e.cancelable) e.preventDefault(); if (e.type === 'click') e.stopPropagation(); if (phase === 0) retreat(); };
  ['wheel', 'keydown', 'touchmove', 'click'].forEach(t => addEventListener(t, skip, { capture: true, passive: false }));
  paCleanups.push(done);
  hold = setTimeout(retreat, 3200);
}
