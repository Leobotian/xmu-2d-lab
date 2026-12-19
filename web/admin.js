'use strict';
const $=s=>document.querySelector(s);
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(text,action,cls='')=>'<button type="button" class="'+cls+'" data-op="'+action+'">'+h(text)+'</button>';
const nowDate=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
const copy=x=>JSON.parse(JSON.stringify(x));
let alias='',identity,online,data,version,dirty=false,active='copy',selected=null,localKey='',busy=false,timer,stale=false;
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,5200)}
async function api(path,body){
  const file=body instanceof File;
  const r=await fetch('/api/'+path,{method:body===undefined?'GET':'POST',headers:{'X-Lab-ID':alias,'Content-Type':file?'application/octet-stream':'application/json'},body:file?body:JSON.stringify(body)});
  let val;try{val=await r.json()}catch{throw Error('连接已中断，请刷新后重试。')}
  if(!r.ok)throw Error(val.error||'操作失败');
  return val;
}
function update(){
  $('#version').textContent='线上版本 V'+version;
  $('#status').textContent=stale?'线上版本已变更':dirty?'未发布 · 本机草稿':'已同步';
  $('#publish').disabled=!dirty||busy||stale;
  $('#discard').hidden=!dirty;
  $('#preview').disabled=busy;
}
function save(){
  dirty=true;update();
  try{localStorage.setItem(localKey,JSON.stringify({version:stale?-1:version,data}))}
  catch{$('#status').textContent='未发布 · 本机保存失败'}
}
function clean(){
  dirty=stale=false;
  try{localStorage.removeItem(localKey)}catch{}
  update();
}
async function signIn(){
  alias=$('#alias').value.trim();
  if(!/^[A-Za-z0-9_-]{2,40}$/.test(alias))return;
  $('#problem').textContent='';
  try{
    const state=await api('state');
    version=state.version;online=state.content;data=copy(online);
    localKey='lab.draft.'+identity.mailbox;
    try{
      sessionStorage.setItem('lab.alias',alias);
      const draft=JSON.parse(localStorage.getItem(localKey));
      if(draft?.data){
        data=draft.data;
        if(data.editionSchema!==2){
          data.coLeader=copy(online.coLeader);data.gallery=copy(online.gallery);
          data.copy.navGallery=online.copy.navGallery;data.leader.school=online.leader.school;
          if(data.copy.school==='厦门大学物理科学与技术学院')data.copy.school=online.copy.school;
          for(const key of ['members','research','papers']){
            for(const p of online[key]){
              const old=data[key].find(t=>t.id===p.id||(p.doi&&p.doi===t.doi)||t.source&&t.source===p.source);
              if(old&&key==='members')old.school||=p.school;
              if(!old&&p.source?.includes('/junzhulab/'))data[key].push(copy(p));
            }
          }
          data.editionSchema=2;
        }
        dirty=true;stale=draft.version!==version}
    }catch{}
    $('#login').hidden=true;$('#workspace').hidden=false;
    $('#user').textContent=alias;
    update();openSection('copy');
  }catch(err){$('#problem').textContent=err.message}
}
$('#signin').onsubmit=e=>{e.preventDefault();signIn()};
$('#logout').onclick=()=>{sessionStorage.removeItem('lab.alias');location.replace('/admin')};
$('#discard').onclick=()=>{if(!busy&&confirm('放弃当前浏览器中的所有草稿，重新读取已发布内容？')){clean();location.reload()}};
const icons={
 copy:'M3 4h18v16H3z M3 9h18 M9 9v11',blocks:'M4 4h16v16H4z M8 12h8 M12 8v8',
 research:'M9 3h6 M10 3v7L4 20h16l-6-10V3 M8 14h8',leader:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0',
 members:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M3 20a7 6 0 0 1 14 0 M17 5q5 3 0 6 M18 14q4 1 4 6',
 partners:'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M8 11l8-5 M8 13l8 5',
 papers:'M4 3h13v18H4z M8 8h5 M8 12h5 M20 6v15',
 news:'M3 4h15v16H3z M18 8h3v12h-3 M7 9h7 M7 13h7 M7 17h4',
 lab:'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
 recruitment:'M3 5h18v14H3z M3 6l9 7 9-7',history:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v6l4 2',
 editors:'M5 9h14v12H5z M8 9V6a4 4 0 0 1 8 0v3 M12 13v4'};
