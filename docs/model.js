const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sanitized(value,key=''){
  if(Array.isArray(value))return value.map(v=>sanitized(v,key));
  if(value && typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,sanitized(v,k)]));
  if(typeof value!=='string')return value;
  if(['source','publisher','projectSource','url'].includes(key)&&!/^https?:\/\//i.test(value))return '';
  if(key==='filmFile'&&!/^\/films\/[a-f0-9-]{36}\.(mp4|webm)$/.test(value))return '';
  if(['photo','logo','labFile'].includes(key)&&!/^\/(?:assets|media|tour)\/[\w.\/-]+$/.test(value))return '';
  return esc(value.startsWith('/assets/')?'.'+value:value);
}
const rawSite=JSON.parse(document.getElementById('site-data').textContent);
if(location.search==='?preview'&&parent!==window){
  try{Object.assign(rawSite,parent.labPreview||{})}catch{}
}
const {copy,leader,coLeader,gallery,members,partners,research,papers,news,recruitment,blocks,archive:archivedMember,links}=sanitized(rawSite);
links.email=copy.email;
const categories={'助理教授':'Assistant professors','博士后':'Postdoctoral fellows','博士研究生':'PhD students','硕士研究生':'Master’s students','本科生':'Undergraduate students'};
const groups=[...new Set([...Object.keys(categories),...members.map(m=>m.group)])]
  .map(name=>({name,en:categories[name]||'People',people:members.filter(p=>p.group===name)})).filter(g=>g.people.length);
const investigators=[leader,coLeader];
const projects=research.filter(r=>r.project);
const schoolLabel=p=>p.school==='物理科学与技术学院'?'物理学院':p.school||'';
document.addEventListener('error',e=>{
  const img=e.target;
  if(img.tagName!=='IMG'||!img.getAttribute('src')?.startsWith('./assets/jun/'))return;
  if(img.closest('.gallery-tile, .lightbox, .detail-image, .card-image')){
    img.hidden=true;
    img.closest('figure,button,.card-image,.viewer-image')?.classList.add('unavailable');
  }else{
    const badge=document.createElement('span');
    badge.className=img.className+' initial-avatar';
    badge.textContent=img.alt.slice(0,1);
    img.replaceWith(badge);
  }
},true);
for(const leader of investigators)leader.history=leader.history.map(row=>{const [year,...rest]=row.split(/\s*[|｜]\s*/);return [year,rest.join(' · ')]});
const labURL=copy.labFile||'./original-lab.html';
const contact = document.querySelector('.footer-contact');
contact.querySelector('a').textContent=rawSite.copy.email;
contact.querySelector('a').href='mailto:'+rawSite.copy.email;
contact.querySelector('p').textContent=rawSite.copy.address;
document.querySelector('.footer-brand').textContent=rawSite.copy.brand;
document.querySelector('.footer-brand + p').innerHTML=copy.school+'<br>'+copy.name;
document.querySelector('.brand img').src=copy.logo||'./assets/xmu-crest.png';
document.querySelector('.brand span').innerHTML=copy.brand+'<small>'+copy.affiliation+'</small>';
document.querySelectorAll('[data-route]').forEach(a=>{
  const r=a.dataset.route||'home';
  a.firstChild.textContent=rawSite.copy['nav'+r[0].toUpperCase()+r.slice(1)]||a.firstChild.textContent;
});
function extras(page){
  return blocks.filter(b=>b.page===page).map(b=>'<section class="shell extra-block section">'+
    (b.photo?'<img src="'+b.photo+'" loading="lazy" alt="">':'')+
    '<div><h2>'+b.title+'</h2><p>'+b.body+'</p>'+(b.url?'<a class="source-link" href="'+b.url+'">'+(b.linkText||'了解更多')+'</a>':'')+'</div></section>').join('');
}
