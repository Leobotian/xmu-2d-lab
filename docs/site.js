const main = document.getElementById('content');
const navigation = document.getElementById('navigation');
const menuToggle = document.querySelector('.menu-toggle');
let disposePage = () => {};
let pageMotion;
let pageTransition;
let renderVersion = 0;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const sourceLink = (href, label = '查看厦大原文') => !href ? '' : '<a class="source-link" href="' + href + '">' + label + '</a>';
const listOf = items => '<ul class="detail-list">' + items.map(item => '<li>' + item + '</li>').join('') + '</ul>';
const date = value => '<time datetime="' + value + '">' + value.replaceAll('-', '.') + '</time>';
const more = (href, label) => '<a class="more" href="' + href + '">' + label + '<span aria-hidden="true">＋</span></a>';
const label = text => '<p class="eyebrow">' + text + '</p>';

function sectionTitle(en, title, action = '') {
  return '<div class="section-header"><div>' + label(en) + '<h2>' + title + '</h2></div>' + action + '</div>';
}

function pageTitle(en, title, intro = '') {
  return '<header class="page-title">' + label(en) + '<h1>' + title + '</h1>' + (intro ? '<p class="page-intro">' + intro + '</p>' : '') + '</header>';
}

function back(href, title) {
  return '<a class="back" href="' + href + '"><span aria-hidden="true">‹</span> 返回' + title + '</a>';
}

function directionName(item) {
  return '<span class="direction-name" lang="en"><span class="direction-number">' + item.number + '</span><span>' + item.en + '</span></span>';
}

function researchCards() {
  return '<div class="research-grid">' + research.map(item =>
    '<a class="research-card" href="#/research/' + item.id + '">' +
      '<div class="card-image"><img loading="lazy" width="1122" height="698" src="' + item.photo + '?v=13" alt=""></div>' +
      '<div class="research-copy">' + label(directionName(item)) + '<h3>' + item.short + '</h3><p>' + item.intro +
      '</p><span class="card-more" aria-hidden="true">＋</span></div></a>'
  ).join('') + '</div><p class="image-note">研究配图为概念示意</p>';
}

function paperRows(items) {
  return '<ul class="paper-list">' + items.map(item =>
    '<li><a href="#/results/paper/' + item.id + '"><span class="journal">' + item.journal + '</span>' +
    '<span class="paper-title" lang="en">' + item.title + '</span><span class="paper-year">' +
    item.year + '<span class="row-icon" aria-hidden="true">＋</span></span></a></li>'
  ).join('') + '</ul>';
}

function leaderCard() {
  return [leader].map(investigatorCard).join('');
}
function investigatorCard(leader) {
  return '<div class="leader-card"><div class="leader-mark"><img src="' + leader.photo + '" alt="' + leader.name + '" loading="lazy"></div>' +
    '<div class="leader-copy">' + label('PRINCIPAL INVESTIGATOR') + '<h3>' + leader.name + ' <span lang="en">' + leader.en + '</span></h3>' +
    '<p class="leader-role">' + leader.role + ' · ' + schoolLabel(leader) + '</p><p>' + leader.summary + '</p>' +
    more('#/team/' + leader.id, '查看导师介绍') + '</div></div>';
}

function peopleGroups() {
  return groups.map(group => '<section class="team-group">' + sectionTitle(group.en, group.name) +
    '<div class="people-grid">' + group.people.map(person => '<a class="person" href="#/team/' + person.id +
      '">' + portrait(person) + '<div><strong>' + person.name + '</strong><span class="school">' + schoolLabel(person) + '</span><small>' + person.topic +
      '</small></div><span class="row-icon" aria-hidden="true">＋</span></a>').join('') + '</div></section>').join('');
}

function portrait(person,large=false) {
  const cls=large?'profile-photo':'person-photo';
  return person.photo ? '<img class="'+cls+'" alt="'+person.name+'" loading="lazy" src="'+person.photo+'">' :
    '<span class="'+cls+' initial-avatar">'+person.name.slice(0,1)+'</span>';
}

