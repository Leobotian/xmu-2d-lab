const catalog = [...papers].sort((a,b) => b.year - a.year);
const facets = {
  year: ['发表年份', [...new Set(catalog.map(p => String(p.year)))]],
  topic: ['研究主题', [...new Set(catalog.flatMap(p => p.topics))]],
  journal: ['期刊', [...new Set(catalog.map(p => p.journal))]]
};

function normalizeTerm(value) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\s*‐‑–-]/g, '');
}
const indexText = new Map(catalog.map(p => [p, normalizeTerm(
  [p.title, p.authors, p.year, p.journal, p.volume, p.doi, ...p.topics, p.summary].join('|')
)]));
function findPapers(query, selected) {
  const terms = query.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').split(/\s+/).map(normalizeTerm);
  return catalog.filter(p => terms.every(t => indexText.get(p).includes(t)) &&
    (!selected.year.size || selected.year.has(String(p.year))) &&
    (!selected.topic.size || p.topics.some(t => selected.topic.has(t))) &&
    (!selected.journal.size || selected.journal.has(p.journal)));
}
function libraryPage() {
  const filters = Object.entries(facets).map(([key,[title,options]]) =>
    '<fieldset class="facet facet-' + key + '"><legend>' + title + '</legend><div>' +
    options.map(value => '<button type="button" data-facet="' + key + '" aria-pressed="false">' +
      value + '</button>').join('') + '</div></fieldset>').join('');
  return `<div class="inner shell archive">
    <div class="archive-heading">
      ${pageTitle('PUBLICATIONS','论文库',copy.paperIntro)}
      <a class="source-link" href="#/results/awards">获奖信息</a>
    </div>
    <div class="archive-grid">
      <aside class="archive-tools" aria-label="搜索与筛选">
        <div class="archive-search">
          <label><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
          <input type="search" aria-label="搜索论文" placeholder="标题、作者、期刊或 DOI" autocomplete="off"></label>
          <button type="button" class="show-filters" aria-expanded="false" aria-controls="facets">筛选</button>
        </div>
        <div id="facets">${filters}</div>
      </aside>
      <section class="catalog" aria-label="论文列表">
        <div class="catalog-bar"><span role="status" id="paper-count"></span>
          <button type="button" class="clear-filters" hidden>清除筛选</button>
          <a href="${links.papers}" class="source-link">物理学院目录</a><a href="${links.materialsPapers}" class="source-link">材料学院目录</a>
        </div>
        <div id="paper-results"></div>
      </section>
    </div>
  </div>`;
}
function publicationEntry(p) {
  return `<article class="publication">
    <div class="citation"><strong lang="en">${p.journal}</strong><span>${p.volume}</span><time>${p.year}</time></div>
    <h2 lang="en"><a href="#/results/paper/${p.id}">${p.title}</a></h2>
    <p class="authors" lang="en">${p.authors.replace(/(?:Bo Tian|Junzhu Li)\*?/g,'<b>$&</b>')}</p>
    <p class="summary">${p.summary}</p>
    <div class="pub-foot"><div>${p.topics.map(tag => '<span>'+tag+'</span>').join('')}</div>
      ${p.publisher||p.source ? `<a href="${p.publisher || p.source}" target="_blank" rel="noopener" aria-label="打开原文 ${p.title}">${p.publisher ? '期刊原文' : '厦大记录'}</a>` : ''}
      <a href="#/results/paper/${p.id}">详情</a>
    </div>
  </article>`;
}

let savedCatalog;
function bindCatalog(restore) {
  const archive = main.querySelector('.archive');
  if (!archive) return () => {};
  const search = archive.querySelector('input');
  const reset = archive.querySelector('.clear-filters');
  const toggle = archive.querySelector('.show-filters');
  const buttons = [...archive.querySelectorAll('[data-facet]')];
  const results = archive.querySelector('#paper-results');
  const count = archive.querySelector('#paper-count');
  const selected = restore && savedCatalog ? savedCatalog.selected : {year:new Set(),topic:new Set(),journal:new Set()};
  if (restore && savedCatalog) {
    search.value = savedCatalog.query;
    archive.classList.toggle('expanded',savedCatalog.expanded);
    toggle.setAttribute('aria-expanded',savedCatalog.expanded);
  }

  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduceMotion.matches || target.matches(':focus-within')) continue;
      target.animate([
        { opacity:0, transform:'translate3d(0,48px,0)' },
        { opacity:1, transform:'none' }
      ], {duration:590, delay:delay++ * 70, fill:'backwards', easing:'cubic-bezier(.2,.75,.24,1)'});
    }
  }, {rootMargin:'0px 0px -12px', threshold:0});
  function refresh(interactive = true) {
    observer.disconnect();
    const items = findPapers(search.value,selected);
    for (const btn of buttons) btn.setAttribute('aria-pressed', selected[btn.dataset.facet].has(esc(btn.textContent)));
    const n = Object.values(selected).reduce((total,set) => total + set.size,0);
    toggle.textContent = n ? '筛选 (' + n + ')' : '筛选';
    reset.hidden = !n && !search.value;
    count.textContent = '共 ' + items.length + ' 篇论文';
    results.innerHTML = items.map(publicationEntry).join('') ||
      '<div class="no-papers"><h2>没有匹配的论文</h2><p>请更换关键词，或清除筛选条件。</p></div>';
    if (interactive && archive.querySelector('.catalog-bar').getBoundingClientRect().top < 78)
      archive.querySelector('.archive-grid').scrollIntoView({behavior:'instant'});
    if (!reduceMotion.matches) {
      for (const el of results.children) {
        if (interactive || el.getBoundingClientRect().top >= innerHeight - 12) observer.observe(el);
      }
    }
  }
  search.addEventListener('input', () => refresh());
  for (const btn of buttons) btn.addEventListener('click', () => {
    const set = selected[btn.dataset.facet];
    const value = esc(btn.textContent);
    if (set.has(value)) set.delete(value);
    else set.add(value);
    refresh();
  });
  reset.addEventListener('click', () => {
    for (const set of Object.values(selected)) set.clear();
    search.value = '';
    refresh();
    search.focus({preventScroll:true});
  });
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded',archive.classList.toggle('expanded')));
  refresh(false);
  if (restore && savedCatalog) window.scrollTo({top:savedCatalog.top,behavior:'instant'});
  return () => {
    savedCatalog = {query:search.value, selected, top:scrollY, expanded:archive.classList.contains('expanded')};
    observer.disconnect();
  };
}
