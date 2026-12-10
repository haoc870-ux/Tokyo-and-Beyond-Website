/* Site navigation: original sticker entrance, five photographic chapter rows, Photo Wall,
   and unchanged chapter readers. Legacy book addresses remain valid links. */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const destinations = [
  {slug:'senso-ji',name:'Senso-ji'}, {slug:'meiji-jingu',name:'Meiji Jingu'},
  {slug:'shibuya',name:'Shibuya'}, {slug:'mount-fuji',name:'Mount Fuji'}
];
const landingView = document.querySelector('#landing');
const stickerLanding = bindStickerLanding(landingView, () => { location.hash = 'chapters'; });
const homeView = document.querySelector('#home-view');
const articleView = document.querySelector('#article-view');
const contentsView = document.querySelector('#contents-view');
const contentsButton = document.querySelector('#contents-toggle');
const homeLink = document.querySelector('#contents-return');
const creditsView = document.querySelector('#credits-view');
let focusedContents = -1, articleReturnHash = '#chapters', pendingArticleReturnHash = null;
const wallGroupBounds = [[100,65,450,420],[600,85,415,385],[1070,60,450,390],[280,470,400,375],[870,460,415,410]];
contentsView.innerHTML = contentsWallHTML();
homeView.innerHTML = renderChapterStream();
const chapterStream = bindChapterStream(homeView);
const compactHomeLayout = matchMedia('(max-width: 900px), (max-width: 1200px) and (hover: none) and (pointer: coarse)');

function fitContents(){
  // Mobile Photo Wall groups flow down the page instead of shrinking the entire board.
  if(compactHomeLayout.matches) {
    ['--contents-scale','--contents-x','--contents-y'].forEach(name=>contentsView.style.removeProperty(name));
    return;
  }
  const {width:w,height:h}=contentsView.getBoundingClientRect();
  if(!w||!h) return;
  let scale,x,y;
  if(focusedContents>=0) {
    const [gx,gy,gw,gh]=wallGroupBounds[focusedContents];
    const availableWidth=w*.61;
    scale=Math.min((availableWidth-74)/gw,(h-64)/gh);
    x=availableWidth/2-(gx+22+gw/2)*scale;
    y=h/2-(gy+22+gh/2)*scale;
    // Keep the cork surface behind lower/right clusters, without exposing the frame edge.
    x=Math.min(-22*scale,Math.max(availableWidth-1578*scale,x));
    y=Math.min(-22*scale,Math.max(h-878*scale,y));
  } else {
    scale=Math.min((w-32)/1600,(h-24)/900);
    x=(w-1600*scale)/2;y=(h-900*scale)/2;
  }
  contentsView.style.setProperty('--contents-scale',scale);
  contentsView.style.setProperty('--contents-x',x+'px');
  contentsView.style.setProperty('--contents-y',y+'px');
}
function updateContentsFocus(index) {
  focusedContents=index;
  contentsView.classList.toggle('is-focused',index>=0);
  contentsView.querySelectorAll('.contents-group').forEach(group=>{
    const chapter=+group.dataset.chapter,active=chapter===index;
    group.classList.toggle('is-active',active);
    group.inert=index>=0&&!active;
    group.querySelectorAll('.contents-print').forEach(photo=>{
      photo.tabIndex=-1;
      if(index>=0) {
        photo.removeAttribute('href');
        photo.removeAttribute('aria-label');
      } else {
        photo.href='#contents-chapter-'+(chapter+1);
        photo.setAttribute('aria-label','Zoom into '+bookChapters[chapter].title);
      }
    });
    const label=group.querySelector('.contents-paper-label');
    label.tabIndex=index>=0?-1:0;
    if(index>=0) label.removeAttribute('href');
    else label.href='#contents-chapter-'+(chapter+1);
  });
  const panel=contentsView.querySelector('.contents-intro');
  panel.inert=index<0;panel.setAttribute('aria-hidden',String(index<0));
  if(index>=0){
    const chapter=bookChapters[index];
    const ghost=index===0?['TOKYO','& BEYOND']:moreChapters[index+1].ghost;
    const english=panel.querySelector('.si-ghost');
    english.replaceChildren(document.createTextNode(ghost[0]),document.createElement('br'),document.createTextNode(ghost[1]));
    const japanese=panel.querySelector('.si-jp');
    japanese.textContent=chapter.jp;
    japanese.setAttribute('aria-label',chapter.jp+' · '+chapter.title);
    const entry=panel.querySelector('.contents-read');
    entry.href=index===0?'#place-intro':'#read-'+(index+1);
    entry.setAttribute('aria-label','Read chapter: '+chapter.title);
    panel.scrollTop=0;
  }
  fitContents();
}
if(typeof ResizeObserver === 'function') new ResizeObserver(fitContents).observe(contentsView);
else addEventListener('resize',fitContents);
compactHomeLayout.addEventListener('change',()=>{
  if(!contentsView.hidden&&!compactHomeLayout.matches) window.scrollTo(0,0);
  wallSpotlight(null);fitContents();
});
function wallSpotlight(chapter) {
  const wall=contentsView.querySelector('.contents-board');
  const highlight=!compactHomeLayout.matches&&focusedContents<0&&chapter!==null;
  wall?.classList.toggle('has-highlight',highlight);
  wall?.querySelectorAll('[data-chapter]').forEach(group=>group.classList.toggle('highlighted',highlight&&group.dataset.chapter===chapter));
}
contentsView.addEventListener('pointerover',e=>{
  if(focusedContents>=0) return;
  const group=e.target.closest('.contents-group');
  if(group) wallSpotlight(group.dataset.chapter);
});
contentsView.addEventListener('pointerout',e=>{
  if(focusedContents>=0) return;
  const group=e.target.closest('.contents-group');
  if(group&&!group.contains(e.relatedTarget)) wallSpotlight(null);
});
contentsView.addEventListener('focusin',e=>{
  if(focusedContents>=0) return;
  const group=e.target.closest('.contents-group');
  if(group) wallSpotlight(group.dataset.chapter);
});
contentsView.addEventListener('focusout',()=>wallSpotlight(null));
contentsView.addEventListener('dragstart',e=>e.preventDefault());

