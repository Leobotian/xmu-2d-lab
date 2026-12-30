'use strict';
const refsCode17={"/assets/wafer.webp": ["index.html"], "/assets/xmu-crest.png": ["index.html", "model.js"], "/assets/poster.webp": ["styles.css"], "/assets/group-cover.webp": ["site.js"], "/assets/elements.mp4": ["site.js"], "/assets/reel-end.webp": ["site.js"], "/assets/group-film.mp4": ["site.js"], "/assets/start.webp": ["site.js"]};
const demo=!!window.offline17, stage=$('#stage'), sheet=$('#sheet'),bar=$('#bar'),nav=$('aside');
const groups17={工作台:{dash:'数据概览',visual:'可视化编辑'},网站编辑:{copy:sections.copy,news:'新闻公告',blocks:'自定义图文',recruitment:'招生招聘'},科研管理:{research:'研究方向',projects:'科研项目',papers:'论文成果'},团队管理:{leader:'负责人 · 田博',coLeader:'教授 · 李俊竺',members:'团队成员',life:'团队风采',archive:'早期成员',partners:'合作团队'},实验室:{rooms:'实验室图片',gallery:'实验设备',films:'视频与三维实验室'},资源中心:{assets:'图片资源库',videos:'视频资源库'},数据分析:{deep:'页面与访问环境',focus:'科研成果关注度',join:'招生与合作',stats:'全球访问分布'},系统:{sync:'同步与界面偏好'}};
const menus=Object.assign({},...Object.values(groups17)), room=o=>o.room??/^room24-/.test(o.id),js=JSON.stringify,clone=structuredClone;
let mode='dash',selected=false,baseline,versions=[],cursor=0,files=[],db,timer17,view='grid',search17='',filters={},chosen17=new Set(),drag17,revKey,tree17=[],onlineOK=false;
const div=(p,c='')=>el(p,'div','',c),row17=p=>div(p,'row'),btn=button;
function input17(p,h,fn,t='text',v=''){const a=el(p,'input');a.placeholder=h;a.type=t;a.value=v;a.oninput=()=>fn(a.value);return a}
function modal17(title){const d=el(document.body,'dialog'),h=row17(d);el(h,'h2',title);btn(h,'关闭',()=>d.close());d.onclose=()=>d.remove();d.showModal();return d}
const paths17=['M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z','M3 5h18v13H3zM9 22h6M12 18v4','M4 6h16M4 12h16M4 18h10','M9 3h6M10 3v7L4 20h16l-6-10V3M8 14h8','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0','M3 21h18M6 21V5l12-3v19M10 9h4M10 13h4','M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8h1','M4 20V9M12 20V4M20 20v-7','M3 7h18M3 17h18M7 4v6M16 14v6'];
function icon17(b,n){b.insertAdjacentHTML('afterbegin','<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+paths17[n]+'"/></svg>')}
function theme17(t){try{if(t)localStorage.consoleTheme=t;t=t||localStorage.consoleTheme}catch{}document.documentElement.dataset.theme=t||'system'}
theme17();
function save17(){if(!db)return;const t=db.transaction('draft','readwrite'),s=t.objectStore('draft');if(dirty)s.put({head,data,media},revKey);else s.delete(revKey);t.oncomplete=()=>{$('#save17').textContent=dirty?'草稿已保存':'已同步'};t.onabort=()=>notify('error','本地存储不足，请勿关闭窗口')}
function summary17(){return Object.keys(data).filter(k=>js(data[k])!==js(baseline[k])).map(k=>sections[k]||({english:'英文',assetTags:'资源标签'})[k]||k).join('、')+' · '+media.size+' 个资源'}
function changed17(){
 const s=js(data);if(versions[cursor]!==s){versions.splice(++cursor);versions.push(s);if(versions.length>60){versions.shift();cursor--}}
 dirty=media.size>0||s!==js(baseline);save17();update17();
 if(mode==='visual'){clearTimeout(timer17);timer17=setTimeout(render17,380)}
}
function update17(){$('#changes17').textContent=dirty?'待发布 '+(Object.keys(data).filter(k=>js(data[k])!==js(baseline[k])).length+media.size):'已同步';$('#changes17').title=summary17()}
function undo17(n){if(versions[cursor+n]){data=JSON.parse(versions[cursor+=n]);if(!data[current]?.[index]&&Array.isArray(data[current]))selected=false;mark();draw()}}
function reset17(){versions=[js(data)];cursor=0;dirty=false;update17()}
function published17(){baseline=clone(data);reset17();save17();refreshTree17().catch(e=>notify('error',e.message))}
async function online17(){if(demo)return;const r=await fetch('./content.json',{cache:'no-store'});if(!r.ok||js(await r.json())!==js(baseline))throw Error('当前站点与 GitHub 内容不一致，已暂停发布');onlineOK=true}
async function refreshTree17(){if(demo){files=offline17.files;return}
 const t=await git('trees/'+base+'?recursive=1');if(t.truncated)throw Error('仓库目录不完整');
 tree17=t.tree;files=t.tree.filter(f=>/^docs\/.*\.(png|gif|webp|jpe?g|mp4|webm)$/i.test(f.path)).map(f=>({...f,path:f.path.slice(4)}))}
async function start17(){
 baseline=clone(data);revKey=(demo?'demo':'github')+repo+branch+'/'+user;
 el(bar,'span','','crumb').id='crumb';btn(bar,'搜索  ⌘ K',palette17);el(bar,'small',repo+' / '+branch);el(bar,'small',demo?'离线体验':'已读取').id='save17';el(bar,'span').id='changes17';
 btn(bar,'撤销',()=>undo17(-1));btn(bar,'重做',()=>undo17(1));btn(bar,'预览',()=>go17('visual'));bar.append($('#publish'));btn(bar,'明暗',()=>theme17(getComputedStyle(document.body).getPropertyValue('--night').trim()==='1'?'light':'dark'));el(bar,'b',user.slice(0,1).toUpperCase(),'avatar').title=user;
 reset17();try{await refreshTree17()}catch(e){notify('error',e.message)}
 try{await online17()}catch(e){notify('error',e.message)}
 try{db=await new Promise((ok,no)=>{const q=indexedDB.open('XMU17',1);q.onupgradeneeded=()=>q.result.createObjectStore('draft');q.onsuccess=()=>ok(q.result);q.onerror=no});
 const q=db.transaction('draft').objectStore('draft').get(revKey);q.onsuccess=()=>{const d=q.result;if(!d)return;if(d.head!==head){const old=modal17('发现不同版本的本机草稿');el(old,'p','当前分支发生过更改。请先导出旧稿，继续编辑会建立新草稿。');btn(old,'导出旧稿',()=>{download17(new Blob([js(d.data)]),'old.json');d.media.forEach((f,k)=>download17(f,k.split('/').pop()))});return}
 if(confirm('恢复上次保存在本机的草稿和资源？')){data=d.data;d.media.forEach((v,k)=>media.set(k,v));mark();draw()}}
 }catch{notify('error','浏览器禁用本地草稿，请保持窗口打开')}
 draw()
}
function go17(k,i){mode=k;current=k==='rooms'?'gallery':k==='films'?'copy':k;selected=i!=null||!!sections[current]&&!Array.isArray(data[current]);index=i??0;search17='';filters={};chosen17.clear();document.body.classList.remove('mobile');draw();scrollTo(0,0)}
function draw(){
 nav.replaceChildren();stage.replaceChildren();sheet.hidden=true;stage.className='';document.body.classList.toggle('visual',mode==='visual');
 if(mode!=='visual')btn(nav,'收起导航',()=>document.body.classList.toggle('mini')).prepend('☰ ');
 let n=0;for(const [g,m] of Object.entries(groups17)){el(nav,'small',g);for(const [k,v] of Object.entries(m)){const b=btn(nav,'',()=>go17(k),mode===k?'active':'');b.title=v;icon17(b,n===0&&k==='visual'?1:n);el(b,'span',v);if(mode===k)$('#crumb').textContent=g+' / '+v}n++}
 identity();if(mode==='visual')return visual17();
 el(stage,'small',demo?'OFFLINE   /   离线体验 · 统计均为模拟数据':'XMU 2D LAB   /   '+new Date().toLocaleDateString('zh-CN'));
 el(stage,'h1',menus[mode]);
 if(mode==='assets'||mode==='videos')return library17(stage,null,mode==='videos');
 if(mode==='sync'){el(stage,'p',repo+' / '+branch+' · '+head);el(stage,'p',demo?'离线隔离，禁止远程写入':onlineOK?'登录时站点与仓库一致':'尚未确认线上内容');select(stage,{system:'跟随系统',dark:'深色',light:'浅色'},document.documentElement.dataset.theme,theme17);btn(stage,'导出内容',()=>$('#backup').click());if(db)btn(stage,'导出本机草稿与文件',()=>{const q=db.transaction('draft').objectStore('draft').get(revKey);q.onsuccess=()=>{const d=q.result;if(!d)return notify('info','暂无草稿');download17(new Blob([js(d.data)]),'draft.json');d.media.forEach((f,k)=>download17(f,k.split('/').pop()))}});btn(stage,'清除本机草稿',()=>{if(confirm('确认清除草稿及待发布资源？')){media.clear();data=clone(baseline);reset17();save17();draw()}});return}
 if(!sections[current])return analytics17(stage);
 if(Array.isArray(data[current]))list17();else stage.hidden=false;
 if(selected)edit17()
}
function edit17(){
 sheet.hidden=false;sheet.className=mode==='visual'?'properties':Array.isArray(data[current])?'drawer':'panel';fields17();
 if(!Array.isArray(data[current])){$('#tools button').hidden=mode!=='visual';if(mode==='films')for(const a of sheet.querySelectorAll('.field'))a.hidden=!/^(film|lab)/.test(a.dataset.field)}
 else{const a=data[current],o=a[index];if(o){btn($('#tools'),'复制',()=>{const x=clone(o);if(current!=='projects')x.id=crypto.randomUUID();a.splice(++index,0,x);mark();draw()});if(current==='gallery')select($('#tools'),{1:'实验室图片',0:'实验设备'},+room(o),v=>{o.room=!!+v;mark()})}}
 sheet.scrollTop=0
}
function move17(a,i,j){if(i===j||!a[i]||!a[j])return;a.splice(j,0,a.splice(i,1)[0]);index=j;mark();draw()}
function add17(){const a=data[current];index=a.push({id:current==='projects'?data.research[0]?.id:crypto.randomUUID(),...clone(templates[current]),...(mode==='rooms'?{room:true}:{})})-1;selected=true;mark();draw()}
function list17(){
 const arr=data[current],tools=row17(stage);input17(tools,'搜索名称、标题或 DOI',v=>{search17=v;paint()},'search',search17);
 for(const k of ({members:['group','school'],gallery:['category'],papers:['year','journal'],news:['kind']}[current]||[])){const opts={'':'全部'+(labels[k]||k)};for(const o of arr)if(o[k])opts[o[k]]=o[k];select(tools,opts,filters[k]||'',v=>{filters[k]=v;paint()})}
 btn(tools,view==='grid'?'列表':'网格',()=>{view=view==='grid'?'list':'grid';paint()});btn(tools,'＋ 新增',add17,'primary');
 if(current==='gallery')btn(tools,'批量分类',()=>{if(!chosen17.size)return notify('info','请勾选设备');const c=prompt('新分类');if(c?.trim()){chosen17.forEach(o=>o.category=c.trim());mark();paint()}});
 const grid=div(stage);
 function paint(){grid.replaceChildren();grid.className=view==='list'||current==='papers'?'table17':'tiles';
 arr.forEach((o,i)=>{if(current==='gallery'&&room(o)!==(mode==='rooms')||!js(o).toLowerCase().includes(search17.toLowerCase())||Object.keys(filters).some(k=>filters[k]&&String(o[k])!==filters[k]))return;
 const a=div(grid,'item');a.tabIndex=0;a.draggable=true;a.ondragstart=()=>drag17=i;a.ondragover=e=>e.preventDefault();a.ondrop=e=>{e.preventDefault();move17(arr,drag17,i)};a.onclick=()=>{index=i;selected=true;edit17()};a.onkeydown=e=>{if(e.key==='Enter')a.click()};
 if(o.photo){const img=el(a,'img');img.loading='lazy';img.src=url17(o.photo);img.draggable=false}
 const body=div(a,'desc');el(body,'strong',titleOf(o));el(body,'small',[o.group,o.school,o.date,o.kind,o.year,o.journal,o.category,o.doi].filter(Boolean).join('  ·  '));
 if(current==='papers')btn(a,o.featured?'代表作':'设为代表作',e=>{e.stopPropagation();o.featured=o.featured?0:Math.max(0,...arr.map(x=>+x.featured||0))+1;mark();paint()});
 if(current==='gallery'){const t=row17(a);t.onclick=e=>e.stopPropagation();const c=input17(t,'',()=>{},'checkbox');c.checked=chosen17.has(o);c.onchange=()=>c.checked?chosen17.add(o):chosen17.delete(o);btn(t,'名称',()=>{const v=prompt('修改名称',o.title);if(v){o.title=v;mark();paint()}});btn(t,'换图',()=>picker17(p=>{o.photo=p;mark();paint()}))}
 });if(!grid.childElementCount)el(grid,'p','暂无符合条件的内容')}
 paint()
}
function palette17(){const d=modal17('搜索与快捷操作'),q=input17(d,'搜索栏目、内容、资源…',paint),list=div(d,'results');function paint(){list.replaceChildren();const show=(t,fn)=>{if(t.toLowerCase().includes(q.value.toLowerCase()))btn(list,t,()=>{d.close();fn()})};for(const [k,v] of Object.entries(menus))show(v,()=>go17(k));for(const k of Object.keys(templates))data[k].forEach((o,i)=>show(sections[k]+' / '+titleOf(o)+' '+(o.doi||''),()=>go17(k==='gallery'&&room(o)?'rooms':k,i)));for(const f of all17())show(f.path,()=>detail17(f))}paint();q.focus()}
document.addEventListener('keydown',e=>{if(data&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette17()}if(e.key==='Escape'&&!$('dialog')&&selected&&Array.isArray(data[current])){selected=false;draw()}});
btn($('header'),'菜单',()=>document.body.classList.toggle('mobile'),'mobileMenu');
if(demo){data=offline17.data;repo='本地预览';branch='v17';head='779eaa5';user='Preview';$('#login').remove();$('#work').hidden=false;$('header a').remove();$('#publish').textContent='演练发布';$('#publish').onclick=()=>{const d=modal17('离线演练 · 不发送数据');el(d,'p',summary17());try{validate();el(d,'p','内容校验通过。下一步需在线核对分支，再上传资源、提交、等待部署并验证。');btn(d,'导出草稿 JSON',()=>$('#backup').click())}catch(e){el(d,'p',e.message);locate17(d)}};start17()}
let route17='',language17='zh',width17=1440,zoom17=0,outline17=true,serial17=0,code17,scroll17=0;
const routes17={'':'首页',research:'研究方向',team:'团队成员',results:'论文成果',gallery:'实验设备',news:'新闻公告',join:'加入我们',film:'视频展示',lab:'三维实验室',privacy:'隐私政策'};
const arrays17={'':['copy','research','members','papers','life'],team:['leader','coLeader','members','partners','life'],results:['papers'],gallery:['gallery'],news:['news'],research:['research','projects'],join:['recruitment']};
function select17(k,i,field){
 current=k;index=i;selected=true;edit17();
 if(field)sheet.querySelector('[data-field="'+CSS.escape(field)+'"] input, [data-field="'+CSS.escape(field)+'"] textarea')?.focus({preventScroll:false});
 const f=$('#frame17');if(!f)return;const o=data[k][i]||data[k];const node=[...f.contentDocument.querySelectorAll('[data-map]')].find(a=>{const m=JSON.parse(a.dataset.map);return m[0]===k&&m[1]===i&&(!field||m[2]===field)});if(node)node.scrollIntoView({block:'nearest'})
}
function visual17(){
 const t=row17(stage);btn(t,outline17?'隐藏结构':'显示结构',()=>{outline17=!outline17;draw()});
 select(t,routes17,route17.split('/')[0],v=>{route17=v;selected=false;scroll17=0;draw()});
 select(t,{zh:'中文',en:'English'},language17,v=>{language17=v;render17()});
 select(t,{1440:'桌面 1440',1280:'笔记本 1280',768:'平板 768',390:'手机 390',0:'自定义'},width17,v=>{width17=+v||Math.max(280,Math.min(3000,+prompt('宽度 280–3000')||1440));render17()});
 select(t,{0:'适应窗口',0.5:'50%',0.75:'75%',1:'100%',1.25:'125%'},zoom17,v=>{zoom17=+v;render17()});
 btn(t,'全屏 / 返回',()=>{document.body.classList.toggle('full');render17()});btn(t,'缺译检查',missing17);
 const s=div(stage,'studio'),l=div(s,'outline');l.hidden=!outline17;el(l,'small','页面结构');el(l,'p','点选编辑 · 双击改字 · Alt 点击进入详情');
 for(const k of [...(arrays17[route17.split('/')[0]]||['copy']),'blocks']){
 el(l,'small',sections[k]);if(templates[k])btn(l,'＋ 新增',()=>{current=k;add17()});
 (Array.isArray(data[k])?data[k]:[data[k]]).forEach((o,i)=>{const b=btn(l,k==='copy'?'首页与导航':titleOf(o),()=>select17(k,i));if(templates[k])dragMap17(b,k,i)})
 }
 div(s,'canvas');if(selected)edit17();render17()
}
function missing17(){const d=modal17('待补英文 · 共享原文词典');let n=0;for(const k of Object.keys(sections))(Array.isArray(data[k])?data[k]:[data[k]]).forEach((o,i)=>{for(const [field,v] of Object.entries(o))if(field!=='group'&&[v].flat().some(x=>typeof x==='string'&&/[一-龥]/.test(x)&&!data.english[x])){n++;btn(d,sections[k]+' · '+titleOf(o)+' / '+(labels[field]||field),()=>{d.close();select17(k,i,field)})}});if(!n)el(d,'p','未发现缺译')}
function dragMap17(a,k,i){a.draggable=true;a.ondragstart=e=>{drag17=[k,i];e.stopPropagation()};a.ondragover=e=>e.preventDefault();a.ondrop=e=>{e.preventDefault();if(drag17?.[0]===k){current=k;move17(data[k],drag17[1],i)}}}
async function render17(){
 const box=$('.canvas');if(mode!=='visual'||!box)return;
 const id=++serial17;
 try{
 if(!code17){const entries=demo?offline17.code:Object.fromEntries(await Promise.all(['index.html','styles.css','intl.js','load.js','model.js','site.js','publications.js','lattice.js','reel.js','ui.json'].map(async k=>{const r=await fetch(k);if(!r.ok)throw Error(k);return [k,await r.text()]})));code17=entries}
 if(id!==serial17||!box.isConnected)return;
 const c=code17,source=c['index.html'].replace(/<meta data-public18[^>]*>/g,'').replace(/<script[^>]+src=[^>]*><\/script>/g,'').replace(/<script>[\s\S]*?<\/script>/g,'').replace(/<link[^>]*>/g,'').replace('</head>','<style>'+c['styles.css']+' [data-map]:hover{outline:2px solid #4688ff!important;cursor:pointer}[data-pick]{outline:3px solid #2456c4!important}</style></head>');
 const old=$('#frame17');if(old)scroll17=old.contentWindow.scrollY;
 box.replaceChildren();const f=el(box,'iframe');f.id='frame17';f.title='官网草稿预览';f.sandbox='allow-scripts allow-same-origin';const z=zoom17||Math.min(1,box.clientWidth/width17);
 f.style.cssText='width:'+width17+'px;height:'+Math.max(520,box.clientHeight/z-2)+'px;transform:scale('+z+')';
 await new Promise(ok=>{f.onload=ok;f.srcdoc=source});if(!f.isConnected)return;
 const w=f.contentWindow,d=f.contentDocument;w.draft17=clone(data);w.ui17=JSON.parse(c['ui.json']);w.lang17=language17;w.path17=route17;
 if(demo){for(const lang of ['zh','en']){const k=lang==='zh'?'original-lab.html':'lab-en.html';if(!offline17.lab)offline17.lab={};if(!offline17.lab[lang])offline17.lab[lang]=URL.createObjectURL(new Blob([c[k]],{type:'text/html'}))}}
 const script=async code=>{const u=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));try{await new Promise((ok,no)=>{const s=d.createElement('script');s.src=u;s.onload=ok;s.onerror=no;d.body.append(s)})}finally{URL.revokeObjectURL(u)}};
 const load=c['load.js'].replace('detectLanguage()','Promise.resolve(window.lang17)').replace(/const local=[\s\S]*?if\(!resp.ok\)/,'const resp={ok:true,json:()=>window.draft17};if(!resp.ok)').replace(/const ui=local.*?;\n/,'const ui=window.ui17;\n').split(' for(const src of')[0]+'}\nwindow.ready17=boot()';
 await script("const METRICS_URL='';\n"+c['intl.js']+'\n'+load);await w.ready17;if(!f.isConnected)return;
 for(const k of ['model','publications','lattice','reel','site']){if(!f.isConnected)return;let module17=c[k+'.js'];if(k==='site'&&demo)module17=module17.replace('src="${labURL}?embedded=1&lang=${lang}"','src="'+offline17.lab[language17]+'"');
 await script(module17.replaceAll('location.hash',"('#/'+window.path17)").replace('const labURL=copy.labFile||','const labURL='))}
 if(!f.isConnected)return;
 const lookup=new Map();
 for(const k of Object.keys(sections))(Array.isArray(data[k])?data[k]:[data[k]]).forEach((o,i)=>{for(const [key,x] of Object.entries(o)){if(typeof x!=='string'||!x||['id','source','publisher','url','group'].includes(key))continue;const val=(language17==='en'?data.english[x]||x:x).trim();lookup.set(val,lookup.has(val)?null:[k,i,key])}});
 const map=()=>{
 const hero=d.querySelector('#hero-title');
 if(hero&&!hero.dataset.map){hero.dataset.map=js(['copy',0,'line1']);const first=hero.firstChild;if(first?.nodeType===3){const wrap=d.createElement('span');wrap.style.cssText='display:inline;color:inherit';wrap.dataset.map=hero.dataset.map;first.replaceWith(wrap);wrap.append(first)}}
 for(const a of d.querySelectorAll('img,video,source,h1,h2,h3,p,span,strong,small,a,button,li,time')){
 const path=(a.getAttribute('src')||'').replace(/^\./,'').split('?')[0],m=lookup.get(path||a.textContent.trim());
 if(m&&(!a.childElementCount||path))a.dataset.map=js(m);
 if(a.matches('a[data-route]')){const r=a.dataset.route||'home';a.dataset.map=js(['copy',0,'nav'+r[0].toUpperCase()+r.slice(1)])}
 if(path&&/^(\/)?assets\/|^\/media\//.test(path)){const u=url17(path.startsWith('/')?path:'/'+path);if(u.startsWith('blob:')||u.startsWith('data:'))a.src=u}
 }
 for(const a of d.querySelectorAll('a[href^="#/"],[data-image]')){const v=a.getAttribute('href')?.split('/').pop(),g=a.hasAttribute('data-image');for(const k of ['members','research','papers','partners','news','gallery','leader','coLeader']){const i=g?(k==='gallery'?+a.dataset.image:-1):Array.isArray(data[k])?data[k].findIndex(o=>o.id===v):data[k].id===v?0:-1;if(i>=0){const card=a.closest('.publication')||a;if(!card.dataset.map)card.dataset.map=js([k,i]);if(templates[k])dragMap17(card,k,i);break}}}
 };
 map();new w.MutationObserver(map).observe(d.querySelector('main'),{childList:true,subtree:true});w.scrollTo(0,scroll17);
 d.addEventListener('click',e=>{const a=e.target.closest('[data-map]'),link=e.target.closest('a');if(link||a){e.preventDefault();e.stopPropagation()}
 if(a&&!e.altKey&&!a.matches('a[data-route]')){d.querySelector('[data-pick]')?.removeAttribute('data-pick');a.dataset.pick='';const [k,i,key]=JSON.parse(a.dataset.map);select17(k,i,key);if(['photo','logo'].includes(key))picker17(p=>{(data[k][i]||data[k])[key]=p;mark();draw()})}
 else if(link?.getAttribute('href')?.startsWith('#/')){route17=link.getAttribute('href').slice(2);scroll17=0;selected=false;draw()}},true);
 d.addEventListener('dblclick',e=>{const a=e.target.closest('[data-map]');if(!a)return;const [k,i,key]=JSON.parse(a.dataset.map);if(!key||a.childElementCount||a.tagName==='IMG')return;const o=data[k][i]||data[k],x=o[key];if(language17==='en'&&!/[一-龥]/.test(x))return;a.contentEditable='plaintext-only';a.focus();a.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();a.blur()}};a.onblur=()=>{if(language17==='en')data.english[x]=a.textContent;else o[key]=a.textContent;mark();edit17()}},true);
 d.addEventListener('dragover',e=>e.preventDefault());d.addEventListener('drop',async e=>{const file=e.dataTransfer.files[0];if(!file)return;e.preventDefault();e.stopPropagation();const a=e.target.closest('img[data-map]');if(!a)return;const [k,i,key]=JSON.parse(a.dataset.map);current=k;upload17(p=>{(data[k][i]||data[k])[key]=p;mark();draw()},[file])},true)
 }catch(e){if(box.isConnected&&serial17===id)notify('error','画布加载失败',String(e))}
}
const previewUrls=new WeakMap();
function url17(path){const f=media.get(path);if(f){if(!previewUrls.has(f))previewUrls.set(f,URL.createObjectURL(f));return previewUrls.get(f)}return demo?offline17.urls[path]||'':'.'+path}
function all17(){return [...Array.from(media,([path,f])=>({path,size:f.size})),...files.filter(f=>!media.has(f.path))]}
function download17(blob,name){const a=document.createElement('a');a.href=typeof blob==='string'?blob:URL.createObjectURL(blob);a.download=name;a.click();if(typeof blob!=='string')setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const bytes17=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB';
function refs17(p){const a=[];for(const k of Object.keys(sections))(Array.isArray(data[k])?data[k]:[data[k]]).forEach(o=>{for(const key of Object.keys(o))if(o[key]===p)a.push({o,key,k,label:(k==='gallery'&&room(o)?'实验室图片':sections[k])+' / '+titleOf(o)})});return a}
function picker17(fn){const d=modal17('选择图片');library17(d,p=>{d.close();fn(p)})}
function library17(root,pick,video=false){
 const lib=div(root),t=row17(lib);let term='',cat='',page=0,sort='默认',compact=false;const set=new Set();
 const items=all17().filter(f=>/\.(mp4|webm)$/i.test(f.path)===video).map(f=>{const r=refs17(f.path);return {...f,r,tags:[...r.map(x=>x.label.split(' / ')[0]),...(data.assetTags?.[f.path]||[]),...(refsCode17[f.path]?.length?['代码引用']:!r.length?['内容未引用 · 待确认']:[]),...(media.has(f.path)?['待发布']:[])]}});
 el(lib,'p',items.length+' 个文件 · '+bytes17(items.reduce((a,b)=>a+b.size,0))+' · 仓库文件仅显示引用，禁止直接删除');
 input17(t,'搜索文件或标签',v=>{term=v;page=0;paint()});select(t,Object.fromEntries(['全部',...new Set(items.flatMap(x=>x.tags))].map(x=>[x,x])),'全部',v=>{cat=v==='全部'?'':v;page=0;paint()});select(t,{'默认':'默认','大小':'按大小','名称':'按名称'},sort,v=>{sort=v;paint()});btn(t,'网格 / 列表',()=>{compact=!compact;paint()});
 if(!video){btn(t,'上传图片',()=>upload17(pick||draw),'primary');btn(t,'批量标签',()=>{if(!set.size)return notify('info','先勾选图片');const v=prompt('标签以逗号分隔');if(v!=null){data.assetTags??={};set.forEach(p=>data.assetTags[p]=v.split(/[,，]/).map(x=>x.trim()).filter(Boolean));mark();lib.remove();library17(root,pick)}});lib.ondragover=e=>e.preventDefault();lib.ondrop=e=>{e.preventDefault();upload17(pick||draw,[...e.dataTransfer.files])}}
 const g=div(lib),pager=row17(lib);function paint(){g.className=compact?'table17':'tiles';g.replaceChildren();pager.replaceChildren();const filtered=items.filter(x=>(!cat||x.tags.includes(cat))&&(x.path+x.tags).toLowerCase().includes(term.toLowerCase())).sort((a,b)=>sort==='大小'?b.size-a.size:sort==='名称'?a.path.localeCompare(b.path):0);
 for(const f of filtered.slice(page*16,page*16+16)){const a=div(g,'item'),p=f.path,img=el(a,video?'video':'img');img.loading='lazy';img.preload='metadata';img.src=url17(p);const b=div(a,'desc');el(b,'strong',p.split('/').pop());const info=el(b,'small',bytes17(f.size)+' · '+f.tags.join(' · '));img.onload=()=>info.textContent+=' · '+img.naturalWidth+'×'+img.naturalHeight;img.onerror=()=>info.textContent+=' · 加载失败';if(f.size>3000000)el(b,'small','大文件');if(f.sha&&items.some(x=>x.sha===f.sha&&x!==f))el(b,'small','存在完全相同文件');a.onclick=()=>pick?pick(p):detail17(f);if(!video){const c=input17(a,'',()=>{},'checkbox');c.checked=set.has(p);c.onclick=e=>e.stopPropagation();c.onchange=()=>c.checked?set.add(p):set.delete(p)}}
 if(page)btn(pager,'上一页',()=>{page--;paint()});el(pager,'span',(page+1)+' / '+Math.max(1,Math.ceil(filtered.length/16)));if(filtered.length>(page+1)*16)btn(pager,'下一页',()=>{page++;paint()})}paint()
}
function detail17(f){const p=f.path,d=modal17(p.split('/').pop()),vid=/\.(mp4|webm)$/i.test(p),img=el(d,vid?'video':'img');img.src=url17(p);img.controls=true;el(d,'p',p+' · '+bytes17(f.size));const r=refs17(p);for(const name of refsCode17[p]||[])el(d,'small','代码引用 · '+name);for(const x of r)el(d,'small',x.label);if(!r.length)el(d,'p','内容未引用，其他代码可能使用。');const t=row17(d);btn(t,'复制路径',()=>navigator.clipboard.writeText(demo?p:new URL('.'+p,location.href).href));btn(t,'下载原件',()=>download17(img.src,p.split('/').pop()));
 if(!vid){if(r.length)btn(t,'替换上述引用',()=>picker17(v=>{if(confirm('替换 '+r.length+' 处引用？原件保留。')){r.forEach(x=>x.o[x.key]=v);mark();d.close();draw()}}));if(!/\.gif$/i.test(p))btn(t,'编辑副本',async()=>{try{const b=await (await fetch(img.src)).blob();d.close();upload17(v=>{if(r.length&&confirm('将编辑副本应用到当前 '+r.length+' 处引用？')){r.forEach(x=>x.o[x.key]=v);mark()}draw()},[new File([b],p.split('/').pop(),{type:b.type})])}catch{el(d,'p','读取失败')}})}
 if(media.has(p)&&!r.length&&!js(data).includes(js(p)))btn(t,'移除待发布文件',()=>{if(confirm('确认移除？')){media.delete(p);mark();d.close();draw()}})
}
async function digest17(f){const buf=await f.arrayBuffer(),pre=new TextEncoder().encode('blob '+buf.byteLength+'\0'),a=new Uint8Array(buf.byteLength+pre.length);a.set(pre);a.set(new Uint8Array(buf),pre.length);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',a)),x=>x.toString(16).padStart(2,'0')).join('')}
async function prepare17(f,opt){
 if(!f.size||f.size>20971520)throw Error('仅支持 0–20 MB 图片');
 const h=Array.from(new Uint8Array(await f.slice(0,12).arrayBuffer()),x=>x.toString(16).padStart(2,'0')).join(''),ext=h.startsWith('ffd8ff')?'jpg':h.startsWith('89504e470d0a1a0a')?'png':/^47494638(37|39)61/.test(h)?'gif':/^52494646........57454250/.test(h)?'webp':'';
 if(!ext||f.name.split('.').pop().toLowerCase().replace('jpeg','jpg')!==ext)throw Error('格式或扩展名不符');
 const im=new Image(),u=URL.createObjectURL(f);im.src=u;try{await im.decode()}finally{URL.revokeObjectURL(u)}
 const W=im.naturalWidth,H=im.naturalHeight;if(W*H>50000000)throw Error('超过 5000 万像素');
 if(opt.q===0||ext==='gif')return {file:f,ext,dim:W+'×'+H};
 const r=opt.r||W/H,w=Math.min(W,H*r)/opt.zoom,b=w/r,s=Math.min(1,opt.max/Math.max(w,b)),c=document.createElement('canvas'),ctx=c.getContext('2d'),turn=opt.angle%180!==0;
 c.width=Math.max(1,Math.round((turn?b:w)*s));c.height=Math.max(1,Math.round((turn?w:b)*s));ctx.translate(c.width/2,c.height/2);ctx.rotate(opt.angle*Math.PI/180);ctx.scale(opt.flip?-1:1,1);ctx.drawImage(im,(W-w)*opt.x,(H-b)*opt.y,w,b,-w*s/2,-b*s/2,w*s,b*s);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/webp',opt.q));if(!blob)throw Error('编码失败，请选原图');const out=blob.type==='image/webp'?'webp':'png';return {file:new File([blob],f.name.split('.')[0]+'.'+out,{type:blob.type}),ext:out,dim:W+'×'+H+' → '+c.width+'×'+c.height}
}
function upload17(done,initial=[]){
 const d=modal17('图片处理 · 仅写入本机草稿'),t=row17(d);let queue=[],epoch=0,ratio=0,angle=0,flip=false,q=.85,category=current,working=false;
 const file=input17(t,'',()=>{},'file');file.accept='.jpg,.jpeg,.png,.webp,.gif';file.multiple=true;file.onchange=()=>load([...file.files]);
 select(t,{gallery:'实验设备',members:'团队头像',copy:'首页大图',research:'研究方向',other:'其他'},['gallery','members','copy','research'].includes(category)?category:'other',v=>{category=v;process()});
 select(t,{0:'保留原图',0.95:'高清',0.85:'标准',0.6:'高压缩',custom:'自定义'},q,v=>{q=v==='custom'?Math.min(1,Math.max(.1,(+prompt('质量 10–100')||85)/100)):+v;process()});
 const controls=row17(d);const sel=select(controls,{0:'原比例',1:'1:1',1.333333:'4:3',1.5:'3:2',1.777778:'16:9',free:'自由比例'},0,v=>{ratio=v==='free'?Math.min(20,Math.max(.05,+prompt('宽度 ÷ 高度')||1)):+v;process()});btn(controls,'旋转',()=>{angle+=90;process()});btn(controls,'翻转',()=>{flip=!flip;process()});
 const sliders=['焦点 X','焦点 Y','缩放'].map((x,i)=>{const l=el(controls,'label',x),a=input17(l,'',()=>{},'range',i===2?0:50);a.onchange=process;return a});btn(controls,'重置裁剪',()=>{sel.value='0';angle=ratio=0;flip=false;sliders.forEach((a,i)=>a.value=i===2?0:50);process()});
 el(d,'small','每张 ≤ 20 MB · GIF 与保留原图模式跳过裁剪。批量应用相同参数，单字段使用首张。');const progress=el(d,'progress'),list=div(d);const accept=btn(d,'加入草稿',async()=>{if(working)return;accept.disabled=true;let first;try{for(const a of queue){if(!a.result)continue;const {file,ext}=a.result,sha=await digest17(file),original=await digest17(a.f);let p=files.find(x=>x.sha===sha||x.sha===original&&angle===0&&!flip&&!ratio&&+sliders[2].value===0&&q===0)?.path;for(const [k,v] of media)if(await digest17(v)===sha)p=k;if(p)el(a.box,'small','已复用 '+p);else{p=(category==='gallery'?'/assets/equipment/':'/media/')+crypto.randomUUID()+'.'+ext;media.set(p,file)}first??=p}
 if(first){mark();d.close();done(first);notify('info','图片已选择','重复文件自动复用，尚未发布')}else el(list,'p','请先选择有效文件')}catch(e){el(list,'p',e.message)}finally{accept.disabled=false}},'primary');
 d.addEventListener('close',()=>epoch++);
 function load(fs){queue=fs.map(f=>({f}));process()}
 async function process(){const id=++epoch;working=true;accept.disabled=true;progress.max=queue.length||1;progress.value=0;list.replaceChildren();
 for(const a of queue){if(id!==epoch)return;a.result=null;const b=a.box=div(list,'panel');el(b,'strong',a.f.name);try{const o=await prepare17(a.f,{q,r:ratio,angle,flip,max:({gallery:1600,members:800,copy:2560})[category]||1920,x:sliders[0].value/100,y:sliders[1].value/100,zoom:1+sliders[2].value/25});if(id!==epoch)return;a.result=o;if(files.some(x=>x.sha)&&await digest17(a.f).then(hash=>files.some(x=>x.sha===hash)))el(b,'small','仓库已存在相同原件。选保留原图可直接复用。');const img=el(b,'img');img.src=URL.createObjectURL(o.file);img.onload=()=>URL.revokeObjectURL(img.src);el(b,'p',o.dim+' · '+bytes17(a.f.size)+' → '+bytes17(o.file.size)+' · 节省 '+Math.round(100-100*o.file.size/a.f.size)+'%')}catch(e){el(b,'p',e.message);btn(b,'重试',process)}
 btn(b,'移除',()=>{queue=queue.filter(x=>x!==a);process()});progress.value++;await new Promise(ok=>setTimeout(ok,8))}
 if(id===epoch){working=false;accept.disabled=false}}
 if(initial.length)load(initial)
}
let stats17,range17='recent',startDate17,endDate17,last17;
async function analytics17(root){
 const slot=div(root);slot.className='pulse';
 if(!atlasReady)atlasReady=demo?Promise.resolve():Promise.all(['places.js','dashboard.js','charts18.js'].map(src=>new Promise((ok,no)=>{const s=el(document.head,'script');s.onload=ok;s.onerror=no;s.src=src+'?v=180'})));
 try{await atlasReady;if(slot.isConnected){slot.className='';if(stats17&&Date.now()<expires18)paintStats17(slot);else await load18(slot)}}catch(e){slot.className='';el(slot,'p','载入失败 '+e.message);btn(slot,'刷新',()=>location.reload())}
}

const analyticsHost18='https://analytics.botianlab.com';
async function call18(path,auth=false){
 if(location.origin!=='https://www.botianlab.com'||repo!=='Leobotian/xmu-2d-lab')throw Error('请在正式域名使用指定仓库查看统计');
 const post=path.startsWith('/session/');
 const res=await fetch(analyticsHost18+path,{method:post?'POST':'GET',headers:post?{'X-Lab-Request':'18',...(auth?{Authorization:'Bearer '+token}:{})}:{},credentials:'include',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error(({401:'会话未建立，请检查令牌或浏览器 Cookie 设置',403:'该账号未通过仓库权限核验',413:'明细量超过上限',429:'请求过于频繁，请稍后重试'})[res.status]||'统计服务暂不可用 · '+res.status);
 return res.status===204?null:res.json()
}
let inflight18,expires18=0;
async function load18(root){
 root.className='pulse';
 try{
 if(!inflight18)inflight18=(async()=>{
 if(Date.now()>=expires18)expires18=(await call18('/session/login',true)).expires*1000;
 const r=await call18('/insights?report=1');if(!r.days||!r.events)throw Error('统计响应异常');stats17=r;last17=new Date().toLocaleTimeString('zh-CN',{timeZone:'Asia/Shanghai'})
 })().finally(()=>inflight18=null);
 await inflight18
 }catch(e){expires18=0;stats17=null;last17=e.message}
 if(root.isConnected){root.className='';paintStats17(root)}
}
function actions18(root,controls){
 btn(controls,'刷新统计',()=>load18(root));
 el(controls,'small',stats17?'北京时间 · 更新于 '+last17:(last17||'统计未连接'));
 if(!stats17)return;
 const mobile=el(controls,'a','手机视图 ↗');mobile.href=analyticsHost18+'/insights';mobile.target='_blank';mobile.rel='noopener noreferrer';
 btn(controls,'手机授权',async()=>{
 const d=modal17('手机只读授权');
 el(d,'p','链接仅能使用一次，3 分钟内有效。打开后可查看 7 天统计，无权修改网站。请只发送给获准查看的人。');
 try{const {link}=await call18('/session/ticket');const b=btn(d,'复制一次性链接',async()=>{try{await navigator.clipboard.writeText(link);b.textContent='已复制，请发送到手机'}catch{const a=el(d,'input');a.value=link;a.readOnly=true;a.select()}});setTimeout(()=>d.close(),180000)}catch(e){el(d,'p',e.message)}
 });
 btn(controls,'撤销手机授权',async()=>{if(confirm('让全部手机只读会话和未使用链接失效？'))try{await call18('/session/revoke');notify('success','手机授权已撤销')}catch(e){notify('error',e.message)}})
}
