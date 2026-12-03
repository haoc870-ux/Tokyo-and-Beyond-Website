if("scrollRestoration" in history) history.scrollRestoration="manual";
const destinations = [
  {slug:'senso-ji',name:'Senso-ji'}, {slug:'meiji-jingu',name:'Meiji Jingu'},
  {slug:'shibuya',name:'Shibuya'}, {slug:'mount-fuji',name:'Mount Fuji'}
];
const stage=document.querySelector('#journal-stage'), landing=document.querySelector('#landing'),
  reader=document.querySelector('#reader'), book=document.querySelector('#open-book'),
  left=document.querySelector('#left-page'), right=document.querySelector('#right-page'),
  articleView=document.querySelector('#article-view'), contentsView=document.querySelector('#contents-view'),
  previous=document.querySelector('#previous'), next=document.querySelector('#next'),
  cover=document.querySelector('#cover'), closeButton=document.querySelector('#close-book'),
  leftCorner=document.querySelector('.corner-left'), rightCorner=document.querySelector('.corner-right');
let current=0, busy=false, serial=0, turn=null, coverTurn=null, wheelUntil=0, hoverBlockedUntil=0;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const hoverStates=[];
let focusedContents=-1,articleReturnHash='#chapter-1',pendingArticleReturnHash=null;
const wallGroupBounds=[[100,65,450,420],[600,85,415,385],[1070,60,450,390],[280,470,400,375],[870,460,415,410]];
const spreads=bookChapters.map((c,i)=>({id:'chapter-'+(i+1),title:c.title,chapter:i}));

