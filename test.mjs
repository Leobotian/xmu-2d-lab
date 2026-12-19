import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import app from './dist/server/index.js';
const db=new DatabaseSync(':memory:');
for(const sql of fs.readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+sql,'utf8').replaceAll('--> statement-breakpoint',''));
const files=new Map();
const groupMovie=fs.readFileSync('media/group-film.mp4');
files.set('films/7f863892-766b-42c6-9fd2-20bf86ac90ab.mp4',{body:groupMovie});
const env={LAB_SITE_OWNER:'owner@example.test',DB:{prepare(sql){const q=db.prepare(sql);let args=[];return {bind(...values){args=values;return this},first(){return q.get(...args)},all(){return {results:q.all(...args)}},run(){return {meta:q.run(...args)}}}}},BUCKET:{put(k,body){files.set(k,{body})},head(k){return files.has(k)?{size:files.get(k).body.length}:null},get(k,options){const r=options?.range;return r?{body:files.get(k).body.slice(r.offset,r.offset+r.length)}:files.get(k)}}};
const base='http://127.0.0.1:8261';
const auth={'oai-authenticated-user-id':'test-owner','oai-authenticated-user-email':env.LAB_SITE_OWNER};
if(process.argv.includes('--preview')){
 http.createServer(async(incoming,res)=>{
  try{
  const chunks=[];for await (const part of incoming)chunks.push(part);
  const {method}=incoming,request=new Request(base+incoming.url,{method,headers:{...incoming.headers,...auth},body:chunks.length?Buffer.concat(chunks):undefined});
  const out=await app.fetch(request,env);res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()));
  }catch(e){res.writeHead(500);res.end('error');console.log(e.message)}
 }).listen(8261,'127.0.0.1',()=>console.log(base));
}else{
 const call=(path,body,extra={},user=auth)=>app.fetch(new Request(base+path,{headers:{...user,'x-lab-id':'admin','content-type':'application/json',origin:base,...extra},method:body===undefined?'GET':'POST',body:typeof body==='string'?body:JSON.stringify(body)}),env);
 const status=async(v,n)=>{const r=await v;if(r.status!==n)throw Error(r.status+' '+(await r.text()).slice(0,200));return r};
 const get=async(...a)=>(await status(call(...a),200)).json();
 await status(call('/api/state',undefined,{},{}),401);
 await status(call('/api/state',undefined,{'x-lab-id':'foo'}),403);
 await status(call('/api/publish',{}, {origin:'https://other.test'}),403);
 const state=await get('/api/state');
 const c=state.content;
 assert.equal(c.papers.length,9);
 assert.equal(c.members.length,15);
 assert.equal(c.partners.length,4);
 assert.equal(state.version,0);
 assert.equal(c.gallery.length,23);
 assert.equal(new Set(c.gallery.map(p=>p.photo)).size,23);
 const images=[c.coLeader,...c.members.filter(m=>m.school==='材料学院'),...c.gallery];
 assert.equal(images.length,32);
 assert.equal(new Set(images.map(m=>m.photo)).size,32);
 for(const {photo} of images){
   const response=await status(call(photo),200);
   assert.match(response.headers.get('Content-Type'),/image\/webp/);
   const bytes=Buffer.from(await response.arrayBuffer());
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
   assert.equal(bytes.compare(fs.readFileSync('web'+photo)),0);
 }
 assert.equal(c.research.length,6);
 assert.equal(new Set(c.papers.map(p=>p.doi)).size,9);
 assert.equal(c.coLeader.name,'李俊竺');
 assert.equal(c.members.filter(p=>p.school==='材料学院').length,8);
 assert.equal(c.members.filter(p=>p.school==='物理科学与技术学院').length,7);
 const old=structuredClone(c);
 delete old.editionSchema;delete old.coLeader;delete old.gallery;
 old.members=old.members.slice(0,7);old.members.forEach(p=>delete p.school);
 old.research=old.research.slice(0,4);
 old.copy.description='edited by admin';
 const loadOld=async()=>{
   db.prepare("INSERT INTO editions(version,editor,created,content) VALUES(1,'editor','2026',?)").run(JSON.stringify(old));
   const content=(await get('/api/state')).content;
   db.exec("DELETE FROM editions WHERE version=1");
   return content;
 };
 old.papers[8].doi='https://doi.org/10.1016/J.CARBON.2020.11.084';
 old.papers[8].id='imported';old.papers[8].title='alternate spelling';
 assert.equal((await loadOld()).papers.length,9);
 old.papers.pop();
 const upgraded=await loadOld();
 assert.equal(upgraded.members.length,15);
 assert.equal(upgraded.papers.length,9);
 assert.equal(upgraded.gallery.length,23);
 assert.equal(upgraded.research.length,6);
 assert.equal(upgraded.copy.description,'edited by admin');
 assert.equal(upgraded.leader.school,'物理科学与技术学院');
 const duplicate=structuredClone(c);
 duplicate.papers.push({...old.papers[0],id:'duplicate',doi:'https://doi.org/'+old.papers[0].doi});
 await status(call('/api/publish',{version:0,content:duplicate}),409);
 const bad=structuredClone(c);bad.gallery[0].photo='https://example.test/x.jpg';
 await status(call('/api/publish',{version:0,content:bad}),400);
 const vm=await import('node:vm');
 const dummy={querySelector(){return {}},addEventListener(){}};
 const document={getElementById:id=>id==='site-data'?{textContent:JSON.stringify(c)}:dummy,querySelector:()=>dummy,querySelectorAll:()=>[],addEventListener(){}};
 const scripts=['model','publications','site'].map(k=>fs.readFileSync('web/'+k+'.js','utf8')).join('\n').split("menuToggle.addEventListener('click'")[0];
 const render=vm.runInNewContext(scripts+'\n;({homePage,teamPage,researchPage,galleryPage,resultsPage,findPapers})',{document,location:{search:''},matchMedia:()=>({matches:true})});
 for(const html of [render.homePage(),render.teamPage()]){
   assert(html.indexOf('田博')>=0&&html.indexOf('田博')<html.indexOf('李俊竺'));
   assert(html.indexOf('助理教授')<html.indexOf('博士后'));
   assert.equal(html.match(/class="person"/g).length,15);
   assert(!html.includes('undefined'));
 }
 for(const p of [c.leader,c.coLeader,...c.members]){
   const html=render.teamPage(p.id);
   assert(html.includes(p.school)&&html.includes(p.name)&&html.includes(p.photo));
 }
 assert(!render.teamPage('junzhu-li').includes('botian@'));
 assert.equal(render.galleryPage().match(/data-image=/g).length,23);
 assert.equal(render.researchPage().match(/class="research-card"/g).length,6);
 for(const item of c.research)assert(render.researchPage(item.id).includes(item.title));
 assert(!render.researchPage('projects').includes('undefined'));
 assert.equal(render.findPapers('cellulose',{year:new Set(),journal:new Set(),topic:new Set()}).length,1);
 assert(render.resultsPage('paper','cellulose-acetate').includes('10.1016/j.carbon.2020.11.084'));
 console.log('PASS: v5 migration, DOI deduplication, gallery, profiles, research pages and publication search');
 // Exercise the page entry logic without relying on browser media timing.
 const reelCode=fs.readFileSync('web/reel.js','utf8');
 function screening({hash='',initial=0,blocked=false,reduced=false}={}){
   const nav={offsetHeight:80},turns=[],jobs=new Map(),events={};
   let id=0;
   const win={scrollY:initial,addEventListener:(k,fn)=>events[k]=fn,scrollTo:opts=>turns.push(opts)};
   const context={window:win,location:{hash},document:{querySelector:()=>nav,hidden:false},
     innerHeight:800,reduceMotion:{matches:reduced},ResizeObserver:class{observe(){}disconnect(){}},
     setTimeout:fn=>{jobs.set(++id,fn);return id},clearTimeout:key=>jobs.delete(key)};
   const attach=vm.runInNewContext(reelCode+'\n;attachReel',context);
   function mount(){
     const ctrl=new AbortController(),style={setProperty(k,v){this[k]=v}};
     const player={plays:0,paused:true,addEventListener:(k,fn)=>events[k]=fn,
       set currentTime(t){throw Error('scroll must never seek')},
       play(){this.plays++;this.paused=false;
         if(blocked){blocked=false;return Promise.reject({name:'NotAllowedError'})}
         return Promise.resolve()
       },pause(){this.paused=true}};
     const button={hidden:true,addEventListener:(k,fn)=>events[k]=fn};
     const el={dataset:{},style,previousElementSibling:{style},querySelector:k=>k==='video'?player:button,
       getBoundingClientRect:()=>({top:800-win.scrollY})};
     attach(el,ctrl.signal);
     const move=y=>{win.scrollY=y;events.scroll()};
     const settle=()=>{for(const f of [...jobs.values()])f();jobs.clear()};
     return {mount,move,settle,events,turns,player,button,el,ctrl,context};
   }
   return mount();
 }
 const run=screening();
 run.move(239);run.settle();assert.equal(run.player.plays,0);
 run.move(250);run.move(190);run.settle();assert.equal(run.turns.length,0);
 run.move(240);run.move(277);run.move(320);run.settle();
 assert.equal(run.turns[0].top,720);assert.equal(run.turns[0].behavior,'smooth');
 assert.equal(run.player.plays,1);assert.equal(run.player.playbackRate,2);assert(run.player.muted);
 for(const y of [330,500,720,790,850])run.move(y);
 assert(!run.player.paused);assert.equal(run.turns.length,1);
 run.events.ended();assert.equal(run.el.dataset.ended,'');
 for(const y of [2500,810,720,0,480,720,5000]){run.move(y);run.settle()}
 assert.equal(run.player.plays,1);assert.equal(run.turns.length,1);
 run.ctrl.abort();
 const revisit=run.mount();assert.equal(revisit.el.dataset.ended,'');
 const early=screening();early.move(721);early.move(1200);early.move(1150);
 assert(early.player.paused);assert.equal(early.el.dataset.ended,'');
 early.move(720);early.move(0);early.move(300);early.settle();assert.equal(early.player.plays,1);
 const skip=screening();skip.move(350);skip.move(4000);skip.move(720);skip.settle();
 assert.equal(skip.player.plays,0);assert.equal(skip.turns.length,0);assert.equal(skip.el.dataset.ended,'');
 const anchor=screening({hash:'#ai-lab'});anchor.move(250);anchor.settle();assert.equal(anchor.player.plays,0);
 const restricted=screening({blocked:true,reduced:true});
 restricted.move(300);restricted.settle();await Promise.resolve();
 assert.equal(restricted.turns[0].behavior,'instant');assert(!restricted.button.hidden);
 restricted.events.click();assert(restricted.button.hidden);assert.equal(restricted.player.playbackRate,2);
 const exit=screening();exit.move(375);exit.ctrl.abort();exit.settle();assert.equal(exit.player.plays,0);
 const still=await status(call('/assets/reel-end.webp'),200);
 assert.equal(still.headers.get('Content-Type'),'image/webp');
 assert.deepEqual(Buffer.from(await still.arrayBuffer()),fs.readFileSync('web/assets/reel-end.webp'));
 console.log('PASS: one downward alignment, native 2x playback, final still, early exit, footer return, route remount, autoplay fallback and navigation');
 const video=fs.readFileSync('web/assets/elements.mp4');
 const movie='/assets/elements.mp4?v=9';
 const rangeTest=async (path,videoBytes=video)=>{
   for(const [range,expected] of [['0-1',videoBytes.subarray(0,2)],['91-1003',videoBytes.subarray(91,1004)],['-800',videoBytes.subarray(-800)],[(videoBytes.length-12)+'-',videoBytes.subarray(-12)]]){
     const res=await status(call(path,undefined,{Range:'bytes='+range}),206);
     assert.equal(res.headers.get('Content-Type'),'video/mp4');
     assert.equal(Number(res.headers.get('Content-Length')),expected.length);
     assert.deepEqual(Buffer.from(await res.arrayBuffer()),expected);
   }
   await status(call(path,undefined,{Range:'bytes='+videoBytes.length+'-'}),416);
 };
 await rangeTest(movie);
 const groupPath='/films/7f863892-766b-42c6-9fd2-20bf86ac90ab.mp4';
 const groupBytes=groupMovie;
 assert(!groupBytes.equals(video));
 assert.equal(groupBytes.length,14407369);
 assert.equal(Buffer.from(await crypto.subtle.digest('SHA-256',groupBytes)).toString('hex'),'7f863892766be2c61fd220bf86ac90ab4f08f41cfcaa634ad190270f5f5d3fce');
 await status(call('/api/seed-group-film',{}, {},{}),401);
 await rangeTest(groupPath,groupBytes);
 const groupHome=render.homePage();
 assert(groupHome.includes('poster="/assets/group-cover.webp" src="'+groupPath+'"'));
 assert(groupHome.indexOf(movie)<groupHome.indexOf(groupPath));
 assert.equal(groupHome.split(movie).length,2);
 await status(call('/assets/group-cover.webp'),200);
 console.log('PASS: independent group film, cover and range playback');
 const postFilm=(bytes,extra={})=>app.fetch(new Request(base+'/api/upload?type=film',{method:'POST',headers:{...auth,'x-lab-id':'admin',origin:base,...extra},body:bytes}),env);
 await status(postFilm(video,{'content-length':String(50*1024*1024+1)}),413);
 await status(postFilm('bogus content'),400);
 await status(call('/api/upload?type=film','unauthenticated',{},{}),401);
 const uploaded=await (await status(postFilm(video),200)).json();
 assert.match(uploaded.path,/^\/films\/.+\.mp4$/);
 await rangeTest(uploaded.path);
 const start=await get('/api/visits',undefined,{},{});
 assert.equal(start.total,43937);
 assert.equal(start.monthly,0);
 db.prepare('INSERT INTO visit_months(month,visits) VALUES(?,?)').run('2000-01',33);
 const next=await get('/api/visits',{}, {},{});
 assert.equal(next.total,43971);
 assert.equal(next.monthly,1);
 assert.deepEqual(await get('/api/visits'),next);
 const badURL=structuredClone(c);
 badURL.copy.filmFile='https://example.org/a.mp4';
 await status(call('/api/publish',{version:0,content:badURL}),400);
 c.copy.filmFile=uploaded.path;
 const home=render.homePage();
 assert(home.includes('muted playsinline')&&home.includes('/assets/reel-end.webp')&&home.includes(movie));
 assert(!home.includes('opening-pin'));
 assert(home.indexOf('class="hero"')<home.indexOf('class="reel"')&&home.indexOf('class="reel"')<home.indexOf('class="research-grid"'));
 assert(home.indexOf('class="project-grid"')<home.indexOf('class="film-section"')&&home.indexOf('class="film-section"')<home.indexOf('id="ai-lab"'));
 assert(home.includes('/assets/chip.webp')&&home.includes('/assets/hbn.webp'));
 console.log('PASS: default and R2 video seeking, size, permissions, counters, month rollover and homepage order');
 const obj=await get('/api/upload?type=lab','<!DOCTYPE html><html>Sample</html>');
 assert.match((await call(obj.path)).headers.get('Content-Security-Policy'),/sandbox allow-scripts/);
 await status(call('/api/upload','not an image'),400);
 const image=await get('/api/upload','GIF89a-test');assert.equal(await (await call(image.path)).text(),'GIF89a-test');
 c.copy.labFile=obj.path;
 c.copy.description='Lab </script><script>alert(1)</script>';
 c.members.push({...c.members[0],id:'new-test',name:'Test user',photo:image.path});
 c.news.push({...c.news[0],title:'Test announcement',id:'new-news'});
 c.papers.push({...c.papers[0],title:'Test article',id:'new-article',doi:'10.1234/test',topics:['Test topic']});
 const publish={version:0,content:c};
 await status(call('/api/publish',publish),200);
 await status(call('/api/publish',publish),409);
 const html=await (await call('/')).text();
 assert(html.includes('Test topic')&&html.includes('Test announcement')&&html.includes('Test user')&&!html.includes('<script>alert'));
 assert.equal((await call('/lab-tour.html')).status,302);
 assert.equal((await get('/api/history')).length,1);
 assert.equal((await get('/api/state')).version,1);
 assert.equal((await get('/api/state')).content.copy.filmFile,uploaded.path);
 await get('/api/publish',{version:1,content:(await get('/api/version?id=0')).content});
 assert.equal((await get('/api/state')).content.papers.length,9);
 const u={'oai-authenticated-user-id':'tester','oai-authenticated-user-email':'editor@example.test'};
 const row={alias:'test-edit',mailbox:u['oai-authenticated-user-email']};
 await get('/api/editors',row);
 const role={'x-lab-id':row.alias};
 await status(call('/api/state',undefined,role,u),200);
 await status(call('/api/editors',undefined,role,u),403);
 await get('/api/editors',{...row,remove:true});
 await status(call('/api/state',undefined,role,u),403);
 const fetchOriginal=globalThis.fetch;
 globalThis.fetch=async url=>{assert.match(url,/api\.crossref\.org\/works\/10\.1038%2Fs41467-024-52944-9/);return Response.json({message:{DOI:'10.1038/s41467-024-52944-9',title:['Single-crystal hBN'],author:[{given:'Bo',family:'Tian'}],published:{'date-parts':[[2024]]},'container-title':['Nature Communications']}})};
 const paper=await get('/api/paper',{input:'https://www.nature.com/articles/s41467-024-52944-9'});
 assert.equal(paper.year,2024);assert(paper.topics.includes('hBN'));
 globalThis.fetch=fetchOriginal;
 const tour=await (await call('/original-lab.html?embedded=1')).text();
 for(const token of ['physics-lab-tour','xmu-lab-size','data-demonstration','启动演示','fr3-demo-','全室俯视','编辑布局'])assert(tour.includes(token));
 assert.equal(tour,(await (await call('/original-lab.html')).text()));
 await import('./test-tour.mjs');
 console.log('PASS: owner & editor ID, revocation, drafts, isolation, history, concurrent writes, imported DOI fixture, HTML and image storage, original tour');
}
