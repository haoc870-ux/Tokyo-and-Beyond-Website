/* Chapters 2–5 as long reading pages. Same type system and reading frame as chapter 1,
   but plain editorial layouts (no postcards). Routes: #read-2 … #read-5. */
const cpImg = id => 'img/' + (/\.(?:webp|png|jpe?g)$/i.test(id) ? id : id + '.webp');
const cpDim = id => IMG_DIMS[id] ? ` width="${IMG_DIMS[id][0]}" height="${IMG_DIMS[id][1]}"` : '';
const cpFig = ([id, jp, en, shape], cls = '') =>
  `<figure class="cp-fig cp-r ${shape ? 'cp-' + shape : ''} ${cls}" data-par><img src="${cpImg(id)}"${cpDim(id)} alt="${paEsc(en || jp)}" loading="lazy" decoding="async">${jp || en ? `<figcaption>${jp ? `<span lang="ja">${jp}</span> ` : ''}${paEsc(en || '')}</figcaption>` : ''}</figure>`;
const cpNote = lines => `<ul class="cp-note cp-r">${lines.map((t, i) => `<li style="--i:${i}">${t}</li>`).join('')}</ul>`;
const cpHead = (jp, en, tag = 'h2') => `<div class="sectionHeading cp-r"><p lang="ja">${jp}</p><${tag}>${en}</${tag}></div>`;

function cpIntro(c) {
  const hero = c.figB;
  const words = `<div class="si-text">${c.introTitle === false ? '' : `<h2>${c.introTitle || c.title}</h2>`}${paParas(c.paras)}</div>
    <div class="si-title" aria-hidden="true">${c.ghost ? `<span class="si-ghost">${c.ghost[0]}<br>${c.ghost[1]}</span>` : ''}<span class="si-jp" lang="ja">${c.jp}</span></div>`;
  return `<section class="storyIntro cp-intro${hero ? ' cp-intro-photo' : ''}" id="cp-intro" data-nav="intro">
    ${hero ? `<div class="cp-intro-stage"><figure class="cp-intro-fig" aria-hidden="true"><img src="${cpImg(hero[0])}" alt="" loading="eager" decoding="async"></figure>${words}</div>` : words}
  </section>${c.note ? `<section class="storyPause" aria-label="${c.note}"><p class="cp-r">${c.note}</p></section>` : ''}`;
}

/* 2 — Fuji through the seasons */
function cpFujiIntro(c) {
  const seasons = Object.fromEntries(c.seasons.map(s => [s.k, s]));
  const photograph = (key, repeat = false) => {
    const s = seasons[key];
    return `<a class="fuji-flow-photo fuji-flow-${key}" href="#cp-${key}" data-go="cp-${key}" aria-label="${paEsc(s.mark + ' · ' + s.title)}"${repeat ? ' aria-hidden="true" tabindex="-1"' : ''}>
      <img src="${cpImg(s.photo)}"${cpDim(s.photo)} alt="${paEsc(s.photoEN)}" loading="eager" decoding="sync" draggable="false">
      <span class="fuji-flow-caption"><span lang="ja">${s.mark}</span> ${paEsc(s.title)}</span>
    </a>`;
  };
  /* The opening stays in place. Only the two photographic columns move, with
     the introduction between autumn and the returning winter photograph. */
  return `<section class="fuji-flow" id="cp-intro" data-nav="intro" aria-labelledby="fuji-flow-title">
    <div class="storyIntro fuji-flow-pin">
      <div class="fuji-flow-window"><div class="fuji-flow-track">
        <div class="fuji-flow-column">
          ${photograph('spring')}${photograph('summer')}${photograph('spring', true)}${photograph('summer', true)}
        </div>
        <div class="fuji-flow-column">
          ${photograph('winter')}${photograph('autumn')}
          <div class="fuji-flow-copy">${paParas(c.paras)}</div>
          ${photograph('winter', true)}${photograph('autumn', true)}
        </div>
      </div></div>
      <div class="si-title"><span class="si-ghost" aria-hidden="true">${c.ghost[0]}<br>${c.ghost[1]}</span><h1 class="si-jp" id="fuji-flow-title" lang="ja">${c.jp}</h1></div>
    </div>
  </section>`;
}

