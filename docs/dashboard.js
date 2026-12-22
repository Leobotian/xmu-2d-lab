'use strict';
let statsKey='';
const isoDate=t=>new Date(t).toISOString().slice(0,10);
const shift=(d,n)=>isoDate(Date.parse(d)+n*86400000);
const lengthOf=(a,b)=>1+Math.round((Date.parse(b)-Date.parse(a))/86400000);
const money=n=>n==null?'暂无数据':n.toLocaleString('zh-CN');
const pct=(n,d)=>d&&n!=null?(100*n/d).toFixed(2)+'%':'暂无数据';
const delta=(n,b)=>b&&n!=null?((n>b?'+':'')+((n-b)*100/b).toFixed(1)+'%'):'暂无数据';
const labels16={CN:'中国大陆',TW:'中国台湾',HK:'中国香港',MO:'中国澳门',Unknown:'未知地区',Legacy:'历史未分类'};
let names16;try{names16=new Intl.DisplayNames(['zh-CN'],{type:'region'})}catch{}
const place=c=>labels16[c]||names16?.of(c)||c;
const known=c=>c!=='Legacy'&&c!=='Unknown';
const ranges16={day:'今日',week:'近 7 天',recent:'近 30 天',month:'本月',year:'本年度',rolling:'近 12 个月',all:'全部时间',custom:'自定义'};
function summarize(payload,mode,start,end){
 const {days,today}=payload,first=days[0]?.day,beginGeo=days.find(d=>d.pv>(d.regions.Legacy||0))?.day;
 const b=mode==='custom'?end:today;
 const a=({day:b,week:shift(b,-6),recent:shift(b,-29),month:b.slice(0,7)+'-01',year:b.slice(0,4)+'-01-01',rolling:isoDate(new Date(b).setUTCMonth(new Date(b).getUTCMonth()-11,1)),all:first||b,custom:start})[mode];
 const n=lengthOf(a,b),prior=shift(a,-n);
 function aggregate(x,y){
  const r={total:null,regions:{},cn:null,abroad:null,count:null,located:0,geo:!!beginGeo&&y>=beginGeo};
  if(!first||y<first)return r;
  r.total=0;
  for(const row of days)if(row.day>=x&&row.day<=y){
   r.total+=row.pv;
   for(const [k,v] of Object.entries(row.regions))r.regions[k]=(r.regions[k]||0)+v
  }
  const loc=Object.keys(r.regions).filter(known);
  r.located=loc.reduce((sum,k)=>sum+r.regions[k],0);
  if(r.located||(!r.total&&r.geo)){
   r.count=loc.length;r.cn=r.regions.CN||0;r.abroad=r.located-r.cn
  }
  return r
 }
 const now=aggregate(a,b),prev=aggregate(prior,shift(a,-1));
 const month=b.slice(0,7)+'-01',last=shift(month,-1),lastStart=last.slice(0,7)+'-01';
 const mtd=aggregate(month,b).total,previousMonth=aggregate(lastStart,last).total;
 const byDay=new Map(days.map(d=>[d.day,d]));
 const points=[];
 for(let i=0;i<n;i++){
  const date=shift(a,i),row=byDay.get(date);
  const v=first&&date>=first?row?.pv||0:null;
  const regions=row?.regions||{};
  const sum=v==null?0:v-(regions.Legacy||0)-(regions.Unknown||0);
  const usable=beginGeo&&date>=beginGeo&&(sum>0||v===0);
  points.push({date,regions,total:v,cn:usable?regions.CN||0:null,out:usable?sum-(regions.CN||0):null})
 }
 return {a,b,n,now,prior,prev,first,beginGeo,points,mtd,previousMonth,monthTrend:first&&first<=lastStart?delta(mtd,previousMonth):'暂无数据',all:aggregate(first||b,b),today:aggregate(b,b).total}
}
function graphic(p,tag,attrs={},text){
 const x=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);
 if(text!==undefined)x.textContent=text;p.append(x);return x
}
function drawAtlas(root,payload){
 root.className='atlas';
 let grouping='daily',mode='recent',start=shift(payload.today,-29),end=payload.today,chosen='',expanded=false;
 const hidden=new Set(),toolbar=el(root,'div','','flex'),pick=el(root,'div','','flex'),view=el(root,'div');
 const buttons={};
 for(const [key,name] of Object.entries(ranges16))buttons[key]=button(toolbar,name,()=>{mode=key;grouping=['rolling','year','all'].includes(key)?'monthly':'daily';render()});
 const dates=[start,end].map((v,i)=>{const a=el(pick,'input');a.type='date';a.setAttribute('aria-label',i?'结束日期':'开始日期');a.value=v;a.max=payload.today;a.min='2000-01-01';return a});
 button(pick,'应用',()=>{const [a,b]=dates.map(d=>d.value);if(!a||!b||a>b||b>payload.today||a<'2000-01-01'){note.textContent='请检查日期范围，结束时间不能晚于今天。';return}start=a;end=b;render()});
 const note=el(pick,'small');
 function render(){
  view.replaceChildren();note.textContent='';pick.style.display=mode==='custom'?'flex':'none';
  for(const [key,b] of Object.entries(buttons))b.className=mode===key?'on':'';
  const s=summarize(payload,mode,start,end),r=s.now;
  el(view,'div',s.a+' 至 '+s.b+'　·　北京时间 UTC+8　/　PV 为浏览次数，非独立人数','scope');
  function cards(list){const grid=el(view,'div','','cards');for(const [k,v] of list){const cell=el(grid,'div');el(cell,'small',k);el(cell,'strong',typeof v==='string'?v:money(v))}}
  cards([['区间浏览量',r.total],['国家及地区',r.count],['中国大陆',r.cn],['境外 · 占区间 PV',r.abroad==null?'暂无数据':money(r.abroad)+' · '+pct(r.abroad,r.total)]]);
  const duo=el(view,'div','','duo');
  function histogram(title,rows,monthly){
   const box=el(duo,'section','','panel');
   el(box,'h3',title);
   const max=Math.max(1,...rows.map(d=>d.total||0));
   const text=d=>d.date+'  ·  '+(d.total==null?'暂无数据':money(d.total)+' PV');
   const read=el(box,'div',text(rows.at(-1)),'readout');
   const bars=el(box,'div','','bars');
   for(const d of rows){
    const col=el(bars,'div','','bar');col.tabIndex=0;col.setAttribute('aria-label',text(d));col.setAttribute('role','img');
    const show=()=>read.textContent=text(d);
    col.onpointerenter=col.onfocus=col.onclick=show;
    if(d.total!=null){
     const bar=el(col,'i');bar.style.height=Math.max(2,94*d.total/max)+'%';
     if(!d.total)bar.style.background='#b9c9dd'
    }
   }
   const axis=el(box,'div','','axis');
   for(const i of new Set([0,Math.floor(rows.length/2),rows.length-1]))el(axis,'span',monthly?rows[i].date:rows[i].date.slice(5));
   el(box,'small','截至 '+s.b+' · '+(monthly?'近 12 个自然月，末月截至所选日':'近 30 天，首次记录前留空'))
  }
  histogram('日浏览量',summarize(payload,'custom',shift(s.b,-29),s.b).points,false);
  histogram('月浏览量',month16(summarize(payload,'custom',isoDate(new Date(s.b).setUTCMonth(new Date(s.b).getUTCMonth()-11,1)),s.b).points),true);
  const context=el(view,'details');context.open=true;
  el(context,'summary','截至 '+s.b+' 的概览 · 本月与上个完整月比较');
  const tmp=el(context,'div','','cards');
  for(const [k,v] of [['累计浏览量',s.all.total],['当日浏览量',s.today],['当月浏览量',s.mtd],['上月浏览量',s.previousMonth]]){
   const cell=el(tmp,'div');el(cell,'small',k);el(cell,'strong',money(v))}
  el(context,'small','月环比 '+s.monthTrend+'　·　累计有记录的国家及地区 '+money(s.all.count)+'　·　当月未结束时为部分月份。');
  if(r.total==null)el(view,'p','所选区间暂无数据');else el(view,'p','区间核对　中国大陆 '+(r.cn??0)+' ＋ 境外 '+(r.abroad??0)+' ＋ 未知 '+(r.regions.Unknown||0)+' ＋ 历史未分类 '+(r.regions.Legacy||0)+' ＝ '+money(r.total)+' PV。境外指中国大陆以外有地区代码的访问，含港澳台。');
  const map=el(view,'section','','panel'),rank=el(view,'section','','panel'),trend=el(view,'section','','panel');
  const options=[...new Set(payload.days.flatMap(d=>Object.keys(d.regions)))].filter(known).sort((a,b)=>(r.regions[b]||0)-(r.regions[a]||0));
  const entries=options.filter(k=>r.regions[k]);
  function choose(k){chosen=k;hidden.delete('picked');drawTrend();trend.scrollIntoView?.({block:'nearest'})}
  world16(map,r,choose);
  function drawRank(){
   rank.replaceChildren();const bar=el(rank,'div','','flex spread');el(bar,'h3','国家及地区排行');
   if(entries.length>10)button(bar,expanded?'收起':'查看全部 '+entries.length,()=>{expanded=!expanded;drawRank()});
   if(!entries.length){el(rank,'p','暂无数据');return}
   const table=el(el(rank,'div','','scroll'),'table'),head=el(table,'tr');
   for(const k of ['排名','国家及地区','PV','占全部 PV','较前期'])el(head,'th',k);
   entries.slice(0,expanded?entries.length:10).forEach((k,i)=>{
    const tr=el(table,'tr'),v=r.regions[k];el(tr,'td',String(i+1).padStart(2,'0'));button(el(tr,'td'),place(k),()=>choose(k));
    el(tr,'td',money(v));const cell=el(tr,'td',pct(v,r.total));el(el(cell,'span','','bar'),'b').style.width=100*v/r.total+'%';
    el(tr,'td',s.beginGeo&&s.prior>=s.beginGeo?delta(v,s.prev.regions[k]):'暂无数据')
   });
   el(rank,'p','对比前 '+s.n+' 天（'+s.prior+' 至 '+shift(s.a,-1)+'）。前期覆盖不足或基数为零时不计算变化。')
  }
  function drawTrend(){
   trend.replaceChildren();const row=el(trend,'div','','flex spread');el(row,'h3','访问趋势');
   const sel=el(row,'select');sel.setAttribute('aria-label','选择国家及地区');
   sel.add(new Option('叠加地区曲线',''));for(const k of new Set([...options,...(chosen?[chosen]:[])]))sel.add(new Option(place(k),k));
   sel.value=chosen;sel.onchange=()=>choose(sel.value);
   const toggle=el(row,'div','','flex');
   for(const [key,label] of [['daily','按日'],['monthly','按月']])button(toggle,label,()=>{grouping=key;drawTrend()},grouping===key?'on':'');
   line16(trend,grouping==='monthly'?month16(s.points):s.points,chosen,hidden,grouping==='monthly');
  }
  drawRank();drawTrend()
 }
 render()
}
function month16(points){
 const out=[];
 for(const p of points){
  const date=p.date.slice(0,7);
  if(out[out.length-1]?.date!==date)out.push({date,total:null,cn:null,out:null,regions:{}});
  const m=out[out.length-1];
  for(const k of ['total','cn','out'])if(p[k]!=null)m[k]=(m[k]||0)+p[k];
  for(const [cc,v] of Object.entries(p.regions))m.regions[cc]=(m.regions[cc]||0)+v
 }
 return out
}
function line16(panel,points,cc,hidden,monthly){
 const sets=[['total','全部','#1d54c5'],['cn','中国大陆','#008374'],['out','境外','#d77b20']];
 if(cc)sets.push(['picked',place(cc),'#923fb1']);
 const vals=(p,k)=>k==='picked'?(p.cn===null?null:p.regions[cc]||0):p[k];
 const keys=el(panel,'div','','flex'),tip=el(panel,'div','','info'),box=el(panel,'div','','scroll');
 const svg=graphic(box,'svg',{viewBox:'0 0 760 275',class:'trend',tabindex:0,role:'group','aria-label':'访问折线图，左右方向键查看数值'});
 for(const [k,l,color] of sets){
  const b=button(keys,'',()=>{if(hidden.has(k))hidden.delete(k);else hidden.add(k);sync();plot()});
  el(b,'i').style.background=color;el(b,'span',l);
  function sync(){b.className=hidden.has(k)?'muted':'';b.setAttribute('aria-pressed',String(!hidden.has(k)))}sync()
 }
 function plot(){
  svg.replaceChildren();const visible=sets.filter(([k])=>!hidden.has(k));
  const n=points.length,x=i=>n===1?405:74+i*660/(n-1);
  let max=0;for(const p of points)for(const [k] of visible)max=Math.max(max,vals(p,k)||0);
  const tick=Math.max(1,Math.ceil(max/4)),y=v=>226-50*v/tick;
  const label=(a,b,t,anchor='middle')=>graphic(svg,'text',{x:a,y:b,'text-anchor':anchor,fill:'#627994','font-size':14},t);
  for(let i=0;i<=4;i++){label(66,y(tick*i)+5,money(tick*i),'end');graphic(svg,'path',{d:'M74 '+y(tick*i)+'H735',stroke:'#e0e8f2'})}
  if(!visible.length||!points.some(p=>visible.some(([k])=>vals(p,k)!=null)))label(403,123,visible.length?'暂无数据':'选择图例以显示曲线');
  const ticks=Math.min(6,n);
  for(let i=0;i<ticks;i++){const j=ticks===1?0:Math.round((n-1)*i/(ticks-1));label(x(j),252,monthly||n>300?points[j].date.slice(2,7):points[j].date.slice(5))}
  for(const [k,,color] of visible){
   let path='',move=true;
   points.forEach((p,i)=>{const v=vals(p,k);if(v==null){move=true;return}
    path+=(move?'M':'L')+x(i).toFixed(1)+' '+y(v).toFixed(1);move=false;
    if(n<45||vals(points[i-1]||{cn:null},k)==null&&vals(points[i+1]||{cn:null},k)==null)graphic(svg,'circle',{cx:x(i),cy:y(v),r:3,fill:color})});
   graphic(svg,'path',{d:path,fill:'none',stroke:color,'stroke-width':2.4,'stroke-linejoin':'round'})
  }
  const cursor=graphic(svg,'g');let pos=n-1;
  function show(i){
   pos=Math.max(0,Math.min(n-1,i));const p=points[pos];cursor.replaceChildren();
   graphic(cursor,'path',{d:'M'+x(pos)+' 20V226',stroke:'#7d93af','stroke-dasharray':'3 4'});
   tip.textContent=p.date+'　'+visible.map(([k,l,c])=>{const v=vals(p,k);if(v!=null)graphic(cursor,'circle',{cx:x(pos),cy:y(v),r:4,fill:c,stroke:'white'});return l+' '+money(v)}).join('　')
  }
  const point=e=>{const a=svg.getBoundingClientRect();show(Math.round(((e.clientX-a.left)*760/a.width-74)*(n-1)/660))};
  svg.onpointermove=svg.onpointerdown=point;
  svg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(pos+(e.key==='ArrowLeft'?-1:1))}};
  show(pos)
 }
 plot();el(panel,'p',(monthly?'按月汇总所选日期。':'按日展示。')+'首次记录以前留空，已有记录后的空日按 0 统计。未知地区和历史未分类仅计入全部曲线。')
}
// Original simplified continent silhouettes in a 360 by 180 coordinate system.
// No political or maritime boundary data. Locations are representative, not visitor coordinates.
const land16=[
'-168,65 -161,70 -143,71 -137,69 -120,70 -111,68 -98,72 -80,69 -86,63 -95,61 -94,56 -82,52 -78,54 -78,62 -65,59 -58,52 -68,48 -59,46 -73,41 -76,35 -81,30 -81,25 -84,29 -96,28 -97,22 -93,18 -87,21 -88,16 -83,11 -77,8 -80,7 -87,12 -94,15 -102,17 -110,23 -114,31 -117,28 -119,34 -124,40 -124,48 -133,54 -141,60 -151,58 -157,55 -162,56 -157,61 -166,60',
'-81,9 -75,12 -64,10 -59,8 -50,1 -35,-6 -39,-18 -45,-24 -51,-27 -54,-35 -62,-39 -66,-49 -65,-55 -73,-52 -75,-40 -71,-29 -76,-15 -81,-6 -78,1',
'-73,79 -60,82 -25,82 -13,77 -22,70 -43,59 -52,64 -55,72',
'-124,74 -115,77 -101,76 -109,72 -93,74 -83,82 -66,81 -77,74 -66,69 -76,65 -88,71',
'-17,15 -16,24 -9,29 -6,35 11,37 12,33 19,30 23,32 32,31 36,22 43,12 51,12 49,6 42,-2 40,-12 35,-18 36,-23 30,-31 20,-35 14,-32 11,-20 13,-12 9,-3 9,4 0,5 -8,4 -16,11',
'44,-16 50,-12 49,-24 44,-25',
'-10,36 -9,44 -2,44 -5,49 4,52 9,55 13,54 20,55 26,60 19,59 14,55 6,58 6,63 15,69 29,71 42,67 42,63 51,67 65,69 70,73 77,71 90,76 106,77 113,72 129,72 140,72 153,70 166,69 179,67 177,62 166,60 159,52 156,51 159,59 149,60 140,55 137,47 129,42 129,36 126,34 124,40 120,38 122,31 119,25 110,21 106,21 109,13 105,9 100,14 103,2 100,6 98,15 91,22 87,22 79,8 76,9 69,23 60,25 56,27 56,23 58,21 52,16 44,12 39,21 34,30 35,36 28,36 26,40 19,40 16,44 16,38 10,44 5,43 1,40 -5,36',
'-9,50 -6,58 -3,59 2,51 -4,50','-24,64 -18,67 -13,65 -19,63',
'113,-22 122,-17 131,-12 138,-17 143,-11 146,-18 153,-26 150,-35 143,-39 135,-34 130,-31 116,-35',
'144,-41 149,-42 147,-44','166,-46 174,-39 178,-35 176,-41 170,-46',
'95,6 105,0 107,-6 114,-8 110,-9 103,-6','109,1 117,7 119,1 116,-4 111,-4',
'130,-2 138,-2 149,-6 151,-10 143,-9 137,-5','130,31 138,36 142,44 145,44 141,36 135,33',
'120,18 124,14 126,7 122,8','120,25 122,25 121,22 120,22',
'-180,-78 -117,-74 -84,-73 -62,-63 -66,-74 -30,-78 0,-70 40,-69 80,-66 139,-68 180,-77 180,-88 -180,-88'
];
function world16(panel,r,choose){
 const top=el(panel,'div','','flex spread');el(top,'h3','全球浏览分布');const tools=el(top,'div','','flex');
 const info=el(panel,'div','选择地区查看访问趋势 · 滚轮缩放，拖动平移','info');
 const svg=graphic(panel,'svg',{viewBox:'0 0 1000 500',class:'world','aria-label':'国家及地区浏览量分布示意图'});
 const layer=graphic(svg,'g'),defs=graphic(layer,'defs'),dots=graphic(defs,'pattern',{id:'dot16',width:5,height:5,patternUnits:'userSpaceOnUse'});
 graphic(dots,'circle',{cx:2.5,cy:2.5,r:2.12,fill:'#d6e1ed'});
 const X=x=>(x+180)*1000/360,Y=y=>(90-y)*500/180;
 for(let j=-60;j<=60;j+=30)graphic(layer,'path',{d:'M0 '+Y(j)+'H1000',stroke:'#e5edf5','stroke-dasharray':'3 6'});
 for(const shape of land16)graphic(layer,'polygon',{points:shape.split(' ').map(t=>{const [x,y]=t.split(',').map(Number);return X(x)+','+Y(y)}).join(' '),fill:'url(#dot16)'});
 const peak=Math.max(0,...Object.entries(r.regions).filter(([k])=>known(k)).map(x=>x[1]));
 const colors=['#b8d8ff','#77afea','#367fd2','#1854ad','#082e70'];
 const limits=Array.from(new Set(colors.map((_,i)=>Math.ceil(Math.pow(peak,(i+1)/5))))).filter(Boolean);
 const color=v=>!v?'#c4cfdb':colors[limits.length===1?4:Math.round(4*limits.findIndex(t=>v<=t)/(limits.length-1))];
 let scale=1,tx=0,ty=0;
 const marks=[];
 for(const [code,[x,y]] of Object.entries(places).sort(([a],[b])=>(r.regions[a]||0)-(r.regions[b]||0))){
  const v=r.regions[code]||0,desc=place(code)+' · '+(v?money(v)+' PV · '+pct(v,r.total):'暂无数据');
  const dot=graphic(layer,'circle',{cx:X(x),cy:Y(y),fill:color(v),stroke:'#fff','stroke-width':.7,'data-code':code,'aria-label':desc,role:'button',tabindex:v?0:-1});
  const radius=v?5+6*Math.sqrt(v/peak):2.9;marks.push([dot,radius]);
  dot.onfocus=dot.onpointerenter=()=>{info.textContent=desc};
  dot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(code)}}
 }
 function transform(){
  tx=Math.min(0,Math.max(1000*(1-scale),tx));ty=Math.min(0,Math.max(500*(1-scale),ty));
  layer.setAttribute('transform','translate('+tx+' '+ty+') scale('+scale+')');
  for(const [dot,rad] of marks){dot.setAttribute('r',rad/Math.pow(scale,.82));dot.setAttribute('stroke-width',.8/scale)}
 }
 function zoom(k,x=500,y=250){const s=Math.max(1,Math.min(24,scale*k));tx=x-(x-tx)*s/scale;ty=y-(y-ty)*s/scale;scale=s;transform()}
 transform();button(tools,'−',()=>zoom(1/1.65));button(tools,'复位',()=>zoom(1/scale));button(tools,'＋',()=>zoom(1.65));
 const local=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
 svg.addEventListener('wheel',e=>{e.preventDefault();const p=local(e);zoom(Math.exp(-e.deltaY*.002),p.x,p.y)},{passive:false});
 const fingers=new Map();let moved=false,code,origin;
 svg.onpointerdown=e=>{if(!fingers.size){origin=local(e);moved=false;code=e.target.getAttribute('data-code')}else moved=true;
 fingers.set(e.pointerId,local(e));svg.setPointerCapture(e.pointerId)};
 const dist=()=>{const [p,q]=fingers.values();return Math.hypot(p.x-q.x,p.y-q.y)};
 svg.onpointermove=e=>{
  const old=fingers.get(e.pointerId);if(!old)return;
  const p=local(e),d=fingers.size===2?dist():0;fingers.set(e.pointerId,p);
  if(Math.hypot(origin.x-p.x,origin.y-p.y)>5)moved=true;
  if(d>0){const [a,b]=fingers.values();zoom(dist()/d,(a.x+b.x)/2,(a.y+b.y)/2)}
  else if(moved){tx+=p.x-old.x;ty+=p.y-old.y;transform()}
 };
 svg.onpointercancel=e=>fingers.delete(e.pointerId);
 svg.onpointerup=e=>{if(fingers.delete(e.pointerId)&&!moved&&code)choose(code)};
 const legend=el(panel,'div','','legend');
 for(const [i,v] of [0,...limits].entries()){
  const k=el(legend,'span');el(k,'i').style.background=color(v);const lo=i===1?1:limits[i-2]+1;
  el(k,'span',i===0?'无记录':(lo===v?v:lo+'–'+v)+' PV')
 }
 if(!peak)info.textContent='所选区间暂无可定位的地区记录';
 el(panel,'small','无国界线示意图 · 点位为国家或地区参考位置，不代表访问者位置。重叠点可放大或从排行选择。')
}
function showStats(box){
 if(!METRICS_URL){el(box,'p','尚未启用统计。请参照 Cloudflare-v16-部署教程.md 配置服务。');return}
 const form=el(box,'div','','row'),key=el(form,'input');key.type='password';key.autocomplete='off';key.placeholder='统计只读密钥（不是 GitHub 令牌）';
 const refresh=button(form,'读取统计',load,'primary'),msg=el(box,'p'),panel=el(box,'div');
 async function load(){
  const value=key.value.trim()||statsKey;key.value='';
  if(value.length<24||value===token||/^(github_pat_|ghp_)/.test(value)){msg.textContent='请使用独立的统计只读密钥';return}
  refresh.disabled=true;msg.textContent='正在读取…';const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
  try{
   const res=await fetch(METRICS_URL.replace(/\/$/,'')+'/stats',{headers:{Authorization:'Bearer '+value},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:ctrl.signal});
   if(!res.ok)throw Error(({401:'只读密钥错误',429:'请求过于频繁，请稍后再试',503:'请核对数据库绑定及建表语句'})[res.status]||'服务返回 '+res.status);
   const p=await res.json();if(p.version!==16)throw Error('请先更新 Worker 至 v16');
   panel.replaceChildren();drawAtlas(panel,p);statsKey=value;key.hidden=true;refresh.textContent='刷新统计';msg.textContent=''
  }catch(e){panel.replaceChildren();msg.textContent='读取失败 · '+e.message;key.hidden=false;statsKey=''}
  finally{clearTimeout(timer);refresh.disabled=false}
 }
 if(statsKey)load()
}
