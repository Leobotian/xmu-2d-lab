let lang='zh',rawSite;
const language=document.querySelector('#language');
const decision=detectLanguage();
function linkLanguage(){const u=new URL(location.href);u.searchParams.set('lang',lang==='en'?'zh':'en');language.href=u.href}
language.addEventListener('click',()=>savePref('lang',lang==='en'?'zh':'en'));
addEventListener('hashchange',linkLanguage);
async function boot(){
 const local=location.protocol==='file:';
 if(local)await new Promise((ok,fail)=>{const script=document.createElement('script');script.onload=ok;script.onerror=fail;script.src='../Preview.js';document.head.append(script)});
 const resp=local?{ok:true,json:()=>JSON.parse(document.querySelector('#offline').textContent)}:await fetch('content.json',{cache:'no-store'});
 if(!resp.ok)throw Error(resp.status);
 rawSite=await resp.json();lang=await decision;if(typeof earlyRegion!=='undefined'&&earlyRegion)lang=await Promise.race([earlyRegion,Promise.resolve(lang)]);linkLanguage();privacyControls();
 if(lang==='en'){
 document.documentElement.lang='en';language.textContent='中文';
 const dict=rawSite.english;
 const translate=(v,k)=>Array.isArray(v)?v.map(x=>translate(x,k)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([key,x])=>[key,translate(x,key)])):typeof v==='string'&&k!=='group'&&Object.hasOwn(dict,v)?dict[v]:v;
 delete rawSite.english;rawSite=translate(rawSite);
 document.querySelector('meta[name=description]').content=rawSite.copy.description;
 const ui=local?JSON.parse(document.querySelector('#offline-ui').textContent):await (await fetch('ui.json')).json();
 const keys=Object.keys(ui).sort((a,b)=>b.length-a.length);
 function tr(t){if(t.startsWith('二维蜂窝'))return 'An interactive honeycomb lattice. Drag atoms with the pointer or use Space, arrow keys and Escape.';if(!/[一-龥]/.test(t)||t==='中文')return t;
 t=t.replace(/共 (\d+) 篇论文/g,'$1 publications');
 for(const k of keys)t=t.replaceAll(k,ui[k]);return t}
 function update(el){
 if(el.nodeType===3){const v=tr(el.data);if(v!==el.data)el.data=v;return}
 if(el.nodeType!==1||el.matches('script,style,#language,#privacy-link'))return;
 for(const a of ['alt','aria-label','placeholder','title'])if(el.hasAttribute(a)){const v=tr(el.getAttribute(a));if(v!==el.getAttribute(a))el.setAttribute(a,v)}
 el.childNodes.forEach(update)}
 update(document.documentElement);
 new MutationObserver(ms=>ms.forEach(m=>m.type==='childList'?m.addedNodes.forEach(update):update(m.target))).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','alt','title']})
 }
 document.documentElement.classList.remove('resolving');
 for(const src of ['model','publications','lattice','reel','site'])await new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src+'.js?v=16';s.onload=ok;s.onerror=fail;document.head.append(s)})
}
boot().finally(()=>document.documentElement.classList.remove('resolving')).catch(e=>{console.error(e);document.querySelector('main').textContent='请通过网站地址访问，或刷新重试。 / Open via HTTP and refresh.'})