function cpBindFujiFlow(root) {
  const flow = root.querySelector('.fuji-flow');
  if (!flow) return;
  const pane = flow.querySelector('.fuji-flow-window');
  const track = flow.querySelector('.fuji-flow-track');
  const copy = flow.querySelector('.fuji-flow-copy');
  const header = document.querySelector('.masthead');
  let distance = 0, headerHeight = 68, frame = 0, position = 0;
  const update = () => {
    frame = 0;
    if (!paAlive(flow)) return;
    const rect = flow.getBoundingClientRect();
    position = Math.max(0, Math.min(distance, headerHeight - rect.top));
    track.style.transform = position ? `translateY(${-position}px)` : 'none';
    flow.classList.toggle('is-active', rect.bottom > headerHeight && rect.top <= headerHeight + 1);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  const measure = () => {
    if (!paAlive(flow)) return;
    headerHeight = header.offsetHeight;
    flow.style.setProperty('--fuji-header', headerHeight + 'px');
    flow.classList.add('fuji-ready');
    /* Keep the opening pinned through the entire returning set of four photos.
       Release only once the final photograph's bottom reaches the window. */
    distance = Math.max(0, Math.ceil(track.getBoundingClientRect().height - pane.clientHeight));
    flow.style.setProperty('--fuji-travel', distance + 'px');
    update();
  };
  paOn(window, 'scroll', queue, { passive: true });
  paOn(window, 'resize', measure);
  /* Keyboard focus reveals an off-screen original photograph within the same
     document scroll sequence; the clipped window must not scroll independently. */
  paOn(pane, 'focusin', e => {
    const photo = e.target.closest('.fuji-flow-photo');
    if (!photo || !photo.matches(':focus-visible')) return;
    const cardTop = photo.getBoundingClientRect().top - track.getBoundingClientRect().top;
    const next = Math.max(0, Math.min(distance, cardTop - pane.clientHeight * .12));
    pane.scrollTop = 0;
    window.scrollTo({ top: scrollY + flow.getBoundingClientRect().top - headerHeight + next, behavior: 'instant' });
    update();
  });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    observer.observe(copy);
    paCleanups.push(() => observer.disconnect());
  }
  paCleanups.push(() => { cancelAnimationFrame(frame); flow.classList.remove('is-active'); });
  measure();
}

function cpSeasons(c) {
  return c.seasons.map((s, i) => `<section class="cp-sec cp-season ${i % 2 ? 'flip' : ''}" id="cp-${s.k}" data-nav="${i}" style="--tint:${s.tint}"><div class="cp-season-in">
    <div class="cp-season-art">
      <figure class="cp-fig cp-r cp-photo" data-par="-.05"><img src="${cpImg(s.photo)}"${cpDim(s.photo)} alt="${paEsc(s.photoEN)}" loading="lazy" decoding="async"><figcaption><span lang="ja">${s.photoJP}</span> ${paEsc(s.photoEN)}</figcaption></figure>
      <figure class="cp-map cp-r" data-par=".07"><img src="${cpImg(s.map)}"${cpDim(s.map)} alt="" loading="lazy" decoding="async"><figcaption>${s.labels.map(l => `<span>${l}</span>`).join('')}</figcaption></figure>
    </div>
    <div class="cp-season-text">
      <span class="cp-mark cp-r" lang="ja">${s.mark}</span>
      <div class="sectionHeading cp-r"><h2>${s.title}</h2></div>
      <p class="cp-r">${s.text}</p>
    </div>
  </div></section>`).join('');
}