function collaboratorCards(duplicate=false) {
  return partners.map(p=>'<a class="person collaborator" href="#/team/'+p.id+'"'+(duplicate?' tabindex="-1"':'')+'>'+
    portrait(p)+'<div><strong>'+p.name+'</strong><small>'+p.info+'</small></div><span class="row-icon" aria-hidden="true">＋</span></a>').join('');
}

function collaboratorGrid() {
  return '<div class="people-grid collaborator-grid">' + collaboratorCards() + '</div>';
}

function collaboratorMarquee() {
  return '<div class="collaborator-marquee"><div class="collaborator-track">' +
    '<div class="people-grid collaborator-set">' + collaboratorCards() + '</div>' +
    '<div class="collaborator-set collaborator-copy" aria-hidden="true">' + collaboratorCards(true) + '</div>' +
    '</div></div>';
}

function projectRows() {
  return '<div class="project-grid">' + projects.map(item => '<a href="#/research/' + item.id + '" class="project-card">' +
    date(item.date) + '<h3>' + item.project + '</h3><p>' + item.intro + '</p>' +
    '<span class="row-icon" aria-hidden="true">＋</span></a>').join('') + '</div>';
}

const reelURL='./assets/elements.mp4?v=13';
const reelEnd='./assets/reel-end.webp?v=13';
const reelStart='./assets/start.webp?v=13';
const filmCover='./assets/group-cover.webp';
const groupFilm='./assets/group-film.mp4';
function reelSection(){
  return `<section class="reel" aria-label="化学气相沉积系统演示">
    <div class="reel-stage">
      <img class="reel-end" alt="化学气相沉积系统的管式炉、样品架与真空系统" src="${reelEnd}">
      <video muted playsinline disablepictureinpicture preload="auto" poster="${reelStart}" src="${reelURL}" aria-hidden="true"></video>
      <button type="button" class="reel-play" hidden>播放短片</button>
    </div>
  </section>`;
}
function filmSection(){
  return `<section class="film-section" aria-labelledby="film-heading">
    <div class="shell cinema">
      <header class="cinema-intro">
        <p class="eyebrow">LAB FILM</p>
        <h2 id="film-heading">${copy.filmTitle||'AI自主实验室'}</h2>
        <p class="film-caption">${copy.filmCaption||''}</p>
        <span class="film-time" hidden></span>
      </header>
      <div class="film-screen">
        <video playsinline preload="metadata" aria-label="${copy.filmCaption||copy.filmTitle||'AI自主实验室'}" ${copy.filmFile?'':'poster="'+filmCover+'"'} src="${copy.filmFile||groupFilm}"></video>
        <button class="film-play" aria-label="播放AI自主实验室"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4.4a1 1 0 0 1 1.52-.85l12.2 7.6a1 1 0 0 1 0 1.7l-12.2 7.6A1 1 0 0 1 6 19.6z"/></svg></button>
        <p class="film-error" hidden>无法播放视频，请刷新页面或更换浏览器。</p>
      </div>
    </div>
  </section>`;
}
function bindFilms(){
  const section=main.querySelector('.reel');
  const film=main.querySelector('.film-screen video');
  if(!section&&!film)return ()=>{};
  const ctrl=new AbortController(),signal=ctrl.signal;
  if(film){
    const play=main.querySelector('.film-play'),time=main.querySelector('.film-time');
    const metadata=()=>{
      if(!Number.isFinite(film.duration))return;
      const seconds=Math.round(film.duration);
      time.textContent=[Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
      time.hidden=false;
    };
    const error=()=>{
      main.querySelector('.film-error').hidden=false;
      play.hidden=true;
    };
    film.addEventListener('loadedmetadata',metadata,{signal});
    film.addEventListener('error',error,{signal});
    if(film.error)error();
    metadata();
    play.addEventListener('click',()=>{
      film.controls=true;
      play.hidden=true;
      film.play().catch(()=>{if(!signal.aborted)play.hidden=false});
    },{signal});
    film.addEventListener('ended',()=>{play.hidden=false;film.controls=false},{signal});
  }
  if(section)attachReel(section,signal);
  return ()=>{ctrl.abort();film?.pause()};
}
function labSection() {
  return `<section id="ai-lab" class="lab-section section">
    <div class="shell">
      ${sectionTitle('INTERACTIVE LAB TOUR', copy.lab, more(labURL+'?lang='+lang, '独立打开全景'))}
      <p class="lab-description">${copy.labIntro}</p>
      <div class="lab-frame-wrap">
        <iframe class="lab-frame" sandbox="allow-scripts allow-pointer-lock" src="${labURL}?embedded=1&lang=${lang}" title="XMU 2D AI LAB 三维实验室导览" loading="lazy" allow="fullscreen" allowfullscreen></iframe>
      </div>
    </div>
  </section>`;
}

function homePage() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-inner shell"><div class="hero-copy">
      <p class="hero-affiliation"><span></span>${copy.affiliation}</p>
      <h1 id="hero-title">${copy.line1}<br><span>${copy.line2}</span></h1>
      <p class="hero-name">${copy.name}</p>
      <p class="hero-description">${copy.description}</p>
      <div class="hero-links">
        <a class="primary" href="#/research">${copy.primary}</a>
      </div>
    </div></div>
    <figure class="atomic-scene">
      <canvas tabindex="0" aria-label="二维蜂窝原子层。原子从晶格脱离，新的原子飘入空位并形成化学键。移动鼠标可带动附近晶格，也可按住一颗原子拖动。键盘可按空格抓住原子、用方向键移动、按 Esc 松开。"></canvas>
      <figcaption class="scene-caption"><span>${copy.caption}</span><span class="scene-mouse">移动鼠标 · 按住原子拖动</span><span class="scene-touch">抓住一颗原子拖动</span></figcaption>
    </figure>
  </section>
  ${reelSection()}
  <section class="section shell">
    ${sectionTitle('RESEARCH', copy.research, more('#/research', '全部研究'))}
    ${researchCards()}
  </section>
  <section class="section publication-section">
    <div class="shell">
      <div class="highlights">
        <div class="home-leader">
          ${sectionTitle('PRINCIPAL INVESTIGATOR', copy.investigator)}
          ${leaderCard()}
        </div>
        <div class="home-papers">
          ${sectionTitle('PUBLICATIONS', copy.outputs, more('#/results', '进入论文库'))}
          ${paperRows(papers.filter(p=>p.featured>0).sort((a,b)=>a.featured-b.featured))}
        </div>
      </div>
    </div>
  </section>
  ${filmSection()}
  ${labSection()}
  <section class="section shell">
    ${sectionTitle('RESEARCH PROJECTS', copy.projects, more('#/research/projects', '项目详情'))}
    ${projectRows()}
  </section>
  <section class="section shell home-team">
    ${sectionTitle('PEOPLE', copy.people, more('#/team', '团队介绍'))}
    ${peopleGroups()}
    ${lifeSection()}
  </section>
  <section class="section collaborators-section">
    <div class="shell">
      ${sectionTitle('COLLABORATORS', copy.friends)}
      ${collaboratorMarquee()}
    </div>
  </section>`;
}

function researchPage(subpage) {
  if (subpage === 'projects') {
    return '<div class="shell inner">' + back('#/research', '研究方向') + pageTitle('RESEARCH PROJECTS', copy.projects) +
      '<div class="project-list">' + projects.map(item => '<article>' + date(item.date) + '<h2>' + item.project +
      '</h2><p>' + item.body + '</p><div class="source-stack">' + sourceLink('#/research/' + item.id, '查看研究方向') +
      sourceLink(item.projectSource, '查看原项目页面') + '</div></article>').join('') + '</div></div>';
  }
  const aliases = {wafer:'growth','deep-uv':'optoelectronics','direct-growth':'optoelectronics'};
  const item = research.find(entry => entry.id === (aliases[subpage] || subpage));
  if (item) {
    return '<div class="shell inner">' + back('#/research', '研究方向') + '<div class="detail-grid"><article>' +
      pageTitle(directionName(item), item.title, item.intro) + '<div class="prose"><p>' + item.body + '</p><h2>重点研究</h2>' +
      listOf(item.topics) + '<div class="source-stack">' + sourceLink(item.source) + sourceLink(item.projectSource, '原站科研项目') +
      '</div></div></article><figure class="detail-image"><img src="' + item.photo + '?v=13" alt="' + (item.caption||item.short) + '"><figcaption>'+(item.caption||'研究方向概念示意')+'</figcaption></figure></div></div>';
  }
  if (subpage) return missingPage();
  return '<div class="shell inner">' + pageTitle('RESEARCH', '研究方向', copy.researchIntro) +
    '<div class="subnav">' + more('#/research/projects', copy.projects) + more('#/lab', copy.lab) + '</div>' +
    researchCards() + '</div>';
}

function teamPage(subpage) {
  const leader=investigators.find(p=>p.id===subpage);
  if (leader) {
    const materials=leader===coLeader;
    const email=materials?leader.email:links.email;
    return '<div class="shell inner">' + back('#/team', copy.people) + pageTitle(materials?'PROFESSOR':'PRINCIPAL INVESTIGATOR', leader.name+' <span class="duplicate-name" lang="en">'+leader.en+'</span>', leader.role+(lang==='en'?' · Xiamen University · ':' · 厦门大学')+leader.school) +
      '<div class="detail-grid"><article class="prose">' + leader.bio.map(paragraph => '<p>' + paragraph + '</p>').join('') +
      '<h2>教育与工作经历</h2><dl class="history">' + leader.history.map(([years, position]) =>
        '<div><dt>' + years + '</dt><dd>' + position + '</dd></div>').join('') +
      '</dl><div class="source-stack">' + sourceLink(leader.source,'学院主页') +
      '</div></article><aside class="contact-panel"><img class="profile-photo" src="' + leader.photo + '" alt="' + leader.name + '"><h2>联系方式</h2><a href="mailto:' + email +
      '">' + email + '</a><p>' + (materials?'厦门大学'+leader.school:copy.address) + '</p></aside></div></div>';
  }
  if (subpage === archivedMember.id) {
    return '<div class="shell inner">' + back('#/team', copy.people) + pageTitle('ARCHIVE', archivedMember.name) +
      '<article class="prose"><p>' + archivedMember.info + '</p>' + sourceLink(archivedMember.source) + '</article></div>';
  }
  if (subpage) {
    const group = groups.find(entry => entry.people.some(person => person.id === subpage));
    const person = group?.people.find(entry => entry.id === subpage) || partners.find(p=>p.id===subpage);
    if (!person) return missingPage();
    return '<div class="shell inner">' + back('#/team', copy.people) + pageTitle(group?.en||'COLLABORATOR',person.name,[person.school,person.info].filter(Boolean).join(' · ')) +
      '<div class="member-profile">'+portrait(person,true)+'<article class="prose">'+
      (person.topic?'<h2>研究方向</h2><p>'+person.topic+'</p>':'')+
      (person.bio?'<h2>个人简介</h2><p>'+person.bio+'</p>':'')+
      (person.education?'<h2>教育经历</h2><p>'+person.education+'</p>':'')+
      (!group?sourceLink(person.source,'个人主页'):person.group.includes('教授')?sourceLink(person.source,'学院主页'):'')+'</article></div></div>';
  }
  return '<div class="shell inner">' + pageTitle('PEOPLE', copy.people) + leaderCard() +
    peopleGroups() + lifeSection() + '<section class="team-group">' + sectionTitle('COLLABORATORS', copy.friends) +
    collaboratorGrid() + '</section><div class="source-stack team-sources">' + sourceLink(links.team, '物理学院团队') + sourceLink(links.materialsTeam, '材料学院团队') +
    sourceLink(links.overview, '物理学院团队总览') + sourceLink('#/team/' + archivedMember.id, '早期成员记录') + '</div></div>';
}

function galleryPage(){
  return '<div class="shell inner">'+pageTitle('LAB GALLERY',copy.navGallery)+
    '<div class="gallery-bar"><div role="group" aria-label="图片分类">'+
    ['全部',...new Set(gallery.map(p=>p.category))].map((c,i)=>
      '<button type="button" data-filter="'+i+'" aria-pressed="'+(i===0)+'">'+c+'</button>').join('')+
    '</div>'+more('#/lab','三维实验室')+'</div><div class="gallery-grid">'+
    gallery.map((p,i)=>'<figure><button type="button" class="gallery-tile" data-image="'+i+'" aria-label="放大查看'+p.title+'">'+
      '<img src="'+p.photo+'" loading="lazy" decoding="async" alt="'+p.title+'"><span aria-hidden="true">＋</span></button>'+
      '<figcaption>'+p.title+'</figcaption></figure>').join('')+
    '</div><div class="source-stack">'+sourceLink(links.equipment,'厦大实验设备原图集')+'</div>'+
    '<dialog class="lightbox" aria-label="查看实验室图片"><div class="viewer-image"></div>'+
    '<button aria-label="关闭" class="dismiss">×</button><div class="viewer-bar"><button aria-label="上一张">←</button>'+
    '<div aria-live="polite"></div><button aria-label="下一张">→</button></div></dialog></div>';
}
function bindGallery(){
  const modal=main.querySelector('.lightbox');
  if(!modal)return;
  const filters=[...main.querySelectorAll('[data-filter]')];
  const tiles=[...main.querySelectorAll('[data-image]')];
  let current=0,shown=tiles;
  function show(pos){
    current=(pos+shown.length)%shown.length;
    const p=gallery[shown[current].dataset.image];
    const frame=modal.querySelector('.viewer-image');
    frame.classList.remove('unavailable');
    frame.innerHTML='<img alt="'+p.title+'" src="'+p.photo+'">';
    modal.querySelector('[aria-live]').innerHTML='<strong>'+p.title+'</strong><small>'+(current+1)+' / '+shown.length+
      (p.source?'　<a target="_blank" rel="noopener noreferrer" href="'+p.source+'">查看厦大原图 ↗</a>':'')+'</small>';
    if(!modal.open)modal.showModal();
  }
  filters.forEach((f,i)=>f.onclick=()=>{
    filters.forEach(b=>b.setAttribute('aria-pressed',String(f===b)));
    shown=tiles.filter((t,j)=>{
      const visible=!i||gallery[j].category===esc(f.textContent);
      t.parentElement.hidden=!visible;
      return visible;
    });
  });
  tiles.forEach(t=>t.onclick=()=>show(shown.indexOf(t)));
  const [close,prev,next]=modal.querySelectorAll('button');
  close.onclick=()=>modal.close();
  prev.onclick=()=>show(current-1);
  next.onclick=()=>show(current+1);
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  modal.onkeydown=e=>{
    if(e.key==='ArrowLeft')prev.click();
    if(e.key==='ArrowRight')next.click();
  };
}

function tabs(items, current, ariaLabel) {
  return '<nav class="tabs" aria-label="' + ariaLabel + '">' +
    items.map(([href, title, id]) => '<a href="' + href + '"' +
      (current === id ? ' aria-current="page"' : '') + '>' + title + '</a>').join('') + '</nav>';
}

function resultsPage(tab, paperId) {
  if (tab === 'paper') {
    const paper = papers.find(item => item.id === paperId);
    if (!paper) return missingPage();
    return '<div class="shell inner">' + back('#/results', '论文库') +
      '<article class="paper-detail">' + pageTitle(paper.journal, '<span lang="en">' + paper.title + '</span>', paper.year + (paper.volume?' · '+paper.volume:'')) +
      '<div class="prose"><p>' + paper.summary + '</p><h2>作者</h2><p lang="en">' + paper.authors + '</p>' + (paper.authors.includes('*')?'<p class="caption">* 通讯作者</p>':'') +
      (paper.note ? '<p>' + paper.note + '</p>' : '') + '<div class="source-stack">' + sourceLink(paper.source, '查看厦大论文记录') +
      (paper.publisher ? sourceLink(paper.publisher, paper.doi ? 'DOI ' + paper.doi : '访问期刊原文') : '') + '</div></div></article></div>';
  }
  if (tab && tab !== 'awards') return missingPage();
  if (!tab) return libraryPage();
  return '<div class="shell inner">' + pageTitle('RESEARCH OUTPUT', '论文成果') +
    tabs([['#/results', '论文库', 'papers'], ['#/results/awards', '获奖信息', 'awards']], 'awards', '成果分类') +
    '<div class="empty"><h2>暂无获奖条目</h2><p></p>' +
    sourceLink(links.awards, '访问原站获奖栏目') + '</div></div>';
}

function newsPage(tab,item) {
  const labels={notices:'通知公告',updates:'新闻资讯'};
  if (tab && !Object.hasOwn(labels,tab)) return missingPage();
  const list=news.filter(n=>!tab||tab===n.kind).sort((a,b)=>b.date.localeCompare(a.date));
  if(item){
    const n=list.find(n=>n.id===item);
    if(!n)return missingPage();
    return '<div class="shell inner">'+back('#/news/'+tab,labels[tab])+'<article>'+
      pageTitle(n.kind==='notices'?'LAB NOTICE':'LAB NEWS',n.title)+'<div class="prose">'+date(n.date)+
      (n.photo?'<img class="news-photo" alt="" src="'+n.photo+'">':'')+'<p>'+n.body+'</p><div class="source-stack">'+
      (item==='recruitment'?sourceLink('#/join','查看申请方式'):'')+(n.kind==='notices'?'':sourceLink(n.source,'阅读原文'))+'</div></div></article></div>';
  }
  return '<div class="shell inner">'+pageTitle('LAB NEWS','新闻与公告')+tabs([
    ['#/news','全部动态',''],['#/news/updates','新闻资讯','updates'],['#/news/notices','通知公告','notices']
  ],tab,'新闻分类')+'<div class="news-list">'+(list.map(n=>'<a class="notice-row" href="#/news/'+n.kind+'/'+n.id+'"><span class="notice-type">'+labels[n.kind]+'</span>'+date(n.date)+'<strong>'+n.title+'</strong><span class="row-icon" aria-hidden="true">＋</span></a>').join('')||'<p class="empty">暂无内容</p>')+'</div></div>';
}

function joinPage() {
  return '<div class="shell inner">' + pageTitle('JOIN THE LAB', '加入我们', copy.joinIntro) +
    '<div class="detail-grid"><article class="prose join-prose"><h2>研究生招收方向</h2><p>' + copy.disciplines + '</p>' +
    '<h2>欢迎具备这些研究背景</h2>' + listOf(recruitment.fields) + '<h2>优先考虑的经验</h2>' + listOf(recruitment.preferred) +
    '<h2>博士后待遇</h2>' + listOf(recruitment.benefits) + '<h2>申请材料</h2>' + listOf(recruitment.documents) +
    '<p>请在邮件主题注明申请类别。</p>' + listOf(recruitment.subjects) +
    '</article><aside class="contact-panel"><h2>提交申请</h2><p>将申请材料发送给课题组。</p><a class="primary" href="mailto:' +
    links.email + '">发送申请邮件</a><a class="email-link" href="mailto:' + links.email + '">' + links.email + '</a></aside></div></div>';
}

function missingPage() {
  return '<div class="shell inner">' + pageTitle('XMU 2D LAB', '找不到这个页面') + '<a class="primary" href="#/">返回首页</a></div>';
}

function setMenu(expanded) {
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menuToggle.setAttribute('aria-label', expanded ? '关闭导航' : '打开导航');
  document.querySelector('.header').classList.toggle('menu-open', expanded);
}

function bindSectionMotion() {
  const marquee = main.querySelector('.collaborator-marquee');
  const sections = [...main.querySelectorAll('.hero ~ .section')];
  if (!sections.length) return () => {};
  const hero = main.querySelector('.hero');
  const reel = main.querySelector('.reel');
  const targets = [hero,reel,...sections];
  const header = document.querySelector('.header');
  let frame = 0;
  const clamp = n => Math.max(0, Math.min(1,n));
  // Read geometry from the untransformed sections, then update their contents.
  function paint() {
    frame = 0;
    const top = header.offsetHeight;
    const height = Math.max(1,innerHeight - top);
    const rects = targets.map(el => el.getBoundingClientRect());
    const band = Math.max(1,Math.min(190, height * .25));
    targets.forEach((el,i) => {
      const {top:y, bottom, height:h} = rects[i];
      if (el.contains(marquee)) marquee.classList.toggle('is-visible', bottom > top && y < innerHeight);
      const enter = el===hero ? 0 : clamp((y - innerHeight + band) / band);
      const exit = el===hero ? clamp((top-y)/(h*.78)) :
        clamp(1 - (bottom - top) / Math.min(h * .48, height * .36));
      const amount = reduceMotion.matches ? 0 : Math.max(enter,exit);
      if (!amount || bottom < top || y > innerHeight) {
        if (el.hasAttribute('data-shifting')) {
          el.removeAttribute('data-shifting');
          el.style.removeProperty('--depth');
          el.style.removeProperty('--drift');
        }
        return;
      }
      el.setAttribute('data-shifting','');
      el.style.setProperty('--depth',amount.toFixed(3));
      el.style.setProperty('--drift', Math.round(el===hero ? 70*exit : 54*enter - 18*exit) + 'px');
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  const resize = new ResizeObserver(schedule);
  targets.forEach(el => resize.observe(el));
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  reduceMotion.addEventListener('change',schedule);
  paint();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',schedule);
    reduceMotion.removeEventListener('change',schedule);
  };
}

function stopPageMotion() {
  const outgoing = pageTransition;
  pageTransition = undefined;
  outgoing?.skipTransition();
  pageMotion?.cancel();
  delete document.documentElement.dataset.routeMotion;
}

function animatePage(commit, previous, next, deeper) {
  const order = ['home', 'research', 'team', 'results', 'gallery', 'news', 'join', 'film', 'lab'];
  const forward = previous === next ? deeper : order.indexOf(next) > order.indexOf(previous);
  const root = document.documentElement;

  if (document.startViewTransition) {
    root.dataset.routeMotion = forward ? 'forward' : 'back';
    const transition = document.startViewTransition(commit);
    pageTransition = transition;
    transition.ready.catch(() => {});
    const clear = () => {
      if (pageTransition !== transition) return;
      pageTransition = undefined;
      delete root.dataset.routeMotion;
    };
    transition.finished.then(clear, clear);
    return;
  }

  const sign = forward ? 1 : -1;
  pageMotion = main.animate([
    { opacity: 1, transform: 'none', filter:'blur(0)' },
    { opacity: .08, transform: 'translateY(' + -sign*9 + 'vh)', filter:'blur(12px)' }
  ], { duration: 240, easing: 'ease-in', fill: 'forwards' });
  const outgoing = pageMotion;
  outgoing.onfinish = () => {
    if (pageMotion !== outgoing) return;
    outgoing.cancel();
    commit();
    pageMotion = main.animate([
      { opacity: .1, transform: 'translateY(' + sign*13 + 'vh)', filter:'blur(12px)' },
      { opacity: 1, transform: 'none', filter:'blur(0)' }
    ], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
}

function bindPage(restoreCatalog = false) {
  bindGallery();
  const destroyFilms=bindFilms();
  const destroyMotion = bindSectionMotion();
  const scene = main.querySelector('.atomic-scene');
  const destroyScene = scene ? createAtomicScene(scene) : () => {};
  const iframe = main.querySelector('.lab-frame');
  const resizeLab = (event) => {
    const { type, height } = event.data ?? {};
    if (event.source !== iframe.contentWindow || type !== 'xmu-lab-size' || !Number.isInteger(height)) return;
    if (height >= 320 && height <= 3200) iframe.style.height = height + 'px';
  };
  if (iframe) window.addEventListener('message', resizeLab);

  const stopLife=bindLife();
  const destroyCatalog = bindCatalog(restoreCatalog);
  return () => {
    destroyFilms();
    stopLife();destroyCatalog();
    destroyMotion();
    destroyScene();
    if (iframe) window.removeEventListener('message', resizeLab);
  };
}

let rendered = '';
let lastDepth = 0;
function render(initial = false) {
  const version = ++renderVersion;
  const hash = location.hash;
  const behavior = reduceMotion.matches ? 'instant' : 'smooth';
  stopPageMotion();

  if (hash === '#content') {
    if (!rendered) {
      main.innerHTML = homePage();
      rendered = 'home';
      disposePage = bindPage();
    }
    main.focus();
    return;
  }
  if (hash === '#ai-lab' && rendered === 'home') {
    document.getElementById('ai-lab')?.scrollIntoView({ behavior });
    return;
  }
  const [route = '', tab = '', item = ''] = hash.replace(/^#\/?/, '').split('/');
  const section = route === 'ai-lab' ? '' : route === 'publications' ? 'results' : route;
  const next = section || 'home';
  const previous = rendered;
  const depth = Number(Boolean(tab)) + Number(Boolean(item));
  const deeper = depth >= lastDepth;
  if (previous === 'home' && next === 'home') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const pages = { research: researchPage, team: teamPage, gallery: galleryPage, results: resultsPage, news: newsPage, join: joinPage, film: filmSection, lab: labSection };
  const titles = {research: '研究方向', team: copy.people, gallery: copy.navGallery, results: tab ? '论文成果' : '论文库', news: '新闻', join: '加入我们', film:copy.filmTitle||'AI自主实验室', lab: '三维实验室'};

  const commit = () => {
    if (version !== renderVersion) return;
    const restoreCatalog = previous === 'results' && next === 'results' && lastDepth > 0 && !tab;
    lastDepth = depth;
    disposePage();
    if (next !== 'results') savedCatalog = undefined;
    setMenu(false);
    main.innerHTML = section ? (Object.hasOwn(pages, section) ? pages[section](tab, item) : missingPage()) : homePage();
    if (!depth) main.insertAdjacentHTML('beforeend',extras(next));
    rendered = next;
    document.title = (titles[section] ? titles[section] + '｜' : '') + rawSite.copy.brand+'｜'+rawSite.copy.name;
    for (const link of document.querySelectorAll('[data-route]')) {
      if (link.dataset.route === section) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (hash === '#ai-lab') document.getElementById('ai-lab')?.scrollIntoView({ behavior: 'instant' });
    else if (!initial) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      main.focus({ preventScroll: true });
    }
    disposePage = bindPage(restoreCatalog);
    recordView([next,tab,item].filter(Boolean).join("/"));
  };

  if (initial || !previous || reduceMotion.matches) commit();
  else animatePage(commit, previous, next, deeper);
}

menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', () => render());
render(true);


function lifeSection(){
 if(!life.length)return '';
 return '<section class="team-group">'+sectionTitle('LAB LIFE',copy.life)+'<div class="life">'+life.map((p,i)=>'<img loading="lazy" class="'+(i?'':'current')+'" src="'+p.photo+'" alt="'+p.title+'">').join('')+'</div><div class="life-bar"><span></span>'+(life.length>1?'<button aria-label="上一张">←</button><button aria-label="下一张">→</button>':'')+'</div></section>'
}
function bindLife(){
 const box=main.querySelector('.life');if(!box)return ()=>{};
 const bar=box.nextElementSibling;let i=0,x;
 function shift(n){i=(i+n+life.length)%life.length;Array.from(box.children).forEach((p,j)=>p.classList.toggle('current',i===j));bar.firstChild.textContent=(i+1)+' / '+life.length+'　'+box.children[i].alt}
 shift(0);bar.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>shift(j?1:-1));
 box.ontouchstart=e=>x=e.touches[0].clientX;box.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45)shift(dx<0?1:-1)};
 const timer=life.length>1&&!reduceMotion.matches?setInterval(()=>{if(!document.hidden&&!box.matches(':hover')&&!bar.matches(':focus-within'))shift(1)},5500):0;
 return ()=>clearInterval(timer)
}
