// Only explicit choices are persisted. Set geoNeedsConsent if required by site policy.
const intlConfig={chinese:['CN','HK','MO','TW'],timeout:800,geoNeedsConsent:false};
const prefs='xmu2dlab.v16.';
function readPref(k){try{return localStorage.getItem(prefs+k)}catch{return null}}
function savePref(k,v){try{if(v)localStorage.setItem(prefs+k,v);else localStorage.removeItem(prefs+k);return true}catch{return false}}
let pvChoice=readPref('pv'),currentPath='',countedPath='';
const endpoint=METRICS_URL.replace(/\/$/,'');
const activeEndpoint=location.protocol==='https:'&&/^https:\/\//.test(endpoint);
function fallbackLanguage(){
 try{
  const locale=[...(navigator.languages||[]),navigator.language].find(x=>typeof x==='string'&&/^[a-z]{2,3}([-_]|$)/i.test(x));
  return !locale||/^(zh|cmn|yue)([-_]|$)/i.test(locale)?'zh':'en'
 }catch{return 'zh'}
}
let earlyRegion;
async function detectLanguage(){
 const explicit=new URLSearchParams(location.search).get('lang');
 if(['zh','en'].includes(explicit))return explicit;
 if(!activeEndpoint||pvChoice==='no'||(intlConfig.geoNeedsConsent&&readPref('geo')!=='yes'))return fallbackLanguage();
 let timer;
 const browser=fallbackLanguage();
 try{
  if(!earlyRegion){
  const control=new AbortController();
  const stop=setTimeout(()=>control.abort(),3500);
  earlyRegion=fetch(endpoint+'/geo',{signal:control.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',priority:'high'})
    .then(r=>r.ok?r.json():null).then(result=>{
      const cc=String(result?.country||'').trim().toUpperCase();
      if(!/^[A-Z]{2}$/.test(cc)||['XX','ZZ'].includes(cc))return browser;
      const lang=intlConfig.chinese.includes(cc)?'zh':'en';

      return lang
    }).catch(()=>browser).finally(()=>clearTimeout(stop));
  }
  return await Promise.race([earlyRegion,new Promise(resolve=>{timer=setTimeout(()=>resolve(browser),intlConfig.timeout)})])
 }catch{return browser}finally{clearTimeout(timer)}
}
// Start once before markup is ready. The UI reuses the same request.
if(typeof markupReady!=='undefined')detectLanguage();
function trackPage(path){
 currentPath=path;
 if(!activeEndpoint||!path||pvChoice==='no'||countedPath===path||document.visibilityState==='hidden')return;
 countedPath=path;
 try{const [url,at]=JSON.parse(sessionStorage.getItem('switch17')||'[]');sessionStorage.removeItem('switch17');if(url===location.pathname+location.hash&&Date.now()-at<15000)return}catch{}
 send17('pv')
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')trackPage(currentPath)});
addEventListener('storage',e=>{if(!e.key||e.key===prefs+'pv'){pvChoice=readPref('pv');privacyControls()}});
function privacyControls(){
 const en=lang==='en',area=document.getElementById('pv-choice');
 if(!area)return;
 area.hidden=!activeEndpoint;
 const geo=document.getElementById('geo-choice');
 geo.hidden=!activeEndpoint||!intlConfig.geoNeedsConsent;
 if(!geo.hidden){
  const choice=readPref('geo');
  geo.querySelector('span').textContent=en?'Use approximate region on future visits to choose language?':'今后可否通过网络地区选择语言？';
  geo.querySelectorAll('button').forEach((b,i)=>{
   const title=en?['Allow','Decline'][i]:['允许','拒绝'][i];
   b.textContent=(choice===b.dataset.geo?'✓ ':'')+title;
   b.onclick=()=>{savePref('geo',b.dataset.geo);privacyControls()}
  })
 }
 const off=pvChoice==='no';
 area.querySelector('span').textContent=off?(en?'Page view analytics off':'已退出浏览量统计'):(en?'Page views counted by day and region':'正在按日期和地区汇总浏览量');
 area.querySelectorAll('button').forEach(b=>{
  const enable=b.dataset.pv==='yes';
  b.hidden=enable!==off;
  b.style.display=b.hidden?'none':'';
  b.textContent=enable?(en?'Resume analytics':'恢复统计'):(en?'Opt out of analytics':'退出统计');
  b.onclick=()=>{pvChoice=b.dataset.pv;const ok=savePref('pv',pvChoice);privacyControls();if(!ok)area.querySelector('span').textContent+=en?' (current page only)':'（仅当前页面有效）';trackPage(currentPath)}
 })
}
function policyPage(){
 const en=lang==='en';
 const parts=en?[
 ['Scope and contact','This notice describes the XMU 2D LAB website only. It is not a university-wide policy. To ask about processing, access, correction, deletion or withdrawal of a choice, use the lab email below. Aggregated counts cannot identify an individual visit.'],
 ['Language and region','On each visit without an explicit language in the URL, the configured Cloudflare service may temporarily infer a country or region from the network IP address to choose a language. If unavailable, we use browser preferences and finally Chinese. No GPS is requested. Declining analytics disables future region lookups in this browser while that choice is stored.'],
 ['Your device','The language switch changes the current URL only. Open the site without a lang parameter to use automatic selection. A language switch temporarily marks the target URL in this tab to avoid double counting. Only your analytics choice is saved in localStorage. Clear site data to reset it.'],
 ['Optional analytics','By default, opening, reloading or navigating to another page sends a page-view event. The Worker counts views by Beijing date and country or region to evaluate reach and improve content. PV counts views, not unique people. Use the footer to opt out or resume at any time. Opting out stops future events in this browser without affecting access. Clearing site data restores the default. No tracking cookies, fingerprinting or unique visitor IDs are used by this site.'],
 ['Storage and providers','D1 holds aggregate counts by date, region, hour, page, public content ID, click type, language, device class and referral category, without raw or hashed IPs or precise locations. Aggregates remain until the analytics service is retired or the lab deletes them, with no automatic expiry. Opting out stops future counting, not prior aggregates. GitHub Pages and Cloudflare process network requests, which may include IP addresses and service logs, potentially outside your country. Their own policies govern provider logs and retention.']
 ]:[
 ['范围和联系','本说明只介绍 XMU 2D LAB 课题组网站的处理方式，不代表学校统一隐私政策。如需咨询、申请查阅、更正、删除或撤回选择，请通过下方课题组邮箱联系我们。汇总数据无法定位某位访客的访问记录。'],
 ['自动选择语言','每次打开未指定语言的网址时，已配置的 Cloudflare 服务可根据网络请求的 IP 临时判断国家或地区，用于选择语言。服务不可用时依次使用浏览器语言和中文。网站不申请 GPS 权限。退出统计后，后续访问也会跳过地区查询。'],
 ['本地偏好','语言切换仅修改当前链接。打开不含 lang 参数的网址时，网站会重新自动选择语言。切换语言时在标签页临时标记目标以免重复计数。网站仅使用 localStorage 保存统计选择，可通过清除网站数据重置。'],
 ['可选访问统计','本站默认开启统计。打开、刷新页面或切换栏目时会发送浏览事件。服务按北京时间及国家或地区汇总 PV，用于了解内容覆盖范围、改进网站。PV 是浏览次数，不是独立人数。可随时在页脚选择“退出统计”或“恢复统计”。退出后此浏览器停止后续上报，不影响浏览和手动切换语言。清除网站数据后恢复默认设置。本站不使用追踪 Cookie、浏览器指纹或唯一访客标识。'],
 ['保存期限与第三方','D1 仅按日期、地区、小时、页面、公开内容编号、点击类型、语言、设备类别和来源类别汇总计数，不保存完整来源网址、用户输入、邮箱或完整浏览器标识，不保存原始 IP、IP 哈希或精确位置。汇总数据保存至统计服务停止使用或课题组删除，未设置自动到期。撤回后停止新增记录，既有汇总不溯及删除。GitHub Pages 和 Cloudflare 提供托管和网络服务，可能处理 IP 及服务日志，处理地点可能跨境。服务商日志的使用和保存期限以各自政策为准。']
 ];
 return '<div class="shell inner">'+pageTitle('XMU 2D LAB',en?'Privacy Policy':'隐私政策')+'<article class="prose">'+parts.map(([k,v])=>'<h2>'+k+'</h2><p>'+v+'</p>').join('')+
 '<p><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy</a> · <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare Privacy</a></p><p><a href="mailto:'+copy.email+'">'+copy.email+'</a></p></article></div>'
}

function send17(event,item=''){
 if(!activeEndpoint||window!==top||pvChoice==='no'||document.visibilityState==='hidden')return;
 const [r,t,id]=currentPath.split('/'),page=['home','team','results','gallery','research','news','join','film','lab','privacy'].includes(r)?r:'other';
 if(event==='pv'){
 if(r==='research'&&research.some(x=>x.id===t)||r==='team'&&[...members,...partners].some(x=>x.id===t))item=t;
 if(r==='results'&&t==='paper'&&papers.some(x=>x.id===id)||r==='news'&&news.some(x=>x.id===id))item=id
 }
 let source='direct';try{const u=new URL(document.referrer);source=u.origin===location.origin?'internal':/(^|\.)(google|baidu|bing|sogou|duckduckgo)\.(com|cn|co\.uk|com\.hk)$/.test(u.hostname)?'search':'external'}catch{}
 const device=matchMedia('(pointer:coarse)').matches?(Math.min(screen.width,screen.height)<600?'mobile':'tablet'):'desktop';
 fetch(endpoint+(event==='pv'?'/view':'/event'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,item,page,lang,device,source}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,redirect:'error'}).catch(()=>{})
}
document.addEventListener('click',e=>{
 if(!e.isTrusted||!activeEndpoint||!currentPath||pvChoice==='no')return;
 const a=e.target.closest('a,button');if(!a)return;
 if(a.id==='language'){try{sessionStorage.setItem('switch17',JSON.stringify([a.pathname+a.hash,Date.now()]))}catch{}return}
 if(a.matches('[data-image]')){const g=gallery[+a.dataset.image];if(g)send17((g.room??/^room24-/.test(g.id))?'room':'equipment',g.id);return}
 if(a.matches('.film-play'))return send17('play');
 if(!a.href)return;
 if(a.protocol==='mailto:')return send17('email');
 if(a.hash==='#/join'||a.hash.endsWith('/recruitment'))return send17('recruit');
 const o=partners.find(x=>a.hash==='#/team/'+x.id||x.source&&x.source===a.href);if(o)return send17('partner',o.id);
 const p=papers.find(x=>[x.publisher,x.source].filter(Boolean).some(v=>v.replaceAll('&amp;','&')===a.href));if(p)send17(/(^|\.)doi\.org$/i.test(a.hostname)?'doi':'paperLink',p.id)
},true);