/* 3 — Local culture */
function cpCulture(c) {
  const strip = `<nav class="cp-banners cp-r" aria-label="Four experiences">${c.experiences.map((e, i) =>
    `<a href="#cp-${e.k}" data-go="cp-${e.k}" style="--i:${i}"><img src="${cpImg(e.banner)}" alt="" loading="lazy" decoding="async"><span lang="ja">${e.jp}</span><b>${e.tab}</b></a>`).join('')}</nav>`;
  /* the same photograph is never shown twice on a page (a banner and a figure can be one picture) */
  const alias = { '50-0': 'c3-banner-kimono', 'c3-fireworks-couple': 'c3-banner-fireworks' };
  const canon = id => alias[id] || id;
  const secs = c.experiences.map((e, i) => {
    const openId = { fortune: 'c3-fortune-pair-hq.png', tea: 'c3-tearoom-hq.png', fireworks: 'c3-fireworks-couple' }[e.k] || e.banner;
    const openPos = { fortune: '50% 67%', tea: '50% 60%', fireworks: '50% 55%' }[e.k] || '50% 50%';
    const seen = new Set([canon(e.banner), canon(openId)]);
    const fresh = f => { if (!f || seen.has(canon(f[0]))) return null; seen.add(canon(f[0])); return f; };
    const lead = fresh(e.leadFig);
    return `<section class="cp-sec cp-exp" id="cp-${e.k}" data-nav="${i}">
    <div class="cp-open"><div class="cp-open-in">
      <div class="cp-open-words"><span class="cp-open-jp" lang="ja">${e.jp}</span><h2 class="cp-open-en">${e.en}</h2></div>
      <figure class="cp-open-img"><img src="${cpImg({ fortune: 'c3-fortune-pair-hq.png', tea: 'c3-tearoom-hq.png', fireworks: 'c3-open-fireworks' }[e.k] || openId)}" alt="" decoding="async" style="object-position:${openPos}"></figure>
    </div></div>
    <div class="cp-exp-lead ${i % 2 ? 'flip' : ''} ${lead ? '' : 'solo'}">
      <div class="cp-text"><p class="cp-r">${e.lead}</p>${e.lead2 ? `<p class="cp-r">${e.lead2}</p>` : ''}</div>
      ${lead ? cpFig(lead) : ''}
    </div>
    ${e.parts.map((pt, j) => {
      const figs = [fresh(pt.fig), fresh(pt.fig2), fresh(pt.fig3)].filter(Boolean);
      const heading = cpHead(pt.jp, pt.en, 'h3');
      const paragraphs = pt.paras.map(t => `<p class="cp-r">${t}</p>`).join('');
      if (pt.layout === 'combination') {
        return `<div class="cp-part cp-part--combination">
          ${cpFig(figs[0], 'cp-primary')}
          <div class="cp-text">${heading}${paragraphs}
            <div class="cp-detail-pair">${figs.slice(1).map(f => cpFig(f)).join('')}</div>
          </div>
        </div>`;
      }
      if (pt.layout === 'layers') {
        return `<div class="cp-part cp-part--layers">${heading}
          ${cpFig(figs[0], 'cp-primary')}
          <div class="cp-text">${paragraphs}</div>
        </div>`;
      }
      if (pt.layout === 'street') {
        return `<div class="cp-part cp-part--street">
          ${cpFig(figs[0], 'cp-primary')}
          <div class="cp-text">${heading}${paragraphs}
            <div class="cp-street-aside">${cpFig(figs[1])}${pt.note ? cpNote(pt.note) : ''}</div>
          </div>
        </div>`;
      }
      return `<div class="cp-part ${(i + j) % 2 ? '' : 'flip'} ${figs.length ? '' : 'solo'}">
      <div class="cp-text">${heading}${paragraphs}${pt.note ? cpNote(pt.note) : ''}</div>
      ${figs.length ? `<div class="cp-figs">${figs.map((f, k) => cpFig(f, k ? 'cp-second' : '')).join('')}</div>` : ''}
    </div>`; }).join('')}
  </section>`; }).join('');
  return strip + secs;
}

/* 4 — Long sleeves */
function cpSleevesIntro(c) {
  return `<section class="sleeve-opening" id="cp-intro" data-nav="intro" aria-labelledby="sleeve-opening-title">
    <div class="storyIntro sleeve-opening-pin">
      <div class="sleeve-opening-window">
        <figure class="sleeve-opening-photo"><img src="${cpImg('c4-furisode')}"${cpDim('c4-furisode')} alt="Ivory furisode with long sleeves and delicate floral embroidery" loading="eager" decoding="sync" draggable="false"></figure>
        <div class="sleeve-opening-copy">${paParas(c.paras)}</div>
      </div>
      <div class="si-title"><span class="si-ghost" aria-hidden="true">${c.ghost[0]}<br>${c.ghost[1]}</span><h1 class="si-jp" id="sleeve-opening-title" lang="ja">${c.jp}</h1></div>
    </div>
  </section>`;
}

