/* Credits & Sources page (#credits). Every source keeps its hyperlink; external links open in a new tab. */
const creditsData = {
  images: [
    { org: 'The Metropolitan Museum of Art', items: [
      ['Long-Sleeved Kimono with Hydrangeas and Cherry Blossoms', 'https://www.metmuseum.org/art/collection/search/61846'],
      ['Kimono with Pines and Mist', 'https://www.metmuseum.org/art/collection/search/76984'],
      ['Kimono with Pines, Bamboo, and Plum', 'https://www.metmuseum.org/art/collection/search/76985']] },
    { org: 'Los Angeles County Museum of Art', items: [
      ['Woman’s Ceremonial Outer Kimono', 'https://collections.lacma.org/object/44090']] },
    { org: 'Nanaoh', jp: '七緒', items: [
      ['Summer Kimono, 2025', 'https://www.president.co.jp/nanaoh/article/information/5588/']] },
    { org: 'Hyoutandou', jp: 'ひょうたん堂', items: [
      ['Indigo Nagoya Obi', 'https://hyoutanndou.official.ec/items/138922482']] }
  ],
  text: [
    { org: 'Japan National Tourism Organization (JNTO)', items: [
      ['Meiji Jingu Shrine', 'https://www.japan-travel.cn/spot/1666/']] },
    { org: 'Advantour', items: [
      ['Sensō-ji Temple, Tokyo', 'https://www.advantour.com/japan/tokyo/senso-ji-temple.htm']] }
  ],
  design: [
    { items: [['PAPERSKY — Local Guides', 'https://papersky.jp/en/category/local-guides-en/']] }
  ]
};

function creditsSources(groups) {
  return groups.map(g => `<div class="cr-source">
      ${g.org ? `<h3>${g.org}${g.jp ? ` <span lang="ja">(${g.jp})</span>` : ''}</h3>` : ''}
      <ul>${g.items.map(([title, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${title}<span class="cr-arrow" aria-hidden="true">↗</span></a></li>`).join('')}</ul>
    </div>`).join('');
}

function renderCredits() {
  const row = (label, body) => `<section class="cr-row"><h2 class="cr-label">${label}</h2><div class="cr-body">${body}</div></section>`;
  return `<article class="credits-page" aria-labelledby="credits-title">
    <div class="cr-head">
      <p class="cr-jp" lang="ja">クレジット・出典</p>
      <h1 id="credits-title">Credits &amp; Sources</h1>
    </div>
    ${row('About the Project', `<p class="cr-name">Tokyo &amp; Beyond <span lang="ja">東京の旅</span></p>
      <p>Tokyo &amp; Beyond is an interactive travel guide exploring Tokyo through its landmarks, local culture, and everyday details. Inspired by personal travel journals, the project combines photography, storytelling, and interactive experiences to capture the feeling of traveling through Japan.</p>`)}
    ${row('Design &amp; Editorial', `<p class="cr-name">Carol Hao</p>`)}
    ${row('Course', `<p class="cr-lines">Core 3: Design Studio<br>BFA Communication Design<br>Parsons School of Design<br>The New School<br>Fall 2026</p>`)}
    ${row('Typography', `<ul class="cr-type">
      <li style="font-family:var(--body)">Source Sans Variable</li>
      <li style="font-family:var(--title)">Zen Maru Gothic</li>
      <li style="font-family:var(--notes)">HanziPen TC</li></ul>`)}
    ${row('Image Credits', creditsSources(creditsData.images))}
    ${row('Text &amp; Research', creditsSources(creditsData.text))}
    ${row('Design References', creditsSources(creditsData.design))}
    ${row('AI Assistance', `<p>Selected maps and stickers were created with AI assistance.</p>`)}
    ${row('Copyright', `<p>Created as an academic project for educational purposes.<br>All third-party images and materials belong to their respective rights holders.</p><p class="cr-copy">© 2026 Carol Hao</p>`)}
  </article>`;
}
