// Keep the original photo-wall order and proportions on the standalone contents page.
const contentsWallPhotos = [
  [['12-0','portrait','Senso-ji'],['book-18-0-clean','square','Meiji Jingu'],['24-0','portrait','Shibuya'],['30-0','square','Mount Fuji'],['gate','portrait','Kaminarimon gate'],['crossing','wide','Shibuya crossing']],
  [['39-0','portrait','Spring'],['43-0','portrait','Autumn'],['45-0','portrait','Winter'],['41-0','portrait','Summer']],
  [['50-0','wide','Kimono'],['c3-tearoom-hq.png','square','Tea ceremony','0% 50%'],['66-0','square','Fireworks'],['kimono-walk','wide','A walk in kimono'],['52-0','portrait','Kimono details']],
  [['70-0','portrait','Long sleeves'],['72-0','wide','Crane motif'],['73-0','portrait','Pine and plum'],['74-0','portrait','Pine and mist']],
  [['stream-fortune-counter-v2.png','portrait','The water fortune counter'],['stream-fortune-blank.jpg','portrait','A blank water fortune','100% 50%'],['stream-fortune-revealed.png','wide','Words revealed on paper','50% 46%'],['stream-fortune-water-v2.png','portrait','A fortune revealed in water']]
];
const contentsWallStickers = ['14-0','32-3','land-matcha','land-kimono','land-omikuji'];

function contentsWallHTML() {
  const imageFile = image => /\.(?:webp|png|jpe?g)$/i.test(image) ? image : image + '.webp';
  const escape = value => String(value).replace(/[&<>\"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[character]));
  const groups = contentsWallPhotos.map((photos, chapter) => {
    const title = escape(bookChapters[chapter].title);
    const prints = photos.map(([image, shape, description, photoPosition], position) =>
      `<a class="contents-print contents-${shape} contents-pos${position}" href="#contents-chapter-${chapter + 1}" data-photo-index="${position}" tabindex="-1" aria-label="Zoom into ${title}: ${escape(description)}"><img src="img/${imageFile(image)}" alt="${escape(description)}"${photoPosition ? ` style="object-position:${escape(photoPosition)}"` : ''} draggable="false" decoding="async"></a>`
    ).join('');
    const sticker = contentsWallStickers[chapter];
    return `<section class="contents-group g${chapter}" data-chapter="${chapter}" aria-label="${title}"><div class="contents-pin-field">${prints}${sticker ? `<img class="contents-cutout" src="img/${sticker}.webp" alt="" draggable="false" decoding="async">` : ''}</div><a class="contents-paper-label" data-focus-chapter="${chapter}" href="#contents-chapter-${chapter + 1}" tabindex="0" aria-label="Zoom into ${title}"><strong>${title}</strong></a></section>`;
  }).join('');
  return `<div class="contents-scene"><h1 class="contents-heading">PHOTO WALL <span lang="ja">目次</span></h1><div class="contents-board" aria-label="Tokyo and Beyond chapter photo wall">${groups}</div><aside class="contents-intro" inert aria-hidden="true" aria-label="Chapter navigation"><a class="contents-back" href="#contents" aria-label="Back to the full photo wall">Back to<br>Photo wall<span class="contents-back-arrow" aria-hidden="true">←</span></a><div class="si-title contents-chapter-title"><span class="si-ghost" aria-hidden="true"></span><h1 class="si-jp" lang="ja"></h1></div><a class="contents-read" href="#place-intro">Read<br>chapter<span class="contents-read-arrow" aria-hidden="true">→</span></a></aside></div>`;
}