function cpBindSleevesIntro(root) {
  const opening = root.querySelector('.sleeve-opening');
  if (!opening) return;
  const pane = opening.querySelector('.sleeve-opening-window');
  const photo = opening.querySelector('.sleeve-opening-photo');
  const copy = opening.querySelector('.sleeve-opening-copy');
  const header = document.querySelector('.masthead');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, headerHeight = 68, travel = 0, moveDistance = 1;
  let startX = 0, endX = 0, photoWidth = 0, copyStart = 0, copyEnd = 0, isStatic = false;
  const update = () => {
    frame = 0;
    if (!paAlive(opening)) return;
    const rect = opening.getBoundingClientRect();
    const position = Math.max(0, Math.min(travel, headerHeight - rect.top));
    const progress = Math.min(1, position / moveDistance);
    if (!isStatic) {
      /* Only translations change during scroll. The full photograph keeps its
         size, and its right half remains once the left half leaves the window. */
      photo.style.transform = `translate(${startX + (endX - startX) * progress}px, -50%)`;
      copy.style.transform = `translate(${copyStart + (copyEnd - copyStart) * progress}px, -50%)`;
    }
    opening.classList.toggle('is-active', !isStatic && rect.bottom > headerHeight && rect.top <= headerHeight + 1);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  const measure = () => {
    if (!paAlive(opening)) return;
    headerHeight = header.offsetHeight;
    opening.style.setProperty('--sleeve-header', headerHeight + 'px');
    const width = pane.getBoundingClientRect().width;
    isStatic = reduced.matches || width < 360;
    opening.classList.toggle('sleeve-static', isStatic);
    opening.classList.add('sleeve-ready');
    if (isStatic) {
      photo.style.removeProperty('transform');
      photo.style.removeProperty('width');
      copy.style.removeProperty('transform');
      copy.style.removeProperty('width');
      travel = 0;
    } else {
      const height = pane.getBoundingClientRect().height;
      const gap = Math.min(32, Math.max(20, width * .04));
      /* Reserve a readable column beside the half photograph, including on
         smaller desktop windows. Keep the original image proportions. */
      /* The furisode photograph sits on white, so it can run a little taller than the window.
         When it slides left, its right half ends flush with the screen's left edge. */
      const paneLeft = pane.getBoundingClientRect().left;
      photoWidth = Math.min(height * 1.3 * 1083 / 1453, width * 1.3, 2 * (width + paneLeft - gap - 240));
      /* Font loading and short desktop windows must not clip the introduction.
         Give the text more room by reducing the photo before measuring travel. */
      for (let attempt = 0; attempt < 8; attempt++) {
        copyEnd = photoWidth / 2 - paneLeft + gap;
        copy.style.width = (width - copyEnd) + 'px';
        if (copy.getBoundingClientRect().height <= height - 24) break;
        photoWidth *= .85;
      }
      startX = (width - photoWidth) / 2;
      endX = -paneLeft - photoWidth / 2;
      copyStart = width + gap;
      copyEnd = photoWidth / 2 - paneLeft + gap;
      photo.style.width = photoWidth + 'px';
      copy.style.width = (width - copyEnd) + 'px';
      moveDistance = Math.max(height * .85, width * .9);
      /* A short stationary reading interval follows the completed reveal. */
      travel = Math.ceil(moveDistance + innerHeight * .35);
    }
    opening.style.setProperty('--sleeve-travel', travel + 'px');
    update();
  };
  paOn(window, 'scroll', queue, { passive: true });
  paOn(window, 'resize', measure);
  paOn(reduced, 'change', measure);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    observer.observe(header);
    observer.observe(copy);
    paCleanups.push(() => observer.disconnect());
  }
  paCleanups.push(() => { cancelAnimationFrame(frame); opening.classList.remove('is-active'); });
  measure();
}

