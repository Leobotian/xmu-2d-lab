const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'};
const json=(body,status=200)=>Response.json(body,{status,headers});
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const safeAlias=/^[a-zA-Z0-9_-]{2,40}$/;
const safeFile=/^\/media\/[a-f0-9-]{36}\.(?:png|jpg|webp|gif)$/;
const safeTour=/^\/tour\/[a-f0-9-]{36}\.html$/;
const emailPattern=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
// Upgrade old editions on read. A subsequent editor save persists the marker,
// so later edits and intentional removals stay intact.
function mergeSchools(data) {
  for(const k of ['filmFile','filmName','filmTitle','filmCaption'])data.copy[k]??=seed.copy[k];
  if(!data.copy.filmFile && data.copy.filmCaption==='二维材料的多样性')data.copy.filmCaption=seed.copy.filmCaption;
  if(!data.copy.labFile && data.copy.labIntro==='在三维全景中切换室内环视和全室俯视，或选择观察点查看设备与对照照片。')data.copy.labIntro=seed.copy.labIntro;
  for(const item of data.research||[]){
    const ref=({'hbn-crystal':2010,'direct-growth':2011})[item.id];
    if(!ref||item.photo!=='/assets/jun/'+ref+'.webp')continue;
    const current=seed.research.find(p=>p.id===item.id);
    item.photo=current.photo;
    item.caption=current.caption;
  }
  if(data.editionSchema===2)return data;
  data.coLeader??=seed.coLeader;
  data.leader.school??=seed.leader.school;
  data.copy.navGallery??=seed.copy.navGallery;
  if(data.copy.school==='厦门大学物理科学与技术学院')data.copy.school=seed.copy.school;
  data.gallery??=seed.gallery;
  data.links=seed.links;
  const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  for(const p of seed.members) {
    const old=data.members.find(m=>m.id===p.id||m.source===p.source||norm(m.name)===norm(p.name));
    if(old)old.school||=p.school;
    else if(p.school===seed.coLeader.school)data.members.push(p);
  }
  for(const item of seed.research.filter(p=>!p.project)){
    if(!data.research.some(r=>r.id===item.id||r.source===item.source||norm(r.title)===norm(item.title)))data.research.push(item);
  }
  const paper=seed.papers.find(p=>p.id==='cellulose-acetate');
  if(!data.papers.some(p=>p.id===paper.id||doiKey(p.doi||p.publisher)===paper.doi||norm(p.title)===norm(paper.title)))data.papers.push(paper);
  data.editionSchema=2;
  return data;
}
const doiKey=value=>String(value||'').toLowerCase().trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/,'');
function checkContent(data) {
  if(!data || !data.copy || !data.leader || !data.recruitment || !data.archive || !data.links)fail(400,'数据不完整');
  const required=(obj,keys)=>{ for(const k of keys.split(' ')) if(!String(obj[k]??'').trim())fail(400,'请补全必填字段 '+k)};
  const strings=arr=>Array.isArray(arr)&&arr.every(s=>typeof s==='string');
  required(data.copy,'name brand line1 line2 email');
  required(data.leader,'name id');
  if(!data.coLeader||!strings(data.coLeader.bio)||!strings(data.coLeader.history)||!emailPattern.test(data.coLeader.email))fail(400,'请检查第二位导师的资料和邮箱');
  required(data.coLeader,'name id');
  if(data.coLeader.id===data.leader.id)fail(400,'导师 ID 重复');
  if(!emailPattern.test(data.copy.email))fail(400,'请检查联系邮箱');
  if(!strings(data.leader.bio)||!strings(data.leader.history)||!Object.keys(seed.recruitment).every(k=>strings(data.recruitment[k])))fail(400,'请检查导师和招募资料');
  const dois=new Set();
  for(const [key,fields] of Object.entries({gallery:'title category photo',members:'name group',partners:'name info',papers:'title year journal authors',news:'title date body kind',research:'title short',blocks:'title page'})){
    if(!Array.isArray(data[key]))fail(400,'内容格式有误');
    const ids=new Set();
    for(const entry of data[key]){
      required(entry,fields);
      if(!/^[a-z0-9-]{1,80}$/.test(entry.id)||ids.has(entry.id))fail(400,'内容 ID 无效或重复');
      ids.add(entry.id);
      if(['research','papers'].includes(key)&&!strings(entry.topics))fail(400,'标签格式有误');
      if(key==='papers'){
        if(!/^\d{4}$/.test(entry.year))fail(400,'发表年份应为四位数');
        if(entry.doi){
          const doi=doiKey(entry.doi);
          if(dois.has(doi))fail(409,'存在重复 DOI，请检查论文库。');
          dois.add(doi);
        }
      }
      if(key==='news'&&!['notices','updates'].includes(entry.kind))fail(400,'新闻分类有误');
    }
  }
  function visit(obj,depth=0){
    if(depth>6)fail(400,'内容层级过多');
    for(const [k,v] of Object.entries(obj)){
      if(['__proto__','prototype','constructor'].includes(k)||v==null)fail(400,'字段无效');
      if(typeof v==='object'){visit(v,depth+1);continue}
      if(typeof v!=='string'&&typeof v!=='number')fail(400,'格式无效');
      if(!v)continue;
      if(['photo','logo'].includes(k)&&!(safeFile.test(v)||(String(v).startsWith('/assets/')&&Object.hasOwn(assets,v))))fail(400,'图片地址无效');
      if(k==='filmFile'&&!safeVideo.test(v))fail(400,'视频地址无效');
      if(k==='labFile'&&!safeTour.test(v))fail(400,'实验室文件地址无效');
      if(['source','publisher','projectSource','url'].includes(k) && !/^https?:\/\/[^\s]+$/i.test(v))fail(400,'外部链接请填写完整的 http 或 https 地址');
    }
  }
  visit(data);
  // Built-in navigation destinations are never controlled by imported metadata.
  data.links=seed.links;
  return data;
}
async function latest(env,version) {
  const stmt=version===undefined?env.DB.prepare('SELECT * FROM editions ORDER BY version DESC LIMIT 1'):env.DB.prepare('SELECT * FROM editions WHERE version=?').bind(version);
  const row=version===0?null:await stmt.first();
  if(!row&&version)fail(404,'未找到该版本');
  return row ? {...row,content:mergeSchools(JSON.parse(row.content))} : {version:0,content:seed};
}
function user(req,env){
  const mailbox=(req.headers.get('oai-authenticated-user-email')||'').trim().toLowerCase();
  if(!req.headers.get('oai-authenticated-user-id')||!mailbox)fail(401,'请先登录网站账号');
  return {mailbox,owner:mailbox===env.LAB_SITE_OWNER?.trim().toLowerCase()};
}
async function editor(req,env){
  const identity=user(req,env);
  const alias=req.headers.get('x-lab-id')||'';
  const saved=await env.DB.prepare('SELECT alias FROM editors WHERE mailbox=?').bind(identity.mailbox).first();
  if(!safeAlias.test(alias)||alias!==(saved?.alias||(identity.owner?'admin':null)))fail(403,'管理员 ID 与当前登录账号不匹配');
  return {...identity,alias};
}
async function readJSON(req){
  if(!req.headers.get('content-type')?.includes('application/json'))fail(415,'需要 JSON 格式');
  const raw=await req.text();
  if(new TextEncoder().encode(raw).length>850000)fail(413,'内容超过 850 KB，请精简正文。');
  try{return JSON.parse(raw)}catch{fail(400,'数据无法解析')}
}
async function upload(req,env,lab) {
  const max=(lab?32:8)*1024*1024;
  if(Number(req.headers.get('content-length'))>max)fail(413,'文件过大');
  const bytes=new Uint8Array(await req.arrayBuffer());
  if(!bytes.length||bytes.length>max)fail(413,'文件为空或过大');
  const start=String.fromCharCode(...bytes.slice(0,12));
  let ext;
  if(lab) {
    if(!/<(?:!doctype html|html|body|script|canvas|div)\b/i.test(new TextDecoder().decode(bytes.subarray(0,16384))))fail(400,'请选择有效的 HTML 文件');
    ext='html';
  } else {
    ext=start.startsWith('\x89PNG\r\n\x1a\n')?'png':start.startsWith('\xff\xd8\xff')?'jpg':start.startsWith('RIFF')&&start.endsWith('WEBP')?'webp':/^GIF8[79]a/.test(start)?'gif':'';
    if(!ext)fail(400,'仅支持 JPEG、PNG、WebP 或 GIF 图片');
  }
  const key=(lab?'tour/':'media/')+crypto.randomUUID()+'.'+ext;
  await env.BUCKET.put(key,bytes);
  return json({path:'/'+key});
}
// The two public XMU homepage counters at 2026-12-18 23:47 China time.
// Only cumulative figures are available, so do not impute monthly figures.
const legacyVisits=21576+22361;
async function visits(env,increment){
  const month=new Date(Date.now()+8*3600000).toISOString().slice(0,7);
  if(increment)await env.DB.prepare('INSERT INTO visit_months(month,visits) VALUES(?,1) ON CONFLICT(month) DO UPDATE SET visits=visits+1').bind(month).run();
  const counts=await env.DB.prepare('SELECT COALESCE(SUM(visits),0) AS total, COALESCE(SUM(CASE WHEN month=? THEN visits ELSE 0 END),0) AS monthly FROM visit_months').bind(month).first();
  return json({total:legacyVisits+Number(counts.total),monthly:Number(counts.monthly),month});
}
const safeVideo=/^\/films\/[a-f0-9-]{36}\.(mp4|webm)$/;
async function saveFilm(req,env){
  const max=50*1024*1024;
  if(Number(req.headers.get('content-length'))>max)fail(413,'视频请控制在 50 MB 以内');
  const bytes=new Uint8Array(await req.arrayBuffer());
  if(bytes.length>max)fail(413,'视频请控制在 50 MB 以内');
  if(bytes.length<32)fail(400,'视频文件不完整');
  const signature=String.fromCharCode(...bytes.subarray(0,128));
  let ext;
  if(signature.slice(4,8)==='ftyp' && /isom|iso[2-9]|mp4[12]|avc1|M4V |dash/.test(signature.slice(8,56))){
    const view=new DataView(bytes.buffer);
    let moov=false,mdat=false;
    for(let pos=0;pos+8<=bytes.length;){
      let len=view.getUint32(pos);
      const tag=view.getUint32(pos+4);
      if(len===1&&pos+16<=bytes.length)len=Number(view.getBigUint64(pos+8));
      if(len===0)len=bytes.length-pos;
      if(len<8||pos+len>bytes.length)fail(400,'无法识别 MP4 文件');
      if(tag===0x6d6f6f76 && len>32)moov=true;
      if(tag===0x6d646174 && len>8)mdat=true;
      pos+=len;
    }
    if(moov&&mdat)ext='mp4';
  }else if(new DataView(bytes.buffer).getUint32(0)===0x1a45dfa3&&signature.includes('webm'))ext='webm';
  if(!ext)fail(400,'请上传有效的 MP4 或 WebM 视频');
  const key='films/'+crypto.randomUUID()+'.'+ext;
  await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:'video/'+ext}});
  return json({path:'/'+key});
}
// Seek requests can be as small as two bytes on Safari. Decode only the
// requested segment of the packaged movie, or stream that range from R2.
async function filmResponse(req,env,path){
  const packed=assets[path]?.[0]==='video/mp4'?assets[path][2]:null;
  const key=path.slice(1);
  const size=packed?packed.length/4*3-(packed.endsWith('==')?2:packed.endsWith('=')?1:0):(await env.BUCKET.head(key))?.size;
  if(!size)fail(404,'视频不存在');
  const range=req.headers.get('range');
  let lo=0,hi=size-1;
  if(range){
    const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
    if(!m||(!m[1]&&!m[2]))lo=size;
    else if(!m[1])lo=Math.max(0,size-Number(m[2]));
    else{lo=Number(m[1]);if(m[2])hi=Math.min(hi,Number(m[2]))}
    if(lo>hi)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  }
  const length=hi-lo+1;
  const h={...headers,'Cache-Control':'private, max-age=86400','Content-Type':path.endsWith('.mp4')?'video/mp4':'video/webm','Content-Length':String(length),'Accept-Ranges':'bytes'};
  if(range)h['Content-Range']='bytes '+lo+'-'+hi+'/'+size;
  let body=null;
  if(req.method!=='HEAD'){
    if(packed){
      const bin=atob(packed.slice(Math.floor(lo/3)*4,Math.ceil((hi+1)/3)*4));
      body=new Uint8Array(length);
      for(let i=0,offset=lo%3;i<length;i++)body[i]=bin.charCodeAt(i+offset);
    }else{
      const obj=await env.BUCKET.get(key,range?{range:{offset:lo,length}}:{});
      if(!obj)fail(404,'视频不存在');
      body=obj.body;
    }
  }
  return new Response(body,{status:range?206:200,headers:h});
}

