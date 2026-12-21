'use strict';
let statsKey='';
function seriesFor({today,days},mode){
 const map=new Map(),monthly=mode==='year',month=today.slice(0,7);
 let total=0,mtd=0;
 for(const {day,pv} of days){
  total+=pv;if(day.startsWith(month))mtd+=pv;
  const key=monthly?day.slice(0,7):day;map.set(key,(map.get(key)||0)+pv)
 }
 const size=monthly?12:mode==='30'?30:Number(today.slice(-2));
 const points=Array.from({length:size},(_,i)=>{
  const date=new Date(today+'T00:00:00Z'),offset=i-size+1;
  if(monthly)date.setUTCMonth(date.getUTCMonth()+offset,1);else date.setUTCDate(date.getUTCDate()+offset);
  const key=date.toISOString().slice(0,monthly?7:10);
  return [key,days.length&&key>=days[0].day.slice(0,key.length)?map.get(key)||0:null]
 });
 return {points,total,mtd,now:days.at(-1)?.day===today?days.at(-1).pv:0}
}
function plotStats(box,payload,mode='month'){
 box.replaceChildren();const {total,mtd,now,points}=seriesFor(payload,mode);
 const cards=el(box,'div','','pv-cards'),fmt=n=>n.toLocaleString('zh-CN');
 for(const [name,n] of [['累计浏览量',total],['本月浏览量',mtd],['今日浏览量',now]])el(el(cards,'div',name),'strong',fmt(n));
 const tabs=el(box,'div','','row');
 for(const [key,name] of [['month','本月每日'],['30','近 30 天'],['year','近 12 个月']])button(tabs,name,()=>plotStats(box,payload,key),key===mode?'active':'');
 const tip=el(box,'div','','pv-tip'),plot=el(box,'div','','pv-plot');
 const limit=Math.max(1,Math.ceil(Math.max(...points.map(p=>p[1]||0))/4));
 const show=i=>{const [key,n]=points[i];tip.textContent=key+'　'+(n===null?'尚无记录':fmt(n)+' 次浏览')};show(points.length-1);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');plot.append(svg);
 function attrs(obj,a){for(const [k,v] of Object.entries(a))obj.setAttribute(k,v)}
 attrs(svg,{viewBox:'0 0 740 278','aria-label':'浏览量趋势',role:'group'});
 function add(tag,a,text){const x=document.createElementNS(svg.namespaceURI,tag);attrs(x,a);if(text!==undefined)x.textContent=text;svg.append(x);return x}
 const label=(x,y,t,anchor)=>add('text',{x,y,'text-anchor':anchor,fill:'#526884','font-size':15},t);
 for(let j=0;j<=4;j++){const y=232-52*j;add('line',{x1:85,x2:708,y1:y,y2:y,stroke:'#dae4f0'});label(75,y+5,fmt(limit*j),'end')}
 const coords=points.map(([k,v],i)=>[points.length===1?397:85+i*623/(points.length-1),232-52*v/limit,i]).filter(([x,y,i])=>points[i][1]!==null);
 add('polyline',{points:coords.map(([x,y])=>x+','+y).join(' '),fill:'none',stroke:'#245cd2','stroke-width':3,'stroke-linejoin':'round'});
 const step=Math.ceil(points.length/6);
 for(let i=0;i<points.length;i++){
  if((points.length-1-i)%step===0)label(points.length===1?397:85+i*623/(points.length-1),261,mode==='year'?points[i][0].slice(2):points[i][0].slice(5),'middle')
 }
 for(const [cx,cy,i] of coords){
  const dot=add('circle',{cx,cy,r:5,fill:'#fff',stroke:'#245cd2','stroke-width':3,tabindex:0,'aria-label':points[i].join('，')});
  dot.onpointerenter=dot.onfocus=dot.onclick=()=>show(i)
 }
 if(!coords.length)label(396,132,'尚未收到浏览记录','middle');
 el(box,'p','北京时间 · '+payload.today+' 更新 · PV 含重复浏览。'+(payload.days.length?'首条记录 '+payload.days[0].day+'，此前留空。':''));
 const details=el(box,'details');el(details,'summary','查看数据明细');const table=el(details,'table','','pv-table');
 for(const [key,n] of points.slice().reverse()){const row=el(table,'tr');el(row,'th',key);el(row,'td',n===null?'—':fmt(n))}
}
function showStats(box){
 if(!METRICS_URL){el(box,'p','统计尚未启用。请按压缩包中的《访问统计配置》部署统计服务，再填写 docs/metrics.js。启用前的访问无法追溯。');return}
 const form=el(box,'div'),key=el(form,'input');key.type='password';key.autocomplete='off';key.placeholder='输入统计只读密钥（请勿使用 GitHub 令牌）';
 const refresh=button(form,'读取统计',load,'primary'),msg=el(box,'p'),panel=el(box,'div');
 async function load(){
  const value=key.value.trim()||statsKey;key.value='';
  if(!value||value===token||/^(github_pat_|ghp_)/.test(value)){msg.textContent='请使用单独的统计只读密钥';return}
  refresh.disabled=true;msg.textContent='正在读取…';
  try{
   const r=await fetch(METRICS_URL.replace(/\/$/,'')+'/stats',{headers:{Authorization:'Bearer '+value},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(12000)});
   if(!r.ok)throw Error(r.status===401?'请检查统计密钥。':'统计服务暂不可用，请检查数据库绑定和允许的域名。');
   const payload=await r.json();plotStats(panel,payload);statsKey=value;key.hidden=true;refresh.textContent='刷新统计';msg.textContent=''
  }catch(e){msg.textContent='读取失败。'+e.message;key.hidden=false;statsKey=''}
  finally{refresh.disabled=false}
 }
 if(statsKey)load()
}