/* Tight, overlapping prints like a handful dropped on a table: [left %, top %, width %, angle] */
const clusterLayouts=[
 [[1,2,29,-6],[34,0,30,4],[70,3,27,6],[3,42,31,3],[34,37,28,-4],[63,46,34,-5]],
 [[14,2,32,-5],[52,0,32,4],[10,48,32,3],[50,50,32,-4]],
 [[0,2,48,-4],[52,4,39,5],[2,33,38,4],[40,52,47,-3],[67,42,32,6]],
 [[1,3,32,-5],[40,0,49,4],[8,50,31,4],[44,47,30,-4]],
 [[2,2,32,-5],[34,0,32,3],[66,5,32,6],[19,55,44,-3]]
];
function chapterHTML(index) {
  const c=bookChapters[index];
  return {
    left:`<section class="page-inner chapter-introduction"><p class="page-jp" lang="ja">${c.jp}</p><h1 class="page-title chapter-book-title">${c.title}</h1><div class="page-body chapter-body"><p>${c.intro}</p></div></section>`,
    right:`<section class="page-inner book-photo-page"><a class="book-cluster" href="${index===0?'#place-intro':'#read-'+(index+1)}" aria-label="Open ${c.title}"><span class="cluster-field cluster-${index}">${c.photos.map(([image,shape,label],i)=>{const [l,t,w,r]=clusterLayouts[index][i];return `<span class="cluster-print ${shape}" style="--l:${l};--t:${t};--w:${w};--r:${r}deg;--z:${i}"><img src="img/${image}.webp" alt="${label}" draggable="false" decoding="async"></span>`;}).join('')}</span></a></section>`
  };
}
function elementFromHTML(html) {
  const template=document.createElement('template');
  template.innerHTML=html;
  return template.content.firstElementChild;
}
// Reuse the same decoded images and page nodes throughout the book.
const pages=spreads.map((spread)=>{
  const html=chapterHTML(spread.chapter);
  return {left:elementFromHTML(html.left),right:elementFromHTML(html.right),ready:null};
});
const fontsReady=Promise.all([
  document.fonts.load('300 16px "Source Sans Variable"'),
  document.fonts.load('600 36px "Source Sans Variable"'),
  document.fonts.load('400 18px "Zen Maru Gothic"'),
  document.fonts.load('700 22px "HanziPen TC"')
]).catch(()=>{});
contentsView.innerHTML=contentsWallHTML();
const boardImage=new Image();boardImage.src='img/board.webp';
const boardReady=boardImage.decode().catch(()=>{});
function fitContents(){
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
      const destination=chapter===0?destinations[+photo.dataset.story]:null;
      photo.href=active?(destination?'#place-'+destination.slug:'#read-'+(chapter+1)):'#contents-chapter-'+(chapter+1);
      photo.tabIndex=active?0:-1;
      photo.setAttribute('aria-label',active?(destination?'Open '+destination.name:'Open '+bookChapters[chapter].title):'Zoom into '+bookChapters[chapter].title);
    });
    const label=group.querySelector('.contents-paper-label');
    label.tabIndex=index>=0?-1:0;
  });
  const panel=contentsView.querySelector('.contents-intro');
  panel.inert=index<0;panel.setAttribute('aria-hidden',String(index<0));
  if(index>=0){
    const chapter=bookChapters[index];
    panel.querySelector('.jp').textContent=chapter.jp;
    panel.querySelector('h1').textContent=chapter.title;
    panel.querySelector('.contents-intro-copy').replaceChildren(...contentsWallIntroductions[index].split('\n').filter(Boolean).map(text=>{
      const p=document.createElement('p');p.textContent=text;return p;
    }));
    panel.scrollTop=0;
  }
  fitContents();
}
new ResizeObserver(fitContents).observe(contentsView);
function prepareChapter(index) {
  const page=pages[index];
  return page.ready ||= Promise.all([fontsReady,...[page.left,page.right].flatMap(side=>Array.from(side.querySelectorAll('img'),img=>img.decode().catch(()=>{})))]);
}
function updateNavigation() {
  previous.disabled=current===0; next.disabled=current===pages.length-1;
  leftCorner.disabled=previous.disabled; rightCorner.disabled=next.disabled;
  document.querySelector('#spread-label').textContent=spreads[current].title;
  document.querySelector('#page-count').textContent=`${current+1} / ${bookChapters.length}`;
  previous.setAttribute('aria-label','Previous chapter');
  document.querySelector('#contents-toggle').setAttribute('aria-current','false');
  document.querySelector('#page-announcement').textContent=`${spreads[current].title}, chapter ${current+1} of ${bookChapters.length}`;
  document.title=spreads[current].title+' · Tokyo & Beyond';
}
function drawBook(index=current) {
  current=index;
  if(left.firstElementChild!==pages[index].left) left.replaceChildren(pages[index].left);
  if(right.firstElementChild!==pages[index].right) right.replaceChildren(pages[index].right);
  updateNavigation();
}
function stopHoverTimers() {
  hoverStates.forEach(state=>{clearTimeout(state.timer);state.timer=null;});
}
function clearSpotlight() {
  wallSpotlight(null);
}
function cancelMotion() {
  serial++;
  stopHoverTimers();
  for(const motion of [turn,coverTurn]) {motion?.animation?.cancel();motion?.leaf.remove();}
  turn=null; coverTurn=null; busy=false;
  book.classList.remove('turning');
  stage.classList.remove('book-opening','book-closing');
}
function setChapterAddress(index) {
  const hash='#'+spreads[index].id;
  if(location.hash!==hash) history.pushState(null,'',hash);
}
function route() {
  cancelMotion();
  const keyboardChapterEntry=document.activeElement?.matches('.contents-paper-label:focus-visible');
  const wasStory=!articleView.hidden&&!!articleView.querySelector('.chapterStory:not(.chapterPage)');
  const readMatch=location.hash.match(/^#read-([2-5])$/);
  const slug=location.hash.replace('#place-',''), destination=slug==='intro'?-1:destinations.findIndex(d=>d.slug===slug),
    match=location.hash.match(/^#chapter-([1-5])$/), focusMatch=location.hash.match(/^#contents-chapter-([1-5])$/), isArticle=!!readMatch||destination>=0||(slug==='intro'&&location.hash==='#place-intro'),
    isContents=!!focusMatch||['#contents','#wall','#index'].includes(location.hash), isBook=!!match;
  if(isArticle) {
    articleReturnHash=pendingArticleReturnHash||(focusedContents>=0?'#contents-chapter-'+(focusedContents+1):history.state?.articleReturnHash)||(readMatch?'#chapter-'+readMatch[1]:articleReturnHash);
    pendingArticleReturnHash=null;
    history.replaceState({...history.state,articleReturnHash},'');
  }
  if(isBook) articleReturnHash='#chapter-1';
  stage.hidden=isArticle||isContents; landing.hidden=false; reader.hidden=!isBook;
  articleView.hidden=!isArticle; contentsView.hidden=!isContents;
  stage.classList.toggle('book-open',isBook);
  document.body.classList.toggle('articleMode',isArticle);
  document.body.classList.toggle('contentsMode',isContents);
  cover.inert=isBook; closeButton.hidden=!isBook;
  document.querySelector('#contents-return').hidden=!isContents;
  clearSpotlight();
  if(isArticle) {
    if(readMatch){articleView.innerHTML=renderChapterPage(+readMatch[1]);bindChapterPage();}
    else if(!wasStory){articleView.innerHTML=renderChapterArticle();bindChapterArticle();}
    const returnNote=articleView.querySelector('.edgeNote.previous');
    returnNote.href=articleReturnHash;
    if(articleReturnHash.startsWith('#contents')) returnNote.innerHTML='<span>←</span> Back to the<br>photographs';
    document.title=(readMatch?moreChapters[+readMatch[1]].title:'A Route Through Tokyo and Beyond')+' · Tokyo & Beyond';
  } else if(isBook) {
    drawBook(+match[1]-1);
    prepareChapter(current);
  } else if(isContents) {
    updateContentsFocus(focusMatch?+focusMatch[1]-1:-1);
    if(focusMatch&&keyboardChapterEntry) contentsView.querySelector('.is-active .contents-print')?.focus({preventScroll:true});
    document.title=(focusedContents>=0?bookChapters[focusedContents].title:'Contents')+' · Tokyo & Beyond';
  } else document.title='Tokyo & Beyond · The Travel Book';
  if(!isContents) updateContentsFocus(-1);
  document.querySelector('#contents-toggle').setAttribute('aria-current',isContents?'page':'false');
  hoverBlockedUntil=performance.now()+350;
  if(isArticle&&!readMatch) storyGo(destination,wasStory); else window.scrollTo(0,0);
}

function createLeaf(direction,front,back) {
  const leaf=document.createElement('div');
  leaf.className='turning-leaf '+(direction===1?'forward':'backward');
  leaf.setAttribute('aria-hidden','true'); leaf.inert=true;
  const frontFace=document.createElement('div'), backFace=document.createElement('div');
  frontFace.className='leaf-face leaf-front'; backFace.className='leaf-face leaf-back';
  frontFace.append(front); backFace.append(back); leaf.append(frontFace,backFace);
  return leaf;
}
async function goTo(target) {
  if(busy||reader.hidden||target<0||target>=pages.length||target===current) return;
  busy=true; stopHoverTimers();
  const token=++serial;
  await prepareChapter(target);
  if(token!==serial) return;
  clearSpotlight();
  const direction=target>current?1:-1;
  // Moving existing nodes avoids image decoding and layout reconstruction mid-turn.
  const leaf=createLeaf(direction,direction===1?pages[current].right:pages[current].left,
    direction===1?pages[target].left:pages[target].right);
  if(direction===1) right.replaceChildren(pages[target].right);
  else left.replaceChildren(pages[target].left);
  book.append(leaf); book.classList.add('turning');
  const motion={leaf,animation:null}; turn=motion;
  motion.animation=leaf.animate([
    {transform:'rotateY(0deg)'}, {transform:`rotateY(${-direction*180}deg)`}
  ],{duration:reduced()?0:720,easing:'cubic-bezier(.33,0,.2,1)',fill:'forwards'});
  try {await motion.animation.finished;} catch {return;}
  if(token!==serial) return;
  // Commit both faces before removing the turning leaf, in the same paint.
  drawBook(target);
  setChapterAddress(target);
  leaf.remove();turn=null;book.classList.remove('turning');busy=false;
  hoverBlockedUntil=performance.now()+200;
}

async function animateCover(opening,index=current) {
  if(busy) return;
  busy=true; stopHoverTimers();
  const token=++serial;
  await prepareChapter(index);
  if(token!==serial) return;
  clearSpotlight(); drawBook(index); reader.hidden=false; cover.inert=true;
  const leaf=createLeaf(1,cover.querySelector('.cover-face').cloneNode(true),pages[index].left.cloneNode(true));
  leaf.classList.add('cover-turn');
  book.append(leaf);
  stage.classList.add(opening?'book-opening':'book-closing');
  stage.classList.toggle('book-open',opening);
  const motion={leaf,animation:null};coverTurn=motion;
  motion.animation=leaf.animate([
    {transform:`rotateY(${opening?0:-180}deg)`}, {transform:`rotateY(${opening?-180:0}deg)`}
  ],{duration:reduced()?0:850,easing:'cubic-bezier(.3,.05,.2,1)',fill:'forwards'});
  try {await motion.animation.finished;} catch {return;}
  if(token!==serial) return;
  stage.classList.remove('book-opening','book-closing');
  closeButton.hidden=!opening; reader.hidden=!opening; cover.inert=opening;
  if(opening) setChapterAddress(index);
  else {history.pushState(null,'','#cover');document.title='Tokyo & Beyond · The Travel Book';}
  leaf.remove();coverTurn=null;busy=false;hoverBlockedUntil=performance.now()+350;
}
// 不再有合上的书：开/合书交给首页贴纸层（landing-bloom.js 的 window.tbHome）——
// 打开时贴纸飞出、标题移到左侧、书直接以打开状态出现；合上时回到贴纸首页。
const openBook=(index=0)=>window.tbHome?window.tbHome.open(index):(location.hash='#chapter-'+(index+1)),
  closeBook=()=>window.tbHome?window.tbHome.close():(location.hash='#cover');
previous.addEventListener('click',()=>goTo(current-1));
next.addEventListener('click',()=>goTo(current+1));
leftCorner.addEventListener('click',()=>goTo(current-1));
rightCorner.addEventListener('click',()=>goTo(current+1));
cover.addEventListener('click',()=>openBook());
closeButton.addEventListener('click',closeBook);

// One page per entry: staying at an edge never queues another turn.
function bindHoverTurn(element,action,edgeOnly=false) {
  const state={inside:false,latched:false,timer:null};hoverStates.push(state);
  const leave=()=>{state.inside=false;state.latched=false;clearTimeout(state.timer);state.timer=null;};
  const enter=e=>{
    if(e.pointerType!=='mouse'||e.buttons!==0) return;
    const rect=element.getBoundingClientRect();
    const inside=!edgeOnly||e.clientX>=rect.right-36;
    if(!inside) {leave();return;}
    if(state.inside||state.latched) return;
    if(busy||element.disabled||performance.now()<hoverBlockedUntil) return;
    state.inside=true;
    state.timer=setTimeout(()=>{
      state.timer=null;
      if(!state.inside||state.latched||busy||element.disabled) return;
      state.latched=true; action();
    },180);
  };
  element.addEventListener('pointerenter',enter);
  element.addEventListener('pointermove',enter);
  element.addEventListener('pointerleave',leave);
  element.addEventListener('pointerdown',()=>{clearTimeout(state.timer);state.timer=null;state.latched=true;});
}
bindHoverTurn(leftCorner,()=>goTo(current-1));
bindHoverTurn(rightCorner,()=>goTo(current+1));
bindHoverTurn(cover,()=>openBook(),true);
book.addEventListener('dragstart',e=>e.preventDefault());
cover.addEventListener('dragstart',e=>e.preventDefault());
book.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)<Math.abs(e.deltaY)||Math.abs(e.deltaX)<18) return;
  e.preventDefault();
  if(busy||Date.now()<wheelUntil) return;
  wheelUntil=Date.now()+1000;goTo(current+(e.deltaX>0?1:-1));
},{passive:false});