function cpSleeves(c) {
  const byEn = Object.fromEntries(c.motifs.map(m => [m.en, m]));
  /* each motif opens with the chapter's section-heading style: Japanese above, large English below */
  const card = m => `<div class="cp-motif cp-r"><div class="sectionHeading"><p lang="ja">${m.kanji}</p><h2>${m.en}</h2></div><img src="${cpImg(m.img)}" alt="${m.en}" loading="lazy" decoding="async"><p>${m.note}</p></div>`;
  return `<section class="cp-sec cp-scene cp-scene-bleed" id="cp-sleeve" data-nav="0">
      <figure class="cp-gimg cp-g1 cp-r" style="transform:translateY(-50%)" data-par=".03"><img src="${cpImg('c4-user-red')}"${cpDim('c4-user-red')} alt="" loading="lazy" decoding="async"></figure>
      <div class="cp-cards side-l">${card(byEn['Crane'])}</div>
    </section>
    <section class="cp-sec cp-scene" id="cp-pine" data-nav="1">
      <figure class="cp-gimg cp-g2 cp-r" data-par="-.03"><img src="${cpImg('c4-user-black')}"${cpDim('c4-user-black')} alt="" loading="lazy" decoding="async"></figure>
      <div class="cp-cards side-r cp-cards-top">${card(byEn['Pine'])}</div>
    </section>
    <section class="cp-sec cp-scene" id="cp-bamboo" data-nav="2">
      <figure class="cp-gimg cp-g3 cp-r" style="transform:translateY(-50%)" data-par=".03"><img src="${cpImg('c4-user-purple')}"${cpDim('c4-user-purple')} alt="" loading="lazy" decoding="async"></figure>
      <div class="cp-cards side-r">${card(byEn['Bamboo'])}${card(byEn['Plum Blossom'])}</div>
    </section>
    <section class="cp-sec cp-wish" id="cp-wish" data-nav="3">
      ${cpHead(c.closing.jp, c.closing.en)}
      <div class="cp-cols">${c.closing.paras.map(t => `<p class="cp-r">${t}</p>`).join('')}</div>
      <div class="cp-wish-gallery cp-r">
        <img class="cp-wg-side" src="${cpImg('c4-other-front')}"${cpDim('c4-other-front')} alt="" loading="lazy" decoding="async">
        <img class="cp-wg-detail" src="${cpImg('c4-other-detail')}"${cpDim('c4-other-detail')} alt="" loading="lazy" decoding="async">
        <img class="cp-wg-side" src="${cpImg('c4-other-back')}"${cpDim('c4-other-back')} alt="" loading="lazy" decoding="async">
      </div>
    </section>`;
}

/* 5 — Reading fortunes */
function cpFortunes(c) {
  return `<section class="cp-sec cp-levels" id="cp-levels" data-nav="0">
      ${cpHead(c.levels.jp, c.levels.en)}
      <div class="cp-levels-grid">
        <ol class="cp-scale">${c.levels.rows.map(([k, e], i) => `<li class="cp-r" style="--i:${i}"><span class="cp-kanji" lang="ja">${k}</span><span>${e}</span></li>`).join('')}</ol>
        <div class="cp-levels-pair">
          ${cpFig(['c5-blank-slip', '白紙のみくじ', 'The Blank Slip'], 'cp-levels-blank')}
          ${cpFig(c.figA, 'cp-levels-fig')}
        </div>
      </div>
    </section>
    <section class="cp-sec cp-details fd" id="cp-details" data-nav="1" style="--n:${c.details.rows.length}">
      <div class="fd-pin">
        <div class="fd-left">
          ${cpHead(c.details.jp, c.details.en)}
          <ol class="fd-list">${c.details.rows.map(([k, e, d], i) => `<li class="cp-r${i ? '' : ' is-on'}" style="--i:${i}"><button type="button" data-fd="${i}"><span class="fd-k" lang="ja">${k}</span><span class="fd-t"><b>${e}</b><span>${d}</span></span></button></li>`).join('')}</ol>
          <p class="cp-note-line cp-r">${c.endNote}</p>
        </div>
        <div class="fd-big" aria-hidden="true">${c.details.rows.map(([k], i) => `<div class="fd-glyph${i ? '' : ' is-on'}" style="--len:${[...k].length}">${[...k].map((ch, j) => `<span style="--j:${j}">${ch}</span>`).join('')}</div>`).join('')}</div>
      </div>
    </section>`;
}

/* 5 — Reading the Details, set like the book: one meaning fills the right of the screen,
   the full list sits on the left, and scrolling turns from one meaning to the next. */