async function api(req,env,url) {
  const path=url.pathname.slice(5);
  const write=req.method==='POST';
  if(write && (req.headers.get('origin')!==url.origin || req.headers.get('sec-fetch-site')==='cross-site'))fail(403,'请从管理端提交');
  if(!write&&req.method!=='GET')fail(405,'请求方式不支持');
  if(path==='visits')return visits(env,write);
  if(path==='identity'&&!write){
    const who=user(req,env);
    return json({owner:who.owner,mailbox:who.mailbox});
  }
  const who=await editor(req,env);
  if(path==='state'&&!write)return json({...await latest(env),owner:who.owner,alias:who.alias});
  if(path==='history'&&!write)return json((await env.DB.prepare('SELECT version,created,editor FROM editions ORDER BY version DESC LIMIT 40').all()).results);
  if(path==='version'&&!write)return json(await latest(env,Number(url.searchParams.get('id'))));
  if(path==='editors'){
    if(!who.owner)fail(403,'仅站长可以管理权限');
    if(write){
      let {alias,mailbox,remove}=await readJSON(req);
      mailbox=String(mailbox).trim().toLowerCase();
      const own=who.mailbox===mailbox;
      if(!emailPattern.test(mailbox)||!safeAlias.test(alias)||(!own&&alias==='admin'))fail(400,'请检查邮箱和 ID');
      if(remove){
        if(own)fail(403,'不能移除站长');
        await env.DB.prepare('DELETE FROM editors WHERE mailbox=? AND alias=?').bind(mailbox,alias).run();
      }else{
        try {await env.DB.prepare('INSERT INTO editors(alias,mailbox) VALUES(?,?) ON CONFLICT(mailbox) DO UPDATE SET alias=excluded.alias').bind(alias,mailbox).run()}
        catch{fail(409,'该 ID 已被使用，请更换。')}
      }
    }
    return json((await env.DB.prepare('SELECT * FROM editors ORDER BY alias').all()).results);
  }
  if(path==='upload'&&write&&url.searchParams.get('type')==='film')return saveFilm(req,env);
  if(path==='upload'&&write)return upload(req,env,url.searchParams.get('type')==='lab');
  if(path==='paper'&&write)return json(await importPaper(String((await readJSON(req)).input||'').trim().slice(0,2048)));
  if(path==='publish'&&write){
    const {version,content}=await readJSON(req);
    if(!Number.isSafeInteger(version)||version<0)fail(400,'版本号无效');
    checkContent(mergeSchools(content));
    const created=new Date().toISOString();
    const result=await env.DB.prepare('INSERT INTO editions(version,editor,created,content) SELECT ?,?,?,? WHERE COALESCE((SELECT MAX(version) FROM editions),0)=? ON CONFLICT(version) DO NOTHING')
      .bind(version+1,who.alias,created,JSON.stringify(content),version).run();
    if(!result.meta.changes)fail(409,'线上已有新版本，当前草稿已保留。请先核对版本记录。');
    return json({version:version+1,created});
  }
  fail(404,'找不到该操作');
}
const labCsp="sandbox allow-scripts allow-pointer-lock; default-src 'none'; img-src data: blob: https:; media-src data: blob: https:; style-src 'unsafe-inline' https:; font-src data: https:; script-src 'unsafe-inline' 'unsafe-eval' blob: https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com https://threejs.org https://esm.sh; worker-src blob:; connect-src data: blob: https://cdn.jsdelivr.net https://unpkg.com https://threejs.org https://esm.sh; base-uri 'none'; form-action 'none'";
function response(body,mime,extra={}){
  return new Response(body,{headers:{...headers,'Content-Type':mime+((mime.startsWith('image/')||mime==='application/octet-stream')?'':'; charset=utf-8'),...extra}});
}
function asset(path,extra={}){
  const [type,format,raw]=assets[path];
  if(format==='text')return response(raw,type,extra);
  let bytes;
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(raw);
  else{
    const binary=atob(raw);
    bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  }
  return response(format==='gzip'?new Response(bytes).body.pipeThrough(new DecompressionStream('gzip')):bytes,type,extra);
}
async function handle(req,env) {
  const url=new URL(req.url),path=url.pathname;
  if(path.startsWith('/api/'))return api(req,env,url);
  if(!['GET','HEAD'].includes(req.method))fail(405,'不支持该操作');
  if(assets[path]?.[0]==='video/mp4'||safeVideo.test(path))return filmResponse(req,env,path);
  if(safeTour.test(path)||safeFile.test(path)){
    const obj=await env.BUCKET.get(path.slice(1));
    if(!obj)fail(404,'文件不存在');
    if(safeTour.test(path))return response(obj.body,'text/html',{'Content-Security-Policy':labCsp});
    const ext=path.split('.').pop();
    return response(obj.body,'image/'+(ext==='jpg'?'jpeg':ext),{'Cache-Control':'private,max-age=86400'});
  }
  if(path==='/admin'||path==='/admin/'||path==='/admin.html'){
    if(!req.headers.get('oai-authenticated-user-id'))return Response.redirect(url.origin+'/signin-with-chatgpt?return_to=%2Fadmin',302);
    return asset('/admin.html',{'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"});
  }
  if(path==='/'||path==='/index.html'){
    const {content,version}=await latest(env);
    const raw=JSON.stringify(content).replace(/</g,'\\u003c');
    return response(assets['/index.html'][2].replace('<!--DATA-->',()=>'<script id="site-data" type="application/json" data-version="'+version+'">'+raw+'</script>'),'text/html');
  }
  if(path==='/lab-tour.html'){
    const {content}=await latest(env);
    if(safeTour.test(content.copy.labFile))return Response.redirect(url.origin+content.copy.labFile+url.search,302);
  }
  if(path==='/original-lab.html')return asset('/lab-tour.html');
  if(Object.hasOwn(assets,path))return asset(path,path.startsWith('/assets/jun/')?{'Cache-Control':'private, max-age=86400'}:{});
  return new Response(assets['/404.html'][2],{status:404,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
}
export default {async fetch(req,env){
  try{return await handle(req,env)}
  catch(err){
    if(!err.status)console.error('Site operation failed',String(err.message).slice(0,150));
    return json({error:err.status?err.message:'服务器暂时无法处理，请重试。'},err.status||500);
  }
}};