icons.film='M3 5h18v14H3z M10 9l5 3-5 3z';
icons.coLeader=icons.leader;
icons.gallery='M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8h1';
const titles={copy:'页面与导航',blocks:'图文区块',research:'研究方向',leader:'负责人 · 物理学院',coLeader:'负责人 · 材料学院',gallery:'实验室图片',members:'团队成员',partners:'合作人员',papers:'论文库',news:'新闻与公告',film:'课题组视频',lab:'3D 实验室',recruitment:'加入我们',history:'发布记录',editors:'管理员'};
const nouns={gallery:'实验室图片',blocks:'区块',research:'研究方向',members:'成员',partners:'合作人员',papers:'论文',news:'动态'};
const destinations={gallery:'实验室图片',home:'首页',research:'研究方向',team:'团队成员',results:'论文库',news:'新闻与公告',join:'加入我们',film:'课题组视频',lab:'3D 实验室'};
function navigation(){
  $('#menu').innerHTML=Object.keys(titles).filter(k=>k!=='editors'||identity.owner).map(k=>
    (k==='copy'?'<small>网站内容</small>':k==='history'?'<small>管理</small>':'')+
    '<button data-key="'+k+'" '+(k===active?'aria-current="page"':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'+titles[k]+(nouns[k]?'<span>'+data[k].length+'</span>':'')+'</button>').join('');
}
$('#menu').onclick=e=>{const k=e.target.closest('[data-key]')?.dataset.key;if(k&&!busy)openSection(k)};
const heading=(title,description='',extra='')=>'<div class="heading between"><div><h1>'+h(title)+'</h1>'+(description?'<p>'+h(description)+'</p>':'')+'</div>'+extra+'</div>';
const panel=(title,inside,cls='')=>'<section class="box '+cls+'">'+(title?'<h2>'+h(title)+'</h2>':'')+inside+'</section>';
const target=()=>selected!==null?data[active][selected]:data[['film','lab'].includes(active)?'copy':active];
const historySection='年份与经历，每行一条，用 ｜ 分隔';
const commonPhoto=['photo','照片','photo'],source=['source','个人主页','url'],bio=['bio','个人简介','area'],topic=['topic','研究方向','area'],nameField=['name','姓名'],education=['education','教育经历','area'];
const defs={
  leader:[commonPhoto,nameField,['school','学院'],['en','英文名'],['role','职称与职务'],source,['summary','首页简介','area'],['bio','导师介绍，每行一段','lines'],['history',historySection,'lines']],
  gallery:[['photo','实验室图片','photo'],['title','图片名称'],['category','图片分类'],['source','来源链接','url']],
  members:[commonPhoto,nameField,['school','学院'],['group','成员分组','group'],['info','年级与身份'],source,topic,bio,education],
  partners:[commonPhoto,nameField,['info','所属机构'],source,topic,bio,education],
  blocks:[['page','显示位置','page'],['title','区块标题'],['body','正文','area'],['photo','配图','photo'],['url','链接地址','url'],['linkText','链接文字']],
  research:[['photo','研究配图','photo'],['caption','图片说明'],['short','卡片标题'],['en','英文标题'],['title','详情页标题'],['date','项目日期','date'],['intro','卡片介绍','area'],['body','详情正文','area'],['topics','重点研究，每行一条','lines'],['project','项目名称'],['projectSource','项目链接','url'],['source','研究链接','url']],
  papers:[['title','论文标题','area'],['journal','期刊'],['year','发表年份','number'],['authors','作者，通讯作者姓名后可加 *','area'],['volume','卷期与页码'],['doi','DOI'],['publisher','期刊原文链接','url'],['source','厦大论文记录链接','url'],['topics','研究标签','tags'],['summary','论文简介','area'],['note','补充说明','area']],
  news:[['kind','分类','kind'],['date','日期','date'],['title','标题','wide'],['body','正文','area'],['photo','配图','photo'],['source','原文链接','url']],
  recruitment:[['fields','研究背景','lines'],['preferred','优先经验','lines'],['benefits','博士后待遇','lines'],['documents','申请材料','lines'],['subjects','邮件主题','lines']],
};
defs.coLeader=[...defs.leader,['email','联系邮箱','email']];
const copyGroups=[
 ['首页首屏',[['line1','主标题第一行'],['line2','主标题第二行'],['name','实验室名称','wide'],['description','实验室简介','area'],['primary','研究入口文字'],['secondary','实验室入口文字'],['caption','原子层图注']]],
 ['页眉与导航',[['logo','网站标志','photo'],['brand','网站名称'],['affiliation','英文校名'],['navHome','首页'],['navResearch','研究'],['navTeam','团队'],['navResults','成果'],['navGallery','实验室图片'],['navNews','新闻'],['navJoin','招募']]],
 ['首页栏目',[['research','研究方向'],['projects','项目'],['investigator','负责人'],['outputs','成果'],['people','团队'],['friends','合作人员']]],
 ['内页介绍',[['researchIntro','研究方向','area'],['paperIntro','论文库','area'],['joinIntro','加入我们','area'],['disciplines','招收方向','wide']]],
 ['页脚与联系方式',[['school','院系'],['address','地址'],['email','联系邮箱','email']]]];
const tags=()=>[...new Set(data.papers.flatMap(p=>p.topics))];
const splitTags=v=>[...new Set(v.split(/[,，;；\n]/).map(s=>s.trim()).filter(Boolean))];
function tagbar(){
  return [...new Set([...online.papers.flatMap(p=>p.topics),...tags()])].map(t=>'<button type="button" data-tag="'+h(t)+'" aria-pressed="'+target().topics.includes(t)+'">'+h(t)+'</button>').join('');
}
const fields=rows=>'<div class="grid">'+rows.map(([k,title,type='text'])=>{
 const v=target()[k]??'',attr=' data-field="'+k+'" data-type="'+type+'"';
 if(type==='photo')return '<div class="wide"><strong>'+title+'</strong><div class="upload">'+(v?'<img class="photo '+(active==='gallery'||active==='news'||active==='research'||active==='blocks'?'widepic':'')+'" src="'+h(v)+'" alt="">':'')+'<input type="file" aria-label="上传'+title+'" data-upload="'+k+'" accept="image/png,image/webp,image/jpeg,image/gif">'+(v&&k!=='logo'?btn('移除图片','removephoto','link'):'')+'</div></div>';
 if(type==='tags')return '<div class="wide"><label>研究标签（用逗号添加新标签）<input '+attr+' value="'+h(v.join('，'))+'"></label><div class="tagbar">'+tagbar()+'</div></div>';
 if(['kind','page'].includes(type)){
   const opts=type==='page'?destinations:{notices:'通知公告',updates:'新闻资讯'};
   return '<label>'+title+'<select'+attr+'>'+Object.entries(opts).map(([val,t])=>'<option value="'+val+'" '+(v===val?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 }
 const area=['area','lines'].includes(type);
 const group=type==='group'?'<datalist id="groups">'+[...new Set(data.members.map(p=>p.group))].map(t=>'<option value="'+h(t)+'"></option>').join('')+'</datalist>':'';
 return '<label class="'+(area||type==='wide'?'wide':'')+'">'+title+(area?'<textarea rows="'+(type==='lines'||k==='body'?6:3)+'"'+attr+'>'+h(Array.isArray(v)?v.join('\n'):v)+'</textarea>':'<input type="'+(['wide','group'].includes(type)?'text':type)+'"'+(group?' list="groups"':'')+attr+' value="'+h(v)+'">'+group)+'</label>';
}).join('')+'</div>';
function listRows(query=''){
  const q=query.trim().toLowerCase();
  return data[active].map((p,i)=>{
    if(q&&!JSON.stringify(p).toLowerCase().includes(q))return '';
    const detail={papers:[p.journal,p.year,...p.topics||[]].filter(Boolean).join(' · '),news:[p.date,p.kind==='updates'?'新闻资讯':'通知公告'].join(' · '),gallery:p.category,members:[p.group,p.school,p.topic].filter(Boolean).join(' · '),partners:p.info,blocks:destinations[p.page],research:p.en}[active];
    return '<button class="row" data-op="edit-'+i+'">'+(p.photo?'<img src="'+h(p.photo)+'" alt="">':'')+'<span><strong>'+h(p.name||p.title||'未命名草稿')+'</strong><small>'+h(detail)+'</small></span><em>编辑</em></button>';
  }).join('')||'<p style="padding:1.6rem 0">没有匹配的内容</p>';
}
function filmPanel(){
  const c=data.copy;
  return heading('课题组视频','设置科研项目与三维全景之间的播放器。首页翻页短片保持不变。')+
    panel('当前视频 · '+(c.filmName||'AI 驱动的二维材料自主实验室'),
      '<video class="admin-film" controls playsinline preload="metadata" src="'+h(c.filmFile||'/films/7f863892-766b-42c6-9fd2-20bf86ac90ab.mp4')+'"></video>'+
      '<input type="file" data-upload="filmFile" accept="video/mp4,video/webm,.mp4,.webm" aria-label="上传课题组视频">'+
      '<p>单个视频最大 50 MB，支持 MP4 和 WebM。建议使用 H.264 编码的 MP4。上传后请预览并发布。</p>'+
      (c.filmFile?btn('恢复默认视频','resetfilm','link'):''))+
    panel('展示文案',fields([['filmTitle','栏目标题','wide'],['filmCaption','视频说明','area']]));
}
function checkMovie(file){
  return new Promise((resolve,reject)=>{
    const el=document.createElement('video'),url=URL.createObjectURL(file);
    const done=ok=>{
      clearTimeout(timeout);el.onloadedmetadata=el.onerror=null;
      URL.revokeObjectURL(url);
      if(ok)resolve();else reject(Error('无法读取视频，请选择浏览器可播放的 MP4 或 WebM 文件'));
    };
    const timeout=setTimeout(()=>done(false),15000);
    el.onloadedmetadata=()=>done(el.videoWidth>0&&el.videoHeight>0);
    el.onerror=()=>done(false);
    el.preload='metadata';el.src=url;
  });
}

function labPanel(){
  const c=data.copy;
  return heading('3D 实验室','上传单个 HTML 文件，首页和独立全景将一起更新。')+
   panel('当前模型 · '+(c.labName||'XMU 2D Lab · 联动演示'),'<input type="file" data-upload="labFile" aria-label="导入 HTML" accept=".html,.htm,text/html"><p>最大 32 MB。请将模型、贴图和脚本内嵌在文件中。外部资源可能受限，请先检查预览。</p>'+
   '<iframe id="lab-frame" title="模型预览" sandbox="allow-scripts allow-pointer-lock" allow="fullscreen" src="'+h(c.labFile||'/original-lab.html')+'?embedded=1"></iframe>'+(c.labFile?btn('恢复联动演示','resetlab','link'):''))+
   panel('展示文案',fields([['lab','栏目标题','wide'],['labIntro','实验室说明','area']]));
}
function openSection(k,index=null,scroll=true){
 active=k;selected=index;navigation();
 const root=$('#editor');
 if(scroll)window.scrollTo({top:0,behavior:'instant'});
 let view='';
 if(k==='history'||k==='editors'){root.innerHTML=heading(titles[k],'正在读取…');special(k).catch(e=>toast(e.message));return}
 if(k==='copy')view=heading(titles[k],'修改现有页面文字和标志。新增文本框与图片请使用「图文区块」。')+copyGroups.map(([t,f])=>panel(t,fields(f))).join('');
 else if(k==='film')view=filmPanel();
 else if(k==='lab')view=labPanel();
 else if(nouns[k]&&index===null){
   view=heading(titles[k],k==='blocks'?'图文区块会按列表顺序显示在所选页面底部。':k==='papers'?'导入论文链接或 DOI，核对后发布。':'共 '+data[k].length+' 条',btn('＋ 新增'+nouns[k],'new','primary'))+
    '<input class="search" type="search" aria-label="搜索列表" placeholder="搜索'+titles[k]+'"><div class="box list" id="rows">'+listRows()+'</div>';
 }else{
   const entry=target();
   const name=entry.name||entry.title||'新增'+nouns[k];
   if(index!==null)view+='<div class="between titlebar">'+btn('返回'+titles[k],'return','link')+'<div class="actions">'+btn('上移','up')+btn('下移','down')+btn('删除','delete','danger')+'</div></div>';
   view+=heading(index===null?titles[k]:name,k==='recruitment'?'每行填写一条。':k==='members'||k==='partners'?'保存后同时更新名单和个人详情页。':'');
   if(k==='papers')view+=panel('自动获取论文信息','<div class="inline"><input id="reference" aria-label="发表链接或 DOI" placeholder="粘贴期刊文章 URL 或 DOI">'+btn('读取论文','import','primary')+'</div><p id="importStatus">支持 DOI、Nature、Wiley、ACS 等。提取后请核对作者、年份和标签。</p>','import');
   view+=panel('',fields(defs[k]));
   if(index!==null)view+='<div class="between">'+btn('完成并返回列表','return')+btn('预览此页','preview','link')+'</div>';
 }
 root.innerHTML=(stale?'<div class="alert">线上版本已更新。请核对本机草稿，可在发布记录中选择新版本，或点击「撤销草稿」读取线上内容。</div>':'')+view;
}
let adminRows=[];
async function special(k){
 const root=$('#editor');
 if(k==='history'){
   const items=await api('history');
   if(active!==k)return;
   items.push({version:0,editor:'初始内容'});
   root.innerHTML=heading('发布记录','选择历史内容会替换本机草稿。预览并重新发布后才会更新线上版本。')+
    panel('',items.map(a=>'<button class="row" data-op="restore-'+a.version+'"><span><strong>版本 V'+a.version+(a.version===version?' · 当前线上':'')+'</strong><small>'+h(a.editor)+'　'+(a.created?new Date(a.created).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'}):'')+'</small></span><em>载入草稿</em></button>').join(''),'list');
 }else{
   adminRows=await api('editors');
   if(active!==k)return;
   if(!adminRows.some(r=>r.mailbox===identity.mailbox))adminRows.unshift({alias,mailbox:identity.mailbox});
   root.innerHTML=heading('管理员','权限更改立即生效。管理 ID 必须与已登录的 ChatGPT 账号匹配。')+
     panel('绑定或修改管理员 ID','<div class="inline"><input type="email" id="mailbox" aria-label="登录邮箱" placeholder="登录邮箱"><input id="newalias" aria-label="管理员 ID" placeholder="管理员 ID">'+btn('保存权限','grant','primary')+'</div><p>使用 2–40 位字母、数字、短横线或下划线。填写已有邮箱即可修改 ID。新成员还需在网站共享设置中获得访问权限。</p>')+
     panel('已绑定账号',adminRows.map((r,i)=>'<div class="row"><span><strong>'+h(r.alias)+'</strong><small>'+h(r.mailbox)+'</small></span>'+(r.mailbox===identity.mailbox?'<em>站长</em>':btn('移除','revoke-'+i,'danger'))+'</div>').join(''));
 }
}
function newItem(){
 const id=crypto.randomUUID();
 const base=Object.fromEntries(defs[active].map(([k,,type])=>[k,['lines','tags'].includes(type)?[]:'']));
 const defaults={news:{kind:'notices',date:nowDate()},members:{group:'硕士研究生'},blocks:{page:'home'},research:{date:nowDate()},papers:{year:new Date().getFullYear()}};
 data[active].unshift({...base,...defaults[active],id});
 save();openSection(active,0);
}
function formChanges(e){
 const el=e.target;
 if(el.matches('.search')){$('#rows').innerHTML=listRows(el.value);return}
 const {field,type}=el.dataset;if(!field)return;
 target()[field]=type==='lines'?el.value.split('\n').map(s=>s.trim()).filter(Boolean):type==='tags'?splitTags(el.value):el.value;
 if(type==='tags')$('.tagbar').innerHTML=tagbar();
 save();
}
$('#editor').addEventListener('input',formChanges);
$('#editor').addEventListener('change',async e=>{
 const key=e.target.dataset.upload;
 if(!key)return;
 const file=e.target.files[0];if(!file||busy)return;
 const lab=key==='labFile',obj=target();
 if(key==='filmFile'){
   if(!file.size||file.size>50*1024*1024)return toast('请上传不超过 50 MB 的视频');
   return run(async()=>{
     await checkMovie(file);
     toast('正在上传视频…');
     const {path}=await api('upload?type=film',file);
     obj.filmFile=path;obj.filmName=file.name;
     obj.filmCaption=file.name.replace(/\.[^.]+$/,'');
     save();openSection('film',null,false);toast('视频已存入草稿，请预览后发布');
   });
 }
 if(file.size>(lab?32:8)*1024*1024)return toast(lab?'HTML 请控制在 32 MB 以内':'图片请控制在 8 MB 以内');
 if(lab&&!/\.html?$/i.test(file.name))return toast('请上传 HTML 文件');
 if(!lab){try{const img=await createImageBitmap(file);img.close()}catch{return toast('无法解析图片，请重新选择')}}
 await run(async()=>{
   toast('正在上传…');
   const {path}=await api('upload?type='+(lab?'lab':'photo'),file);
   obj[key]=path;
   if(lab)obj.labName=file.name;
   save();openSection(active,selected,false);toast('上传完成，请预览后发布');
 });
});
async function run(fn){
 if(busy)return;
 busy=true;update();$('#editor').inert=true;
 try{await fn()}catch(e){toast(e.message)}
 finally{busy=false;update();$('#editor').inert=false}
}
async function importPaper(){
 const input=$('#reference').value.trim();
 if(!input)return toast('请粘贴发表链接或 DOI');
 $('#importStatus').textContent='正在读取论文信息…';
 try{
   const result=await api('paper',{input});
   const entry=target();
   if(data.papers.some(p=>p!==entry&&result.doi&&p.doi?.toLowerCase()===result.doi.toLowerCase()))throw Error('论文库已有该 DOI，请先检查现有论文。');
   if(entry.title&&!confirm('用读取到的论文信息更新当前条目？')){$('#importStatus').textContent='已取消';return}
   for(const [k,v] of Object.entries(result))if(v&&k!=='topics')entry[k]=v;
   entry.topics=[...new Set([...entry.topics,...result.topics])];
   save();openSection(active,selected,false);
   $('#importStatus').textContent='信息已填入。请核对作者顺序、通讯作者和自动建议的标签。';
 }catch(e){$('#importStatus').textContent=e.message}
}
function preview(){
 const id=selected===null?'':target().id;
 const routes={coLeader:'/team/'+data.coLeader.id,gallery:'/gallery',members:'/team',partners:'/team',leader:'/team/'+data.leader.id,news:'/news',research:'/research',film:'/film',lab:'/lab',papers:'/results',recruitment:'/join'};
 let route=routes[active]||'/';
 if(id&&active!=='gallery'){
   if(active==='blocks')route=target().page==='home'?'/':'/'+target().page;
   else route+=(active==='papers'?'/paper':active==='news'?'/'+target().kind:'')+'/'+id;
 }
 window.labPreview=copy(data);
 $('#viewer iframe').src='/?preview#'+route;
 $('#viewer').showModal();
}
$('#viewer').onclose=()=>{$('#viewer iframe').src='about:blank';delete window.labPreview};
$('#close').onclick=()=>$('#viewer').close();
$('#preview').onclick=preview;
$('#editor').onclick=async e=>{
 const b=e.target.closest('button');if(!b||busy)return;
 if(b.hasAttribute('data-tag')){
  const t=b.dataset.tag,obj=target();
  obj.topics=obj.topics.includes(t)?obj.topics.filter(v=>v!==t):[...obj.topics,t];
  $('[data-field=topics]').value=obj.topics.join('，');
  $('.tagbar').innerHTML=tagbar();save();return;
 }
 const [op,num]=b.dataset.op.split('-'),i=Number(num);
 if(op==='edit')openSection(active,i);
 if(op==='new')newItem();
 if(op==='preview')preview();
 if(op==='return')openSection(active);
 if(op==='removephoto'){target().photo='';save();openSection(active,selected,false)}
 if(op==='resetfilm'){data.copy.filmName=data.copy.filmFile='';data.copy.filmCaption='AI 驱动的二维材料自主实验室\n单层 MoS₂ 背栅晶体管实验流程仿真';save();openSection('film')}
 if(op==='resetlab'){data.copy.labName=data.copy.labFile='';save();openSection(active)}
 if(op==='delete'&&confirm('从草稿移除此条目？发布后线上才会移除。')){data[active].splice(selected,1);save();openSection(active)}
 if(op==='up'||op==='down'){
  const next=selected+(op==='up'?-1:1),arr=data[active];
  if(!arr[next])return toast('已到列表边界');
  [arr[next],arr[selected]]=[arr[selected],arr[next]];save();openSection(active,next,false);toast('已调整列表顺序');
 }
 if(op==='import')await run(importPaper);
 if(op==='restore'&&confirm('载入 V'+i+' 的内容并覆盖当前本机草稿？'))await run(async()=>{
   const old=await api('version?id='+i),latest=await api('state');
   version=latest.version;online=latest.content;data=old.content;stale=false;save();openSection('copy');toast('已载入 V'+i+'，还未发布');
 });
 if(op==='grant'||op==='revoke')await run(async()=>{
   const remove=op==='revoke';
   const row=remove?adminRows[i]:{mailbox:$('#mailbox').value.trim().toLowerCase(),alias:$('#newalias').value.trim()};
   if(!row.alias||!row.mailbox)return toast('请填写邮箱和管理员 ID');
   if(!confirm((remove?'移除管理员 ':'绑定管理员 ')+row.mailbox+' · '+row.alias+'？权限将立即生效。'))return;
   await api('editors',{...row,remove});
   if(row.mailbox===identity.mailbox){alias=row.alias;sessionStorage.setItem('lab.alias',alias);$('#user').textContent=alias}
   await special('editors');toast('权限已更新');
 });
};
function check(){
 const keys={gallery:['实验室图片','title','category','photo'],members:['姓名','name','group'],partners:['合作信息','name','info'],papers:['论文','title','journal','authors','year'],blocks:['区块','title'],research:['研究方向','title','short','photo'],news:['动态','title','body','date']};
 for(const [section,[label,...required]] of Object.entries(keys)){
  for(const [i,p] of data[section].entries()){
   const empty=required.find(k=>!String(p[k]||'').trim());
   if(empty || (section==='papers'&&!/^\d{4}$/.test(p.year))){
    openSection(section,i);$('[data-field="'+(empty||'year')+'"]')?.focus();
    toast('请补全'+label+'的信息，或删除空白草稿');return false;
   }
   if(section==='papers'&&p.doi){
    p.doi=p.doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i,'');
    if(!p.publisher)p.publisher='https://doi.org/'+p.doi;
   }
  }
 }
 return true;
}
$('#publish').onclick=async()=>{
 if(!check()||!confirm('将全部草稿发布到课题组网站？访问者刷新后将看到新内容。'))return;
 await run(async()=>{
   const result=await api('publish',{version,content:data});
   version=result.version;online=copy(data);clean();toast('发布成功 · V'+version);
   if(active==='history')openSection(active);
 });
};
(async()=>{
 try{
  identity=await api('identity');$('#enter').disabled=false;
  $('#identity').textContent=identity.mailbox+(identity.owner?' · 站长':'');
  $('#alias').value=sessionStorage.getItem('lab.alias')||(identity.owner?'admin':'');
  if(sessionStorage.getItem('lab.alias'))await signIn();
 }catch(e){$('#problem').textContent=e.message}
})();
