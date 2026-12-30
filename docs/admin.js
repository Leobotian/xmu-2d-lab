'use strict';
if(top!==self)throw Error('Open directly');
const $=s=>document.querySelector(s),statusText=t=>{$('#status').textContent=t;scrollTo(0,0)};
let token='',repo,branch,head,base,data,user,dirty=false,current='dash',index=0;
const media=new Map();
let noticeTimer,revision=0;
function notify(kind,title,detail=''){
 const n=$('#notice');if(!n)return;
 clearTimeout(noticeTimer);n.replaceChildren();n.className=kind;
 el(n,'strong',title);if(detail)el(n,'small',detail);
 const close=button(n,'×',()=>n.replaceChildren());close.title='关闭提示';
 if(kind!=='error')noticeTimer=setTimeout(()=>n.replaceChildren(),8000)
}
function report(kind,title,detail){
 const bar=$('#status');bar.className=kind;bar.textContent=title+' · '+detail;
 notify(kind,title,detail)
}
async function verifyLive(sha,expected,files,stamp){
 const active=()=>head===sha&&revision===stamp&&!dirty;
 const read=async path=>{
   const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000);
   try{
     const r=await fetch(path+'?check='+sha,{cache:'no-store',credentials:'omit',signal:ac.signal});
     if(!r.ok)throw Error('未就绪');
     if(path==='content.json')return JSON.stringify(await r.json());
     const b=await r.blob();
     if(!b.size||!b.type.startsWith('image/'))throw Error('图片未就绪');const im=new Image(),url=URL.createObjectURL(b);try{im.src=url;await im.decode()}finally{URL.revokeObjectURL(url)}
   }finally{clearTimeout(timer)}
 };
 for(let attempt=0;attempt<15;attempt++){
   await new Promise(resolve=>setTimeout(resolve,10000));
   if(!active())return;
   try{
     if(await read('content.json')!==expected)continue;
     for(const path of files)await read('.'+path);
     if(!active())return;
     report('success','✓ 官网已更新','已核对线上内容和本次上传的图片。刷新官网即可查看。');
     return
   }catch{}
 }
 if(active())report('info','GitHub 已提交，官网尚未确认','请查看 GitHub Actions 的 Pages 部署状态，无需重复上传。')
}
const sections={copy:'首页与全站设置',leader:'负责人 · 田博',coLeader:'教授 · 李俊竺',news:'新闻与公告',research:'研究方向',projects:'科研项目',members:'团队成员',life:'团队风采',partners:'国内外合作团队',papers:'论文与代表成果',gallery:'实验设备',recruitment:'加入我们',blocks:'自定义图文',archive:'早期成员'};
const labels={brand:'品牌',affiliation:'学校英文名',line1:'首屏第一行',line2:'首屏第二行',name:'名称',description:'研究介绍',primary:'主按钮',caption:'图注',research:'研究方向标题',projects:'项目标题',people:'团队标题',friends:'合作团队标题',investigator:'负责人标题',outputs:'代表成果标题',lab:'3D 实验室标题',labIntro:'导览介绍',researchIntro:'研究简介',paperIntro:'论文库简介',joinIntro:'招聘简介',disciplines:'招生学科',school:'学院',address:'地址',email:'联系邮箱',logo:'站点标志',labFile:'3D 实验室 · 单文件 HTML',filmFile:'视频 · MP4 或 WebM',filmTitle:'视频标题',filmCaption:'视频说明',life:'团队风采标题',role:'职称',en:'英文名',summary:'摘要',bio:'个人简介',history:'履历（每行 年份 ｜ 经历）',photo:'图片',source:'来源网址',id:'页面标识',title:'标题',topic:'研究方向',info:'身份 / 单位',education:'教育背景',group:'成员类别',date:'日期',body:'正文',kind:'类型',category:'分类',project:'项目名称',intro:'简介',number:'编号',short:'短标题',topics:'标签 / 研究要点（每行一项）',journal:'期刊',authors:'作者',year:'年份',volume:'卷期页码',publisher:'出版链接',doi:'DOI',note:'备注',featured:'首页顺序（0 不展示，1 排首位）',fields:'研究背景',preferred:'优先经验',benefits:'待遇',documents:'申请材料',subjects:'邮件主题',linkText:'按钮文字',page:'放置页面',url:'链接'}
const templates={news:{kind:'notices',date:'',title:'',body:'',photo:'',source:''},members:{name:'',group:'硕士研究生',school:'',info:'',topic:'',bio:'',education:'',photo:'',source:''},life:{title:'',photo:''},partners:{name:'',info:'',topic:'',bio:'',photo:'',source:''},gallery:{title:'',photo:'',category:'二维材料生长',source:''},papers:{title:'',journal:'',authors:'',year:new Date().getFullYear(),volume:'',doi:'',publisher:'',topics:[],summary:'',note:'',featured:0},research:{title:'',short:'',en:'',number:'',intro:'',body:'',photo:'',topics:[],caption:''},projects:{project:'',date:'',intro:'',body:''},blocks:{title:'',page:'home',body:'',photo:'',url:'',linkText:''}};
async function api(path,method='GET',body){
 const r=await fetch('https://api.github.com'+path,{method,cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw Error(({401:'令牌无效或过期',403:'权限不足、分支受保护或 API 限流',404:'检查仓库、分支、令牌权限及 docs/content.json',409:'版本冲突，请备份后重新登录',422:'提交被拒绝，请检查分支保护和版本冲突'})[r.status]||'GitHub '+r.status);
 return r.json()
}
const git=(path,...args)=>api('/repos/'+repo+'/git/'+path,...args);
const ref=()=>git('ref/heads/'+branch).then(x=>x.object.sha);
const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
$('#login').onsubmit=async ev=>{
 ev.preventDefault();const btn=$('#login button');btn.disabled=true;
 try{
 repo=$('#repo').value.trim();branch=$('#branch').value.trim();token=$('#key').value.trim();$('#key').value='';
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!/^[\w.-]+$/.test(branch))throw Error('请检查仓库与分支');
 statusText('正在核对 GitHub 身份和分支…');
 user=(await api('/user')).login;
 const info=await api('/repos/'+repo);
 if(!info.permissions?.push)throw Error('账号没有仓库写权限');
 head=await ref();base=(await git('commits/'+head)).tree.sha;
 const file=await api('/repos/'+repo+'/contents/docs/content.json?ref='+head);
 data=JSON.parse(decode(file.content));if(!data.english||!data.life)throw Error('内容结构不兼容，请检查分支');
 await start17();$('#login').hidden=true;$('#logout').hidden=$('#work').hidden=false;statusText('已读取 '+head.slice(0,7)+'。编辑后点击发布，公开网站将随 Pages 部署更新。')
 }catch(e){token='';statusText('登录失败 · '+e.message)}finally{btn.disabled=false}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
$('#logout').onclick=async()=>{if(!dirty||confirm('退出后本机仍保留草稿，继续？')){dirty=false;token='';stats17=null;try{await call18('/session/logout')}catch{alert('已清除管理登录，统计会话注销未确认。共用设备请清除本站 Cookie。')}location.reload()}};
function mark(){revision++;dirty=true;changed17();identity();$('#notice')?.replaceChildren()}
function identity(){$('#identity').textContent=user+' · '+repo+' / '+branch+(dirty?' · 未发布':'')}
function el(parent,tag,text,cls){const a=document.createElement(tag);a.textContent=text||'';a.className=cls||'';parent.append(a);return a}
function button(parent,title,fn,cls){const b=el(parent,'button',title,cls);b.onclick=fn;return b}
function select(parent,values,value,fn){const a=el(parent,'select');for(const [v,l] of Object.entries(values))a.add(new Option(l,v));a.value=value;a.onchange=()=>fn(a.value);return a}
function titleOf(x){return x.name||x.title||x.project||'未命名'}
function fields17(){
 const box=$('#fields'),tools=$('#tools');box.replaceChildren();tools.replaceChildren();
 button(tools,'收起',()=>{selected=false;draw()});
 $('h2').textContent=sections[current];let obj=data[current];
 if(Array.isArray(obj)){
 const arr=obj;
  select(tools,arr.map((v,i)=>(i+1)+'　'+titleOf(v)),index,v=>{index=+v;draw()});
 const row=el(tools,'div','','row');
 button(row,'＋ 新增',()=>{add17()},'primary');
 if(!arr.length)return;
 obj=arr[index];
 for(const [l,n] of [['上移',-1],['下移',1]])button(row,l,()=>{const j=index+n;if(arr[j]){[arr[index],arr[j]]=[arr[j],obj];index=j;mark();draw()}});
 button(row,'删除',()=>{if(confirm('删除「'+titleOf(obj)+'」？发布后生效。')){arr.splice(index,1);selected=false;index=0;mark();draw()}},'danger');
 for(const [k,v] of Object.entries(templates[current]))if(!(k in obj))obj[k]=structuredClone(v);
 if(current==='papers'&&!demo)button(row,'按 DOI 补全',async()=>{
 try{const doi=obj.doi.trim().replace(/^https?:\/\/doi.org\//,'');if(!doi)throw Error('先填写 DOI');
 const r=await fetch('https://api.crossref.org/works/'+encodeURIComponent(doi));if(!r.ok)throw Error('未找到论文');
 const p=(await r.json()).message;if(!confirm('使用 Crossref 元数据覆盖题名、期刊、作者、年份、卷页及链接？\n'+p.title[0]))return;
 Object.assign(obj,{title:p.title[0],journal:p['container-title']?.[0]||'',authors:(p.author||[]).map(x=>x.name||[x.given,x.family].filter(Boolean).join(' ')).join(', '),year:p.issued?.['date-parts']?.[0]?.[0]||obj.year,volume:[p.volume,p.page].filter(Boolean).join(', '),doi,publisher:'https://doi.org/'+doi});mark();draw()
 }catch(e){notify('error','DOI 补全失败',e.message)}
 });
 }
 el(tools,'p','中文与英文按原文配对，相同原文共用译文。多行列表的译文请逐行对应。');
 for(const k of Object.keys(obj)){
 if(k==='history'&&Array.isArray(obj[k])&&Array.isArray(obj[k][0])){const l=el(box,'label','经历 · 每行 年份 | 内容');const a=el(l,'textarea');a.rows=8;a.value=obj[k].map(x=>x.join(' | ')).join('\n');a.onchange=()=>{obj[k]=a.value.split('\n').map(x=>x.split('|').map(y=>y.trim()));mark()};continue}
 if(k==='room')continue;
 if(['filmName','labName','projectSource'].includes(k)||k==='source'&&['research','papers','gallery','archive'].includes(current))continue;
 const wrap=el(box,'div','','field'),l=el(wrap,'label',labels[k]||(k.startsWith('nav')?'导航 · '+obj[k]:k));
 wrap.dataset.field=k;
 if(k==='group'){const groups=['教授','助理教授','博士后研究员','博士研究生','硕士研究生','本科生'];select(l,Object.fromEntries(groups.map(g=>[g,g])),obj[k],v=>{obj[k]=v;mark()});continue}
 if(k==='kind'||k==='page'){
 select(l,k==='kind'?{notices:'通知公告',updates:'新闻资讯'}:{home:'首页',news:'新闻',team:'成员',join:'招聘',results:'论文',research:'科研',gallery:'设备',lab:'导览',film:'视频'},obj[k],v=>{obj[k]=v;mark()});continue}
 if(current==='projects'&&k==='id'){select(l,Object.fromEntries(data.research.map(p=>[p.id,p.title])),obj[k],v=>{obj[k]=v;mark()});continue}
 const list=Array.isArray(obj[k]),num=typeof obj[k]==='number',value=list?obj[k].join('\n'):String(obj[k]??'');
 const multi=list||value.length>70||['bio','summary','body','education','intro','filmCaption'].includes(k);
 const a=el(l,multi?'textarea':'input');if(multi)a.rows=Math.min(12,Math.max(3,value.length/45));else if(num)a.type='number';else if(k==='date')a.type='date';
 a.value=value;a.readOnly=k==='id';let en;
 const sync=()=>{obj[k]=list?a.value.split('\n').map(v=>v.trim()).filter(Boolean):num?Number(a.value):a.value;
 if(en){const lines=list?en.value.split('\n'):[en.value];(list?obj[k]:[obj[k]]).forEach((x,i)=>{if(/[一-龥]/.test(x)){if(lines[i]?.trim())data.english[x]=lines[i].trim();else delete data.english[x]}})}
 mark()};
 a.oninput=sync;
 if(current==='gallery'&&k==='title')a.oninput=()=>{
   sync();tools.querySelector('select').options[index].textContent=(index+1)+'　'+titleOf(obj)
 };
 if(current==='gallery'&&k==='category'){
   const choices=el(wrap,'datalist');choices.id='equipment-types';a.setAttribute('list',choices.id);
   for(const v of new Set(['二维材料生长','材料结构表征','物理器件实验室',...data.gallery.map(x=>x.category).filter(Boolean)]))el(choices,'option').value=v;
   a.onchange=()=>{a.value=a.value.trim();if(en)en.value=data.english[a.value]||'';sync()};
   a.oninput=()=>{obj.category=a.value.trim();if(en)en.value=data.english[obj.category]||'';mark()};
 }
 if(['photo','logo','labFile','filmFile'].includes(k)){
 if(k==='labFile'){a.readOnly=true;el(wrap,'p','三维导览保留原版，新的 HTML 需通过仓库代码审核。');continue}
 const image=['photo','logo'].includes(k);
 if(image&&value){const img=el(wrap,'img');img.src=media.has(value)?URL.createObjectURL(media.get(value)):'.'+value}
 if(image){button(wrap,'从资源库选择',()=>picker17(path=>{a.value=path;sync();draw()}));button(wrap,'本地上传',()=>upload17(path=>{a.value=path;sync();draw()}));continue}
 const f=el(wrap,'input');f.type='file';f.accept=image?'.png,.jpg,.jpeg,.webp,.gif':k==='labFile'?'.html':'.mp4,.webm';
 f.onchange=()=>{const file=f.files[0];if(!file)return;const ext='.'+file.name.split('.').pop().toLowerCase();
 if(!file.size||!f.accept.split(',').includes(ext)||file.size>(k==='filmFile'?50:20)*1024*1024){
 f.value='';return notify('error','文件未添加',file.name+' · '+(!file.size?'文件为空':file.size>(k==='filmFile'?50:20)*1024*1024?'单个文件不能超过 '+(k==='filmFile'?50:20)+' MB':'支持 '+f.accept))
 }
 if(ext==='.html'&&!confirm('仅导入团队审核过的独立 HTML。它会作为公开网页发布，可能执行脚本。'))return;
 
 a.value=(current==='gallery'?'/assets/equipment/':'/media/')+crypto.randomUUID()+ext;media.set(a.value,file);sync();draw();notify('info',image?'图片已选中 · 尚未发布':'文件已选中 · 尚未发布',file.name+' · 请点击发布到 GitHub')};continue}
 if(!num&&!['id','date','group','source','url','publisher','doi','email','en','number','authors','journal','volume','line1','line2'].includes(k)){
 en=el(el(wrap,'label','English','en'),multi?'textarea':'input');if(multi)en.rows=a.rows;
 en.value=(list?obj[k]:[obj[k]]).map(x=>data.english[x]||'').join('\n');en.oninput=sync
 }
 }
}
function serialize(){
 return JSON.stringify(data,null,2);
}
$('#backup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}));a.download='content.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
let invalid17;
function locate17(parent){
 if(!invalid17)return;
 const [k,i,field]=invalid17;
 button(parent,'定位并修改',()=>{parent.closest('dialog')?.close();go17(k==='gallery'&&room(data[k][i])?'rooms':k,i);sheet.querySelector('[data-field="'+CSS.escape(field)+'"] :is(input,textarea,select)')?.focus()})
}
function validate(){
 invalid17=null;
 for(const [section,t] of Object.entries(templates))for(const row of data[section]){
 for(const k of ['title','name','project','date','group','journal','year','short','category'])if(k in t&&!String(row[k]||'').trim()){invalid17=[section,data[section].indexOf(row),k];throw Error(sections[section]+' 第 '+(data[section].indexOf(row)+1)+' 项「'+titleOf(row)+'」请填写'+(labels[k]||k))}
 invalid17=[section,data[section].indexOf(row),section==='projects'?'id':'photo'];
 if(section==='gallery'&&row.photo&&!/^\/(assets|media)\/[\w.\/-]+\.(png|jpe?g|gif|webp)$/i.test(row.photo))throw Error('请重新上传设备图片 · '+titleOf(row));
 if(['life','research','gallery'].includes(section)&&!row.photo)throw Error('请上传图片 · '+titleOf(row));
 if(section==='projects'&&!data.research.some(r=>r.id===row.id))throw Error('请为项目选择对应的研究方向');
 }
 
 invalid17=['copy',0,'email'];if(!data.copy.email.includes('@'))throw Error('请检查联系邮箱');invalid17=null
}
async function commit(){
 validate();await validateUpload18();await online17();
 const check=async()=>{if(await ref()!==head)throw Error('分支已有新提交。请导出备份并重新登录，核对后再发布。')};
 await check();
 const content=serialize(),tree=[{path:'docs/content.json',mode:'100644',type:'blob',content}];
 for(const [path,file] of media){
 
 report('info','正在上传 '+tree.length+' / '+media.size,file.name);
 try{
 const encoded=await new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>bad(reader.error);reader.readAsDataURL(file)});
 const blob=await git('blobs','POST',{content:encoded,encoding:'base64'});
 tree.push({path:'docs'+path,mode:'100644',type:'blob',sha:blob.sha})
 }catch(e){throw Error(file.name+' 上传失败 · '+e.message)}
 }
 for(const row of data.gallery)if(media.has(row.photo)&&!tree.some(x=>x.path==='docs'+row.photo&&x.sha))throw Error('设备图片未加入提交 · '+titleOf(row));
 report('info','正在提交','核对文件树');
 const next=await git('trees','POST',{base_tree:base,tree});
 const written=await git('trees/'+next.sha+'?recursive=1');
 if(written.truncated||tree.some(t=>!written.tree.some(w=>w.path===t.path&&(!t.sha||t.sha===w.sha))))throw Error('文件树验证失败');
 for(const path of new Set(content.match(/\/(?:assets|media|tour)\/[\w./-]+\.(?:png|jpe?g|gif|webp|mp4|webm|html)/gi)||[]))if(!written.tree.some(w=>w.path==='docs'+path))throw Error('资源路径不存在 '+path);
 const c=await git('commits','POST',{message:'Update XMU 2D Lab website via CMS',tree:next.sha,parents:[head]});
 await check();
 await git('refs/heads/'+branch,'PATCH',{sha:c.sha,force:false});
 head=c.sha;base=next.sha;media.clear();dirty=false;published17();identity();return c.sha
}
$('#publish').onclick=async()=>{
 if($('#publish').disabled)return;if(!dirty)return notify('info','暂无待发布的修改');
 if(!confirm(summary17()+'\n公开发布至 '+repo+' / '+branch+' 的 docs 目录？'))return;
 $('#bar').inert=true;$('#publish').disabled=true;$('#work').inert=true;$('#logout').disabled=true;
 try{
   report('info','正在发布','核对内容和 GitHub 分支版本…');
   const paths=[...media.keys()].filter(p=>/\.(png|jpe?g|gif|webp)$/i.test(p));
   const sha=await commit();
   report('success','✓ GitHub 提交成功',sha.slice(0,7)+' · 图片 '+paths.length+' 张，等待官网部署。');
   const a=el($('#status'),'a',' 查看提交 ↗');a.href='https://github.com/'+repo+'/commit/'+sha;a.target='_blank';a.rel='noopener';
   if(['www.botianlab.com','botianlab.com','leobotian.github.io'].includes(location.hostname))void verifyLive(sha,JSON.stringify(JSON.parse(serialize())),paths,revision)
 }catch(e){report('error','发布未确认，修改已保留在本页',e.message+'。请勿关闭或刷新此页。');locate17($('#notice'))}
 finally{$('#bar').inert=false;$('#publish').disabled=false;$('#work').inert=false;$('#logout').disabled=false}
};

let atlasReady;

async function verifyFile18(path,file){
 const match=/^\/(?:assets\/equipment|media)\/[a-f0-9-]{36}\.(jpg|jpeg|png|gif|webp|mp4|webm)$/i.exec(path);
 if(!match)throw Error('仅可发布 CMS 生成的图片或视频路径');
 const ext=match[1].toLowerCase().replace('jpeg','jpg'),video=['mp4','webm'].includes(ext);
 if(!file.size||file.size>(video?50:20)*1048576)throw Error('文件大小不符合要求');
 const bytes=new Uint8Array(await file.slice(0,32).arrayBuffer()),h=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
 const type=h.startsWith('ffd8ff')?'jpg':h.startsWith('89504e470d0a1a0a')?'png':/^47494638(37|39)61/.test(h)?'gif':/^52494646........57454250/.test(h)?'webp':/^........66747970/.test(h)?'mp4':h.startsWith('1a45dfa3')?'webm':'';
 if(!type||ext!==type)throw Error('真实格式与扩展名不符');
 const u=URL.createObjectURL(file);
 try{if(video){const v=document.createElement('video');v.preload='metadata';await new Promise((ok,no)=>{const timer=setTimeout(()=>no(Error('视频解析超时')),12000);v.onloadedmetadata=()=>{clearTimeout(timer);v.videoWidth&&v.videoHeight?ok():no(Error('缺少视频画面'))};v.onerror=()=>{clearTimeout(timer);no(Error('视频无法解码'))};v.src=u})}
 else{const im=new Image();im.src=u;await im.decode();if(!im.naturalWidth||im.naturalHeight*im.naturalWidth>50000000)throw Error('不支持此图片尺寸')}}
 finally{URL.revokeObjectURL(u)}
}
async function validateUpload18(){
 if(data.copy.labFile!==baseline.copy.labFile)throw Error('三维实验室代码请通过仓库审核更新');
 if(media.size>60||Array.from(media.values()).reduce((s,f)=>s+f.size,0)>100*1048576)throw Error('每次发布最多 60 个文件，总计 100 MB');
 for(const [p,f] of media)try{await verifyFile18(p,f)}catch(e){throw Error((f.name||p)+' · '+e.message)}
}