function showContents() {
  if(location.hash!=='#contents') location.hash='contents';
}
document.querySelector('#contents-toggle').addEventListener('click',showContents);
function wallSpotlight(chapter) {
  const wall=contentsView.querySelector('.contents-board');
  const highlight=focusedContents<0&&chapter!==null;
  wall?.classList.toggle('has-highlight',highlight);
  wall?.querySelectorAll('[data-chapter]').forEach(group=>group.classList.toggle('highlighted',highlight&&group.dataset.chapter===chapter));
  if(chapter===null) wallPhotoSpotlight(null);
}
function wallPhotoSpotlight(story) {
  const on=focusedContents>=0&&story!==null;
  contentsView.classList.toggle('place-spotlight',on);
  contentsView.querySelectorAll('.contents-print').forEach(photo=>photo.classList.toggle('lit',on&&photo.closest('.contents-group').classList.contains('is-active')&&photo.dataset.story===story));
}
contentsView.addEventListener('pointerover',e=>{
  const group=e.target.closest('.contents-group');
  if(focusedContents<0) {if(group)wallSpotlight(group.dataset.chapter);}
  else {const photo=e.target.closest('.contents-print');if(photo)wallPhotoSpotlight(photo.dataset.story);}
});
contentsView.addEventListener('pointerout',e=>{
  const target=e.target.closest(focusedContents<0?'.contents-group':'.contents-print');
  if(target&&!target.contains(e.relatedTarget)) {if(focusedContents<0)wallSpotlight(null);else wallPhotoSpotlight(null);}
});
contentsView.addEventListener('focusin',e=>{
  if(focusedContents<0){const group=e.target.closest('.contents-group');if(group)wallSpotlight(group.dataset.chapter);}
  else {const photo=e.target.closest('.contents-print');if(photo)wallPhotoSpotlight(photo.dataset.story);}
});
contentsView.addEventListener('focusout',()=>{wallSpotlight(null);wallPhotoSpotlight(null);});
contentsView.addEventListener('dragstart',e=>e.preventDefault());
function spotlight(place) {
  if(busy) return;
  right.querySelectorAll('[data-place]').forEach(a=>a.classList.toggle('selected',a.dataset.place===place));
  right.querySelector('.book-photo-field')?.classList.toggle('has-selection',place!==null);
}
right.addEventListener('pointerover',e=>{const a=e.target.closest('[data-place]');if(a) spotlight(a.dataset.place);});
right.addEventListener('pointerout',e=>{if(e.target.closest('[data-place]')) spotlight(null);});
right.addEventListener('focusin',e=>{const a=e.target.closest('[data-place]');if(a) spotlight(a.dataset.place);});
right.addEventListener('focusout',()=>spotlight(null));
right.addEventListener('click',e=>{if(e.target.closest('.book-cluster')) pendingArticleReturnHash='#chapter-'+(current+1);});
addEventListener('keydown',e=>{
  if(!articleView.hidden) return;
  if(!contentsView.hidden) {if(e.key==='Escape') location.hash=focusedContents>=0?'contents':'cover';return;}
  if(e.key==='ArrowRight') {e.preventDefault();if(reader.hidden) openBook();else goTo(current+1);}
  if(e.key==='ArrowLeft'&&!reader.hidden) {e.preventDefault();goTo(current-1);}
  if(e.key==='Escape'&&!reader.hidden) closeBook();
});
addEventListener('hashchange',route);
route();
prepareChapter(0);
const warmRemaining=()=>{for(let i=1;i<pages.length;i++) prepareChapter(i);for(const img of contentsView.querySelectorAll('img')) img.decode().catch(()=>{});};
if('requestIdleCallback' in window) requestIdleCallback(warmRemaining,{timeout:1200});
else setTimeout(warmRemaining,250);
