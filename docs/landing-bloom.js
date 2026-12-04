/* Original sticker opening, retained before the chapter photographs.
   Scroll scatters the stickers; the central title enters the five-row selector. */
window.bindStickerLanding = function bindStickerLanding(landing, onEnter) {
  if (!landing) throw new TypeError('A sticker landing root is required.');
  /* [文件名, 宽度（× 单位 u = √(视口宽×高)）, 可见区宽高比,
      [可见区在原图中的 左, 上, 宽, 高（比例）],
      堆叠 x% y% 角度,
      边框 x% y% 角度,
      飞出 x% y% 角度,
      层级]
     宽度按「感知大小」统一（面积与最长边加权），x/y 为可见区中心。 */
  const stickers = [
    ['land-fireworks',         0.311, 1.026, [0.042, 0.019, 0.928, 0.970],  90.4,  31.4, -1.0,   93.1,  38.5,  3.1,   111.4,   33.7,  17.1, 15],
    ['land-lantern',           0.241, 0.694, [0.043, 0.019, 0.911, 0.979],  29.1,  22.4, -7.0,   26.4,  15.4,  8.5,     5.1,  -15.8,  -5.5,  3],
    ['land-sensoji',           0.382, 1.830, [0.008, 0.239, 0.992, 0.542],  43.4,  86.7,  4.2,   43.8,  90.7,  1.0,    38.5,  125.6, -13.0, 12],
    ['land-meiji-torii',       0.381, 1.427, [0.032, 0.017, 0.924, 0.972],  62.6,  66.1,  2.1,   77.2,  81.1,  5.6,   114.3,  123.6,  19.6,  4],
    ['land-kaminarimon',       0.354, 1.450, [0.007, 0.172, 0.992, 0.684],  72.0,  38.4,  4.1,   80.2,  31.3,  3.3,   113.3,   10.9,  17.3, 14],
    ['land-hachiko',           0.226, 0.548, [0.078, 0.003, 0.820, 0.997],  25.2,  73.3, -5.3,   23.4,  81.0, -6.6,    -5.9,  115.0, -20.6, 13],
    ['land-kimono',            0.322, 0.958, [0.074, 0.007, 0.838, 0.984],   9.9,  77.8,  3.3,    7.5,  86.0, -5.9,   -12.1,  102.7, -19.9,  9],
    ['land-omikuji',           0.392, 1.349, [0.080, 0.035, 0.859, 0.955],  88.6,  61.1,  5.1,   91.8,  62.1, -8.0,   114.6,   68.8,   6.0, 16],
    ['land-shibuya-crossing',  0.352, 1.387, [0.043, 0.007, 0.911, 0.985],  88.0,  83.0,  6.8,   92.3,  87.4,  0.4,   113.0,  105.7,  14.4,  1],
    ['land-matcha',            0.289, 0.822, [0.181, 0.028, 0.621, 0.915],  37.9,  56.3, -0.7,   15.1,  63.0,  5.0,   -10.8,   72.7,  -9.0, 10],
    ['land-obi',               0.331, 1.213, [0.079, 0.059, 0.829, 0.911],  49.6,  36.1,  6.5,   56.1,   8.7,  8.8,    60.6,  -21.7,  22.8,  7],
    ['land-fuji-garden',       0.364, 1.632, [0.003, 0.053, 0.996, 0.915],  73.1,  10.6, -5.2,   71.9,  11.2,  2.9,    91.5,  -23.4,  16.9,  8],
    ['land-meiji-hall',        0.396, 2.229, [0.008, 0.060, 0.986, 0.884],  12.9,  46.4,  6.4,   11.0,  42.0, -1.1,   -14.6,   36.7, -15.1, 11],
    ['land-shibuya-gai',       0.350, 1.204, [0.099, 0.015, 0.781, 0.973],  11.1,  16.1, -0.2,   12.0,  14.2,  7.3,   -13.1,   -9.3,  -6.7,  2],
    ['land-sake-barrels',      0.396, 2.029, [0.002, 0.009, 0.997, 0.982],  48.6,  12.4, -1.0,   41.5,   9.0, -1.7,    34.2,  -25.9, -15.7,  6],
    ['land-fuji-bg',           0.511, 3.125, [0.012, 0.249, 0.976, 0.624],  65.7,  90.4,  2.3,   64.5,  93.6,  2.4,    77.9,  133.7,  16.4,  5]
  ];

  const compactLayout = matchMedia('(max-width: 900px), (max-width: 1200px) and (hover: none) and (pointer: coarse)');
  const pile = document.createElement('div');
  pile.className = 'lb-pile';

  const title = document.createElement('button');
  title.type = 'button';
  title.className = 'lb-title';
  title.tabIndex = -1;
  title.setAttribute('aria-label', 'Explore the chapters');
  title.innerHTML =
    '<span lang="ja" class="lb-title-jp">東京の旅</span>' +
    '<span class="lb-title-en">Tokyo &amp; Beyond</span>';
  pile.appendChild(title);

  for (const [file, wu, ar, [bx, by, bw, bh], px, py, pr, ex, ey, er, gx, gy, gr, z] of stickers) {
    const slot = document.createElement('div');
    slot.className = 'lb-slot';
    const set = (k, v) => slot.style.setProperty(k, v);
    set('--wu', wu); set('--ar', ar);
    set('--bx', bx); set('--by', by); set('--bw', bw); set('--bh', bh);
    set('--px', px); set('--py', py); set('--pr', pr);
    set('--ex', ex); set('--ey', ey); set('--er', er);
    set('--gx', gx); set('--gy', gy); set('--gr', gr);
    set('--z', z);
    const img = document.createElement('img');
    img.className = 'lb-sticker';
    img.src = 'img/' + file + '.webp';
    img.alt = '';
    img.draggable = false;
    img.loading = 'eager';
    img.decoding = 'async';
    slot.appendChild(img);
    pile.appendChild(slot);
  }

  const hint = document.createElement('p');
  hint.className = 'lb-hint';
  hint.textContent = 'Scroll to open';
  pile.appendChild(hint);

  landing.insertBefore(pile, landing.firstChild);

  /* 贴纸尺寸单位：随视口面积缩放，保证不同屏幕比例下都能铺满 */
  function sizeUnit() {
    const w = pile.clientWidth || innerWidth, h = pile.clientHeight || innerHeight;
    const unit = compactLayout.matches ? Math.min(Math.sqrt(w * h), w * 1.65, h * .95) : Math.sqrt(w * h);
    pile.style.setProperty('--u', unit.toFixed(1) + 'px');
    hint.textContent = compactLayout.matches ? 'Tap the title to explore' : 'Scroll to open';
  }
  sizeUnit();


  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = () => motionPreference.matches;
  let progress = reduce() || compactLayout.matches ? 1 : 0;
  let active = false, pending = false, raf = 0, exitTimer = 0, touchY = null;

  function apply() {
    raf = 0;
    landing.style.setProperty('--bloom', progress.toFixed(4));
    const done = progress >= .999;
    pile.classList.toggle('lb-done', done);
    title.tabIndex = active && done && !pending ? 0 : -1;
  }
  function nudge(delta) {
    progress = reduce() ? 1 : Math.min(1, Math.max(0, progress + delta / 640));
    if (!raf) raf = requestAnimationFrame(apply);
  }
  function layoutChanged() {
    sizeUnit();
    if (compactLayout.matches) progress = 1;
    apply();
  }
  function motionChanged() {
    if (!active || !reduce()) return;
    progress = 1;
    if (pending) {
      clearTimeout(exitTimer); exitTimer = 0;
      onEnter();
    } else apply();
  }
  function wheel(e) {
    if (!active || compactLayout.matches || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (pending) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    nudge(e.deltaY * unit);
  }
  function keydown(e) {
    if (!active || compactLayout.matches || pending || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest('button,a') && ['Enter',' '].includes(e.key)) return;
    const delta = {'ArrowDown':120,'PageDown':640,' ':640,'ArrowUp':-120,'PageUp':-640}[e.key];
    if (delta === undefined) return;
    e.preventDefault(); nudge(delta);
  }
  function touchstart(e) { touchY = active && !compactLayout.matches && !pending && e.touches.length === 1 ? e.touches[0].clientY : null; }
  function touchend() { touchY = null; }
  function touchmove(e) {
    if (e.touches.length !== 1) { touchY = null; return; }
    if (touchY === null || !active || compactLayout.matches || pending) return;
    e.preventDefault();
    const y = e.touches[0].clientY;
    nudge((touchY - y) * 2.2); touchY = y;
  }
  function open() {
    if (!active || pending || progress < .999) return;
    if (reduce() || compactLayout.matches) { onEnter(); return; }
    pending = true;
    title.tabIndex = -1;
    title.blur();
    pile.classList.add('moving', 'departing');
    landing.style.setProperty('--exit', '1');
    exitTimer = setTimeout(() => { exitTimer = 0; if (active) onEnter(); }, 850);
  }
  function activate() {
    if (active) return;
    active = true;
    if (reduce() || compactLayout.matches) progress = 1;
    sizeUnit(); apply();
    motionPreference.addEventListener('change', motionChanged);
    compactLayout.addEventListener('change', layoutChanged);
    addEventListener('resize', sizeUnit);
    addEventListener('wheel', wheel, {passive:false});
    addEventListener('keydown', keydown);
    addEventListener('touchstart', touchstart, {passive:true});
    addEventListener('touchmove', touchmove, {passive:false});
    addEventListener('touchend', touchend, {passive:true});
    addEventListener('touchcancel', touchend, {passive:true});
  }
  function deactivate() {
    active = false; pending = false; touchY = null;
    clearTimeout(exitTimer); exitTimer = 0;
    cancelAnimationFrame(raf); raf = 0;
    motionPreference.removeEventListener('change', motionChanged);
    compactLayout.removeEventListener('change', layoutChanged);
    removeEventListener('resize', sizeUnit);
    removeEventListener('wheel', wheel);
    removeEventListener('keydown', keydown);
    removeEventListener('touchstart', touchstart);
    removeEventListener('touchmove', touchmove);
    removeEventListener('touchend', touchend);
    removeEventListener('touchcancel', touchend);
    pile.classList.remove('moving', 'departing');
    landing.style.setProperty('--exit', '0');
    title.tabIndex = -1;
  }
  title.addEventListener('click', open);
  apply();
  return {activate, deactivate};
};
