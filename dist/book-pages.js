/* Content for the separate, desktop book edition. */
const bookPlaceMeta = [
  { slug: 'senso-ji', name: 'Senso-ji', jp: '浅草寺' },
  { slug: 'meiji-jingu', name: 'Meiji Jingu', jp: '明治神宮' },
  { slug: 'shibuya', name: 'Shibuya', jp: '渋谷' },
  { slug: 'mount-fuji', name: 'Mount Fuji', jp: '富士山' }
];

const bookRouteParagraphGroups = [
  [[0], [1, 2], [3], []],
  [[0], [1, 2], [3], []],
  [[0], [1], [2, 3], [4]],
  [[0, 1], [2], [3], [4]]
];

const bookIntroduction = [
  'Tokyo reveals itself through changes in pace and atmosphere. A temple gate opens onto a busy shopping street; a wooded path creates distance from the surrounding city; a crossing briefly fills with people moving in every direction. Beyond these urban scenes, Mount Fuji offers a wider horizon, shifting attention from small details to the landscape as a whole.',
  'This chapter moves through Senso-ji in Asakusa, the wooded grounds of Meiji Jingu, and the movement of Shibuya Crossing before looking beyond Tokyo towards Fuji. Each place invites a different way of seeing: following the details of a building, noticing light between trees, watching people pass, or waiting for a mountain to emerge from cloud.',
  'Together, these destinations form a journey through contrasting surroundings. Take time between the familiar viewpoints to notice what photographs often leave outside the frame: sounds, textures, small gestures, and pauses. These impressions give each stop its character and make the journey more than a sequence of landmarks.'
];

function bookEscape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function bookParagraphs(copy) {
  return copy.map(paragraph => `<p>${bookEscape(paragraph)}</p>`).join('');
}

function bookFigure(image, caption, modifier = '') {
  return `<figure class="page-photo ${modifier}"><img src="img/${bookEscape(image)}.webp" alt="${bookEscape(caption)}" draggable="false"><figcaption class="page-caption">${bookEscape(caption)}</figcaption></figure>`;
}

/** All original route prose is assigned to one of the four selectable stops. */
function routeCopyFor(placeIndex, stopIndex) {
  const place = fullPlaces[placeIndex];
  const group = bookRouteParagraphGroups[placeIndex]?.[stopIndex];
  if (!place || !group) return [];
  const paragraphs = group.map(index => place.routeCopy[index]);
  return paragraphs.length ? paragraphs : [place.endCopy[0]];
}

function buildBookSpreads() {
  const spreads = [{
    id: 'contents',
    place: -1,
    title: 'Tokyo & Beyond',
    left: `<section class="page-inner page-introduction" data-page-kind="introduction"><p class="page-jp" lang="ja">東京と、その先へ</p><h1 class="page-title page-title--chapter">TOKYO<br>&amp; BEYOND</h1><div class="page-body page-body--introduction">${bookParagraphs(bookIntroduction)}</div></section>`,
    right: `<section class="page-inner page-contents" data-page-kind="contents"><p class="page-jp" lang="ja">旅の行き先</p><h2 class="page-title page-title--section">Places to explore</h2><nav class="book-contents" aria-label="Destinations">${bookPlaceMeta.map((place, index) => `<button class="contents-destination" type="button" data-jump="${place.slug}-opening"><img src="img/${fullPlaces[index].route[0].image}.webp" alt="" draggable="false"><span><span class="contents-jp" lang="ja">${place.jp}</span><span class="contents-name">${place.name}</span></span><span class="contents-arrow" aria-hidden="true">↗</span></button>`).join('')}</nav><p class="page-note contents-note">A few places.<br>A collection of moments.</p></section>`
  }];

  fullPlaces.forEach((place, index) => {
    const meta = bookPlaceMeta[index];
    const titleClass = index === 1 ? ' page-title--light' : '';
    spreads.push({
      id: `${meta.slug}-opening`,
      place: index,
      title: meta.name,
      left: `<section class="page-inner page-opening-visual" data-page-kind="opening-image" data-place="${index}"><h2 class="page-vertical-title" lang="ja">${meta.jp}</h2><div class="opening-images${place.extra ? ' opening-images--pair' : ''}">${bookFigure(place.hero, place.heroCaption, 'page-photo--hero')}${place.extra ? bookFigure(place.extra.image, place.extra.caption, 'page-photo--detail') : ''}</div></section>`,
      right: `<section class="page-inner page-opening-copy" data-page-kind="opening-copy" data-place="${index}"><h2 class="page-title${titleClass}">${bookEscape(place.title)}</h2><div class="page-body">${bookParagraphs(place.opening)}</div><p class="page-note opening-note">${index === 0 ? 'Through the gates,<br>into the everyday.' : index === 1 ? 'A little quieter<br>with every step.' : index === 2 ? 'One crossing.<br>A thousand directions.' : 'Give the view<br>a little time.'}</p></section>`
    });

    spreads.push({
      id: `${meta.slug}-route`,
      place: index,
      title: place.routeTitle,
      left: `<section class="page-inner page-route" data-page-kind="route"><p class="page-jp" lang="ja">${bookEscape(place.routeJP)}</p><h2 class="page-title page-title--section">${bookEscape(place.routeTitle)}</h2><div class="route-grid">${place.route.map((stop, stopIndex) => `<button class="route-card" type="button" data-route-place="${index}" data-stop="${stopIndex}" aria-pressed="false" aria-controls="route-desc-${index}"><img src="img/${bookEscape(stop.image)}.webp" alt="" draggable="false"><span class="page-caption">${bookEscape(stop.name)}</span></button>`).join('')}</div></section>`,
      right: `<section class="page-inner page-route-copy" data-page-kind="route-copy"><div class="route-description" id="route-desc-${index}" aria-live="polite" aria-atomic="true"><div class="route-empty"><span class="route-empty-mark" aria-hidden="true">←</span><p class="page-note">Choose a place<br>along the way.</p></div></div></section>`
    });

    const notes = index === 0
      ? place.notes.replace(/^-\s*/, '').split(/\s-\s/)
      : [place.notes];
    spreads.push({
      id: `${meta.slug}-closing`,
      place: index,
      title: place.endTitle,
      left: `<section class="page-inner page-closing-visual" data-page-kind="closing-image">${bookFigure(place.detail, place.detailCaption, 'page-photo--closing')}<aside class="page-note visit-note"><h3>Visit notes</h3>${bookParagraphs(notes)}</aside></section>`,
      right: `<section class="page-inner page-closing-copy" data-page-kind="closing-copy"><p class="page-jp" lang="ja">${bookEscape(place.endJP)}</p><h2 class="page-title page-title--section">${bookEscape(place.endTitle)}</h2><div class="page-body page-body--long" tabindex="0" aria-label="${bookEscape(place.endTitle)} text">${bookParagraphs(place.endCopy)}</div></section>`
    });
  });

  return spreads;
}