function returnAddress(hash) {
  return hash === '#chapters' || /^#contents(?:-chapter-[1-5])?$/.test(hash || '') ? hash : '#chapters';
}
function stopArticle() {
  paCleanups.splice(0).forEach(clean => { try { clean(); } catch (_) {} });
  articleRevealObserver?.disconnect();
  storyEpoch++;
  storySettling = false;
  storyMark = null;
}
function route() {
  const legacy = location.hash.match(/^#chapter-([1-5])$/);
  if (legacy) {
    const target = legacy[1] === '1' ? '#place-intro' : '#read-' + legacy[1];
    history.replaceState({...history.state,articleReturnHash:'#chapters'}, '', target);
  } else if (location.hash === '#cover') {
    history.replaceState(history.state, '', '#home');
  }
  const hash = location.hash;
  const readMatch = hash.match(/^#read-([2-5])$/);
  const focusMatch = hash.match(/^#contents-chapter-([1-5])$/);
  const slug = hash.replace('#place-', '');
  const destination = slug === 'intro' ? -1 : destinations.findIndex(d => d.slug === slug);
  const isStory = destination >= 0 || hash === '#place-intro';
  const isArticle = !!readMatch || isStory;
  const isContents = !!focusMatch || ['#contents','#wall','#index'].includes(hash);
  const isChapters = hash === '#chapters';
  const isCredits = hash === '#credits';
  const isHome = !isArticle && !isContents && !isChapters && !isCredits;
  const wasStory = !articleView.hidden && !!articleView.querySelector('.chapterStory:not(.chapterPage)');
  const reuseStory = wasStory && isStory;
  const keyboardChapterEntry = document.activeElement?.matches('.contents-paper-label:focus-visible');
  const previousWall = !contentsView.hidden && focusedContents >= 0;

  if (isArticle) {
    articleReturnHash = returnAddress(pendingArticleReturnHash ||
      (previousWall ? '#contents-chapter-' + (focusedContents + 1) : history.state?.articleReturnHash) || articleReturnHash);
    pendingArticleReturnHash = null;
    history.replaceState({...history.state,articleReturnHash}, '');
  }
  if (!articleView.hidden && !reuseStory) stopArticle();
  stickerLanding.deactivate();
  chapterStream.deactivate();
  landingView.hidden = !isHome;
  homeView.hidden = !isChapters;
  articleView.hidden = !isArticle;
  contentsView.hidden = !isContents;
  creditsView.hidden = !isCredits;
  if (isCredits && !creditsView.firstChild) creditsView.innerHTML = renderCredits();
  document.body.classList.toggle('homeMode', isChapters);
  document.body.classList.toggle('landingMode', isHome);
  document.body.classList.toggle('articleMode', isArticle);
  document.body.classList.toggle('contentsMode', isContents);
  document.body.classList.toggle('creditsMode', isCredits);
  homeLink.hidden = isHome;
  wallSpotlight(null);

  if (isArticle) {
    if (readMatch) {
      articleView.innerHTML = renderChapterPage(+readMatch[1]);
      bindChapterPage();
    } else if (!reuseStory) {
      articleView.innerHTML = renderChapterArticle();
      if (destination < 0) window.scrollTo(0, 0);
      bindChapterArticle();
    }
    document.title = (readMatch ? moreChapters[+readMatch[1]].title : 'A Route Through Tokyo and Beyond') + ' · Tokyo & Beyond';
  } else if (isContents) {
    updateContentsFocus(focusMatch ? +focusMatch[1] - 1 : -1);
    if (focusMatch && keyboardChapterEntry) contentsView.querySelector('.contents-read')?.focus({preventScroll:true});
    document.title = (focusedContents >= 0 ? bookChapters[focusedContents].title : 'Contents') + ' · Tokyo & Beyond';
  } else if (isCredits) {
    document.title = 'Credits & Sources · Tokyo & Beyond';
  } else {
    articleReturnHash = '#chapters';
    document.title = 'Tokyo & Beyond';
    if (isChapters) chapterStream.activate();
    else stickerLanding.activate();
  }
  if (!isContents) updateContentsFocus(-1);
  contentsButton.setAttribute('aria-current', isContents ? 'page' : 'false');
  if (isStory) storyGo(destination, reuseStory); else window.scrollTo(0, 0);
}

homeView.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (e.target.closest('a[href]')) pendingArticleReturnHash = '#chapters';
});
contentsButton.addEventListener('click', () => { if (location.hash !== '#contents') location.hash = 'contents'; });
contentsView.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target.closest('.contents-read');
  if (focusedContents >= 0 && link) pendingArticleReturnHash = '#contents-chapter-' + (focusedContents + 1);
});
addEventListener('keydown', e => {
  if (!contentsView.hidden && e.key === 'Escape') location.hash = focusedContents >= 0 ? 'contents' : 'home';
});
addEventListener('hashchange', route);
route();
const warmContents = () => {
  if (homeView.hidden) return;
  for (const img of contentsView.querySelectorAll('img')) img.decode().catch(() => {});
};
if ('requestIdleCallback' in window) requestIdleCallback(warmContents, {timeout:2000});
else setTimeout(warmContents, 800);
