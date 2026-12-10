/* Five photographic chapter columns, looping in alternating directions with reading input. */
(() => {
  'use strict';

  const rows = [
    [
      ['postcard-hero-0', 1.8, '50% 52%'],
      ['postcard-hero-1', 2.05, '50% 53%'],
      ['book-destination-2-detail-clean', 2.8, '50% 55%'],
      ['postcard-hero-3', 2.05, '50% 53%']
    ],
    [
      ['39-0', .62, '50% 46%'],
      ['45-0', .75, '50% 70%'],
      ['43-0', .62, '50% 50%'],
      ['41-0', .75, '50% 10%']
    ],
    [
      ['50-0', 2.25, '50% 65%'],
      ['c3-fortune-pair-hq.png', 1.9, '50% 66%'],
      ['c3-banner-tea', 2.52, '50% 50%'],
      ['c3-open-fireworks', 2.35, '50% 55%']
    ],
    [
      ['c4-other-front', 894 / 1200, '50% 50%'],
      ['stream-sleeves-pine.png', 602 / 493, '50% 50%'],
      ['stream-sleeves-cranes.png', 462 / 385, '50% 50%'],
      ['stream-sleeves-purple.jpeg', 887 / 1200, '50% 50%'],
      ['stream-sleeves-flowers.jpeg', 1200 / 1178, '50% 50%']
    ],
    [
      ['stream-fortune-revealed.png', 848 / 1350, '50% 50%'],
      ['stream-fortune-blank.jpg', 1290 / 1488, '50% 50%'],
      ['stream-fortune-counter-v2.png', 1086 / 1448, '50% 50%'],
      ['stream-fortune-water-v2.png', 1085 / 1450, '50% 50%']
    ]
  ];
  const escape = text => String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const modulo = (value, period) => ((value % period) + period) % period;

  const imageFile = src => /\.(?:webp|png|jpe?g)$/i.test(src) ? src : src + '.webp';

  function groupHTML(images) {
    return `<span class="chapter-stream-group" aria-hidden="true">${images.map(([src, ratio, position, fit]) =>
      `<span class="chapter-stream-tile" style="--tile-ratio:${ratio};--photo-position:${position};--photo-fit:${fit || 'cover'}"><img src="img/${imageFile(src)}" alt="" draggable="false" decoding="async"></span>`
    ).join('')}</span>`;
  }

  window.renderChapterStream = function renderChapterStream() {
    return `<div class="chapter-stream">${rows.map((images, index) => {
      const chapter = bookChapters[index];
      const group = groupHTML(images);
      return `<a class="chapter-stream-row chapter-stream-row-${index + 1}" href="${index === 0 ? '#place-intro' : '#read-' + (index + 1)}" aria-label="${escape(chapter.jp + ' · ' + chapter.title)}"><span class="chapter-stream-window" aria-hidden="true"><span class="chapter-stream-track">${group}${group}</span></span><span class="chapter-stream-title" aria-hidden="true"><span class="chapter-stream-jp" lang="ja">${escape(chapter.jp)}</span><span class="chapter-stream-en">${escape(chapter.title)}</span></span></a>`;
    }).join('')}</div>
    <p class="stream-credits"><a href="#credits">Credits &amp; Sources <span aria-hidden="true">→</span></a></p>`;
  };

  window.bindChapterStream = function bindChapterStream(root) {
    if (!root) throw new TypeError('A chapter stream root is required.');
    const rowStates = [...root.querySelectorAll('.chapter-stream-row')].map((element, index) => ({
      element,
      track: element.querySelector('.chapter-stream-track'),
      viewport: element.querySelector('.chapter-stream-window'),
      period: 0,
      offset: 0,
      direction: index % 2 ? -1 : 1,
      phase: [0, .08, .04, 0, 0][index] || 0,
      initialized: false
    }));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compactLayout = window.matchMedia('(max-width: 900px), (max-width: 1200px) and (hover: none) and (pointer: coarse)');
    let active = false;
    let frame = 0;
    let resizeFrame = 0;
    let pending = 0;
    let lastTime = 0;

    const isVisible = () => active && !root.hidden && !root.closest('[hidden]') && root.getClientRects().length > 0;
    const paint = state => {
      state.track.style.transform = `translate3d(0,${-state.offset.toFixed(3)}px,0)`;
    };

    function measure() {
      if (!isVisible()) return;
      // Compact screens use ordinary document scrolling and one photographic group.
      if (compactLayout.matches) {
        cancelAnimationFrame(frame);
        frame = 0; pending = 0; lastTime = 0;
        root.style.removeProperty('--stream-height');
        rowStates.forEach(state => { state.track.style.transform = 'none'; });
        return;
      }
      const availableHeight = Math.max(0, window.innerHeight - root.getBoundingClientRect().top);
      const heightValue = `${availableHeight}px`;
      if (root.style.getPropertyValue('--stream-height') !== heightValue) root.style.setProperty('--stream-height', heightValue);
      rowStates.forEach(state => {
        const height = state.viewport.clientHeight, width = state.viewport.clientWidth;
        if (!height || !width) return;
        state.element.style.setProperty('--stream-column-width', `${width}px`);
        state.element.style.setProperty('--stream-column-height', `${height}px`);
        const group = state.track.firstElementChild;
        const period = group.getBoundingClientRect().height;
        if (!period) return;
        const phase = state.initialized && state.period ? state.offset / state.period : state.phase;
        state.period = period;
        state.offset = modulo(phase * period, period);
        state.initialized = true;
        // One extra complete cycle remains off screen at every possible offset.
        const count = Math.ceil(state.viewport.clientHeight / period) + 2;
        while (state.track.children.length < count) state.track.appendChild(group.cloneNode(true));
        while (state.track.children.length > count) state.track.lastElementChild.remove();
        paint(state);
      });
    }

    function scheduleMeasure() {
      if (!active || resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; measure(); });
    }

    function onLayoutChange() {
      // Returning from a scrolled mobile list must restore the full-height desktop stage.
      if (active && !compactLayout.matches) window.scrollTo(0, 0);
      scheduleMeasure();
    }

    function move(amount) {
      rowStates.forEach(state => {
        if (!state.period) return;
        state.offset = modulo(state.offset + amount * state.direction, state.period);
        paint(state);
      });
    }

    function animate(time) {
      frame = 0;
      if (!isVisible() || compactLayout.matches) { pending = 0; lastTime = 0; return; }
      const elapsed = Math.min(40, lastTime ? time - lastTime : 16.67);
      lastTime = time;
      const step = Math.abs(pending) < .15 ? pending : pending * (1 - Math.exp(-elapsed / 58));
      move(step);
      pending -= step;
      if (Math.abs(pending) > .001) frame = requestAnimationFrame(animate);
      else { pending = 0; lastTime = 0; }
    }

    function advance(amount) {
      if (!amount || !isVisible() || compactLayout.matches) return;
      if (reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        move(pending + amount);
        pending = 0;
        lastTime = 0;
      } else {
        pending += amount;
        if (!frame) frame = requestAnimationFrame(animate);
      }
    }

    function onWheel(event) {
      if (!isVisible() || compactLayout.matches || event.ctrlKey || event.metaKey) return;
      const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!raw) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1;
      event.preventDefault();
      advance(raw * unit);
    }

    function onKey(event) {
      if (!isVisible() || compactLayout.matches || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
      const direction = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, PageDown: 1, PageUp: -1}[event.key];
      if (!direction) return;
      event.preventDefault();
      const stride = event.key.startsWith('Page') ? root.clientHeight * .65 : Math.max(140, root.clientHeight * .18);
      advance(direction * stride);
    }

    function onMotionPreference() {
      if (reducedMotion.matches && pending) {
        cancelAnimationFrame(frame);
        frame = 0;
        if (isVisible() && !compactLayout.matches) move(pending);
        pending = 0;
        lastTime = 0;
      }
    }

    const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(scheduleMeasure) : null;

    return {
      activate() {
        if (!active) {
          active = true;
          window.addEventListener('wheel', onWheel, {passive: false});
          window.addEventListener('keydown', onKey);
          window.addEventListener('resize', scheduleMeasure);
          window.visualViewport?.addEventListener('resize', scheduleMeasure);
          reducedMotion.addEventListener('change', onMotionPreference);
          compactLayout.addEventListener('change', onLayoutChange);
          resizeObserver?.observe(root);
        }
        measure();
        scheduleMeasure();
      },
      deactivate() {
        active = false;
        cancelAnimationFrame(frame);
        cancelAnimationFrame(resizeFrame);
        frame = 0;
        resizeFrame = 0;
        pending = 0;
        lastTime = 0;
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('resize', scheduleMeasure);
        window.visualViewport?.removeEventListener('resize', scheduleMeasure);
        reducedMotion.removeEventListener('change', onMotionPreference);
        compactLayout.removeEventListener('change', onLayoutChange);
        resizeObserver?.disconnect();
      }
    };
  };
})();