function cpBindDetails(root) {
  const sec = root.querySelector('.fd');
  if (!sec) return;
  const items = [...sec.querySelectorAll('.fd-list li')];
  const glyphs = [...sec.querySelectorAll('.fd-glyph')];
  const n = glyphs.length;
  let cur = 0, frame = 0;
  const set = i => {
    if (i === cur) return;
    glyphs.forEach((g, k) => { g.classList.toggle('is-on', k === i); g.classList.toggle('is-past', k < i); });
    items.forEach((li, k) => li.classList.toggle('is-on', k === i));
    cur = i;
  };
  const range = () => Math.max(1, sec.offsetHeight - innerHeight);
  const update = () => {
    frame = 0;
    if (!paAlive(sec)) return;
    const p = Math.min(.9999, Math.max(0, -sec.getBoundingClientRect().top / range()));
    set(Math.min(n - 1, Math.floor(p * n)));
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  paOn(window, 'scroll', queue, { passive: true });
  paOn(window, 'resize', queue);
  sec.querySelectorAll('[data-fd]').forEach(btn => paOn(btn, 'click', () => {
    const i = +btn.dataset.fd;
    const top = scrollY + sec.getBoundingClientRect().top + range() * (i + .5) / n;
    window.scrollTo({ top, behavior: paReduce() ? 'auto' : 'smooth' });
  }));
  paCleanups.push(() => cancelAnimationFrame(frame));
  update();
}

function cpNavItems(n, c) {
  if (n === 2) return c.seasons.map(s => [s.k, s.mark, s.title]);
  if (n === 3) return c.experiences.map(e => [e.k, e.jp, e.tab]);
  if (n === 4) return [['sleeve', '長い袖', 'The Long Sleeve'], ['pine', '松', 'Pine'], ['bamboo', '竹', 'Bamboo'], ['wish', c.closing.jp, 'Wishes']];
  return [['levels', c.levels.jp, 'Fortune'], ['details', c.details.jp, 'Details']];
}

function renderChapterPage(n) {
  const c = moreChapters[n];
  const body = n === 2 ? cpSeasons(c) : n === 3 ? cpCulture(c) : n === 4 ? cpSleeves(c) : cpFortunes(c);
  const items = cpNavItems(n, c);
  const previousChapter = n === 2 ? '#place-intro' : '#read-' + (n - 1);
  return `<div class="chapterStory chapterPage" data-chapter="${n}" style="--ac:${c.ac};--soft:${c.soft}">
    <div class="pa-progress" aria-hidden="true"><i></i></div>
    ${n === 2 ? cpFujiIntro(c) : n === 4 ? cpSleevesIntro(c) : cpIntro(c)}
    ${body}
    <nav class="cp-nav" aria-label="In this chapter">${n === 2 || n === 3 || n === 4 ? '' : `<a href="#cp-intro" data-go="cp-intro" class="is-active"><i></i><span lang="ja">${c.jp}</span></a>`}${items.map(([k, jp, en]) => `<a href="#cp-${k}" data-go="cp-${k}"><i></i><span lang="ja">${jp}</span><em>${en}</em></a>`).join('')}</nav>
    <nav class="edgeNotes" aria-label="Article navigation"><a class="edgeNote previous" href="${previousChapter}"><span>←</span> Previous<br>chapter</a>${n < 5 ? `<a class="edgeNote next" href="#read-${n + 1}">Next chapter<span>→</span></a>` : ''}</nav>
  </div>`;
}

function bindChapterPage() {
  paCleanups.splice(0).forEach(f => { try { f(); } catch (e) { /* ignore */ } });
  articleRevealObserver?.disconnect();
  const root = document.querySelector('.chapterPage');
  if (!root) return;
  cpBindFujiFlow(root);
  cpBindSleevesIntro(root);
  cpBindDetails(root);
  if ('IntersectionObserver' in window && !paReduce()) {
    root.classList.add('cpReady');
    articleRevealObserver = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); articleRevealObserver.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll('.cp-r').forEach(e => articleRevealObserver.observe(e));
  }
  paBindProgress(root);
  const links = [...root.querySelectorAll('.cp-nav a')];
  const targets = links.map(a => root.querySelector('#' + a.dataset.go));
  const pars = [...root.querySelectorAll('[data-par]')];
  /* only parallax what is near the screen — measuring every figure on every scroll tick made long pages stutter */
  const near = new Set();
  if ('IntersectionObserver' in window) {
    const po = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) near.add(e.target); else near.delete(e.target); }), { rootMargin: '30% 0px' });
    pars.forEach(p => po.observe(p));
    paCleanups.push(() => po.disconnect());
  } else pars.forEach(p => near.add(p));
  const season = [...root.querySelectorAll('.cp-season')];
  const opens = [...root.querySelectorAll('.cp-open')];
  const introPhoto = root.querySelector('.cp-intro-photo');
  const introStage = introPhoto ? introPhoto.querySelector('.cp-intro-stage') : null;
  const nav = root.querySelector('.cp-nav');
  /* each experience slides over the one before it */
  const covers = [...root.querySelectorAll('.cp-exp')];
  const setCovers = () => {
    const hs = covers.map(c => c.offsetHeight);
    covers.forEach((c, i) => { c.style.setProperty('--k', i + 1); c.style.setProperty('--stick', Math.min(0, innerHeight - hs[i]) + 'px'); });
  };
  setCovers();
  paOn(window, 'resize', setCovers);
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(setCovers); covers.forEach(c => ro.observe(c)); paCleanups.push(() => ro.disconnect()); }
  let queued = false;
  const tick = () => {
    queued = false;
    if (!paAlive(root)) return;
    const vh = innerHeight;
    /* read everything first, then write — no layout thrash while scrolling */
    const tops = targets.map(t => (t ? t.getBoundingClientRect().top : 1e9));
    const seasonR = season.map(s => s.getBoundingClientRect());
    const openR = opens.map(o => o.getBoundingClientRect());
    const parV = !paReduce() && near.size ? [...near].map(el => { const r = el.getBoundingClientRect(); return [el, ((r.top + r.height / 2 - vh / 2) * (+el.dataset.par || .04)).toFixed(1) + 'px']; }) : [];
    let cur = -1;
    tops.forEach((t, i) => { if (t <= vh * .5) cur = i; });
    links.forEach((a, i) => a.classList.toggle('is-active', i === cur));
    parV.forEach(([el, v]) => el.style.setProperty('--py', v));
    openR.forEach((r, i) => {
      const inn = opens[i].firstElementChild;
      const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      inn.style.setProperty('--p', prog.toFixed(3));
      inn.style.setProperty('--wo', Math.min(1, Math.max(0, 1 - r.top / (vh * .5))).toFixed(3));
    });
    if (nav) nav.classList.toggle('on-dark', openR.some(r => r.top <= vh * .55 && r.bottom >= vh * .45));
    season.forEach((s, i) => s.classList.toggle('is-here', seasonR[i].top < vh * .55 && seasonR[i].bottom > vh * .45));
    if (introStage && root.dataset.chapter === '5') {
      /* The top bar stays put while the opening is held; the opening sits just under it
         until the photograph has fully appeared. */
      const ir = introPhoto.getBoundingClientRect();
      const hdr = document.querySelector('.masthead')?.offsetHeight || 0;
      introPhoto.style.setProperty('--intro-header', hdr + 'px');
      introPhoto.classList.toggle('is-active', ir.top <= hdr + 1 && ir.bottom > hdr);
      if (!paReduce()) introStage.style.setProperty('--ir', Math.min(1, Math.max(0, (hdr - ir.top) / Math.max(1, ir.height - vh + hdr))).toFixed(3));
    } else if (introStage && !paReduce()) {
      const ir = introPhoto.getBoundingClientRect();
      introStage.style.setProperty('--ir', Math.min(1, Math.max(0, -ir.top / Math.max(1, ir.height - vh))).toFixed(3));
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  paOn(window, 'scroll', queue, { passive: true });
  paOn(window, 'resize', queue);
  root.querySelectorAll('[data-go]').forEach(a => paOn(a, 'click', e => {
    e.preventDefault();
    const t = root.querySelector('#' + a.dataset.go);
    if (t && a.closest('.fuji-flow') && a.matches(':focus-visible')) {
      t.tabIndex = -1;
      t.focus({ preventScroll: true });
    }
    if (t) window.scrollTo({ top: scrollY + t.getBoundingClientRect().top - (a.dataset.go === 'cp-intro' ? 0 : 20), behavior: paReduce() ? 'auto' : 'smooth' });
  }));
  tick();
  /* decode the page's pictures ahead of the reader so nothing pops in mid-scroll */
  const warm = [...root.querySelectorAll('img[loading="lazy"]')].map((im, i) => setTimeout(() => { im.loading = 'eager'; im.decode && im.decode().catch(() => {}); }, 500 + i * 140));
  paCleanups.push(() => warm.forEach(clearTimeout));
}
