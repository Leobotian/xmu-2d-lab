function sample17(){
 const today=isoDate(Date.now()+28800000),days=[],events=[];
 for(let i=364;i>=0;i--){const day=shift(today,-i),n=Math.floor(42+18*Math.cos(i/6)+12*Math.sin(i*1.6)+.12*(364-i));const regions={CN:n-22,US:12,JP:5,SG:3,DE:2};days.push({day,pv:n,regions});
 for(let j=0;j<n;j++){const page=['home','research','team','results','home','join','gallery','news'][j%8],item=page==='research'?data.research[(i+j)%data.research.length]?.id:page==='results'?data.papers[(i+j)%data.papers.length]?.id:page==='team'?data.leader.id:'';events.push({day,hour:(j*7+i)%24,page,event:'pv',item,device:j%5===0?'mobile':j%17===0?'tablet':'desktop',lang:j%4?'zh':'en',source:['direct','search','external'][j%3],n:1})}
 for(const event of ['doi','email','partner','room','play','equipment','paperLink','recruit'])events.push({day,hour:12,event,item:({doi:data.papers[0]?.id,paperLink:data.papers[1]?.id,partner:data.partners[0]?.id,room:data.gallery[0]?.id,equipment:data.gallery[12]?.id})[event]||'',n:i%5+1})
 }return {days,events,today}
}
function paintStats17(root){
 if(demo&&!stats17)stats17=sample17();root.replaceChildren();
 const controls=row17(root);
 if(!demo){const key=input17(controls,'统计只读密钥',()=>{},'password');key.autocomplete='off';const read=btn(controls,stats17?'刷新统计':'连接 D1',async()=>{const secret=key.value.trim()||statsKey;key.value='';read.disabled=true;const wait=div(root,'pulse');try{const res=await fetch(METRICS_URL+'/stats?v=17',{headers:{Authorization:'Bearer '+secret},credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'});if(!res.ok)throw Error(res.status===401?'只读密钥无效':res.status===413?'记录超过上限，请按日期拆分查询':'接口 '+res.status);const s=await res.json();if(![16,17].includes(s.version))throw Error('版本不匹配');statsKey=secret;stats17=s;last17=new Date().toLocaleTimeString();paintStats17(root)}catch(e){notify('error','统计不可用，可重试',e.message)}finally{read.disabled=false;wait.remove()}});if(last17)el(controls,'small','更新于 '+last17)}
 const content=()=>{const m=div(root,'metrics');for(const [k,n] of [['团队成员',data.members.length],['论文成果',data.papers.length],['实验设备',data.gallery.filter(o=>!room(o)).length],['新闻公告',data.news.length]]){const a=div(m,'stat');el(a,'small',k);el(a,'strong',String(n))}const t=row17(root);for(const k of ['visual','members','papers','assets','gallery'])btn(t,menus[k],()=>go17(k));el(root,'small','当前版本 '+head.slice(0,7)+' · '+(dirty?summary17():'无未发布修改'))};
 if(!stats17){el(root,'p','暂无访问数据。输入 READ_KEY 读取汇总，密钥仅在本页内存中使用。');content();return}
 const s=stats17,t=s.today;select(controls,{...ranges16,yesterday:'昨日',ninety:'近 90 天',last:'上月'},range17,v=>{range17=v;paintStats17(root)});
 const last=shift(t.slice(0,7)+'-01',-1);
 let a=startDate17||shift(t,-29),b=endDate17||t;
 if(range17==='custom'){const x=input17(controls,'',()=>{},'date',a),y=input17(controls,'',()=>{},'date',b);btn(controls,'应用',()=>{if(!x.value||!y.value||x.value>y.value||y.value>t||lengthOf(x.value,y.value)>5000)return notify('error','检查起止日期，最多 5000 天');startDate17=x.value;endDate17=y.value;paintStats17(root)})}
 if(range17==='yesterday')a=b=shift(t,-1);if(range17==='last'){a=last.slice(0,7)+'-01';b=last}if(range17==='ninety'){a=shift(t,-89);b=t}
 const r=summarize(s,['last','ninety','yesterday'].includes(range17)?'custom':range17,a,b),now=summarize(s,'day'),y=shift(t,-1),pv=s.events?.filter(e=>e.day>=r.a&&e.day<=r.b)||[],vis=pv.filter(e=>e.event==='pv');
 el(root,'small',r.a+' — '+r.b+' · 北京时间 · 上一等长周期 '+money(r.prev.total)+' PV · '+delta(r.now.total,r.prev.total));
 const metrics=div(root,'metrics');for(const [label,v] of [['所选浏览量',r.now.total],['国家及地区',r.now.count],['境外 / 已知地区',pct(r.now.abroad,r.now.located)],['累计 PV',now.all.total],['今日',now.today],['昨日',summarize(s,'custom',y,y).today],['本月',now.mtd],['上月 · 环比 '+now.monthTrend,now.previousMonth]]){const cell=div(metrics,'stat');el(cell,'small',label);el(cell,'strong',typeof v==='string'?v:money(v))}
 const group=(rows,key)=>{const m=new Map();for(const o of rows){const k=key(o);if(k)m.set(k,(m.get(k)||0)+o.n)}return [...m].sort((a,b)=>b[1]-a[1])};
 const names=new Map([...data.papers,...data.members,...data.research,...data.gallery,...data.partners,data.leader,data.coLeader].map(o=>[o.id,titleOf(o)]));
 const title=o=>names.get(o.item)||o.item,trend=(rows,n=10)=>group(rows,e=>e.day.slice(0,n)).sort((a,b)=>a[0].localeCompare(b[0]));
 const pair=div(root,'pair'),plot=(label,list,type)=>chart17(pair,label,list,type);
 if(['dash','stats'].includes(mode)){
 const series=div(pair,'panel'),map=div(pair,'panel');let cc='';
 const show=code=>{cc=code;series.replaceChildren();chart17(series,(cc?place(cc):'每日浏览')+' · PV',r.points.filter(x=>x.total!=null).map(x=>[x.date,cc?x.regions[cc]||0:x.total]),'line')};show('');world16(map,r.now,show);
 const loc=Object.entries(r.now.regions).filter(([k])=>known(k)).sort((a,b)=>b[1]-a[1]);select(map,{'':'全部地区',...Object.fromEntries(loc.map(([k])=>[k,place(k)]))},'',show);
 plot('地区排行',loc.map(([k,n])=>[place(k),n]));plot('中国大陆与境外',r.now.located?[['中国大陆',r.now.cn],['境外',r.now.abroad]]:[],'ring');
 const base=s.days.filter(x=>x.day>=r.a&&x.day<=r.b).map(x=>({...x,n:x.pv}));plot('月浏览量',trend(base,7),'bar');plot('年浏览量',trend(base,4),'line')
 }
 if(['dash','deep'].includes(mode))plot('热门页面 · PV',group(vis,e=>routes17[e.page==='home'?'':e.page]||e.page));
 if(mode==='deep'){plot('页面语言',group(vis,e=>e.lang==='zh'?'中文':'英文'),'ring');plot('设备类别',group(vis,e=>({desktop:'桌面',tablet:'平板',mobile:'手机'})[e.device]),'ring');plot('访问来源',group(vis,e=>({internal:'站内',direct:'直接或未知',external:'外部推荐',search:'搜索引擎'})[e.source]));const v=Array.from({length:168},(_,i)=>['周'+'一二三四五六日'[Math.floor(i/24)]+' '+i%24+' 时',0]);for(const e of vis)v[((new Date(e.day).getUTCDay()+6)%7)*24+e.hour][1]+=e.n;plot('访问时段 · 北京时间',vis.length?v:[],'heat')}
 const research=vis.filter(e=>e.page==='research'&&e.item);
 if(['dash','focus'].includes(mode))plot('研究方向 · 详情浏览',group(research,title));
 if(mode==='focus'){
 const paper=vis.filter(e=>e.page==='results'&&e.item),clicks=pv.filter(e=>['doi','paperLink'].includes(e.event));
 for(const o of data.research){const list=trend(research.filter(e=>e.item===o.id));if(list.length)plot(o.title,list,'line')}
 plot('论文详情 · PV',group(paper,title));plot('代表作浏览',group(paper.filter(e=>data.papers.some(o=>o.featured&&o.id===e.item)),title));plot('按论文年份 · 点击',group(clicks,e=>String(data.papers.find(x=>x.id===e.item)?.year||'未匹配')));
 for(const [k,l] of Object.entries({doi:'DOI 点击',paperLink:'原文及记录点击',room:'实验室图片放大',equipment:'设备图片放大'}))plot(l,group(pv.filter(e=>e.event===k),title));plot('实验室与视频',group(pv,e=>e.event==='play'?'主动播放':e.event==='pv'&&e.page==='lab'?'三维页浏览':''))}
 if(mode==='join'){plot('招生与合作 · 浏览或点击次数',group(pv,e=>e.event==='pv'&&e.page==='join'?'加入我们浏览':({email:'邮箱点击',partner:'合作团队点击',recruit:'招生入口点击'})[e.event]));plot('导师介绍 · PV',group(vis.filter(e=>e.page==='team'&&[data.leader.id,data.coLeader.id].includes(e.item)),title));plot('合作团队点击',group(pv.filter(e=>e.event==='partner'),title));el(root,'p','次数不能推算申请或合作人数。')}
 if(mode==='dash')content();el(root,'small','新增维度仅覆盖 v17 开始采集后的记录。境外占比以已知地区为分母。')
}
function chart17(root,label,rows,type='rank'){
 const p=div(root,'panel'),h=row17(p);el(h,'h3',label);if(!rows.length)return el(p,'p','暂无数据');
 const c=el(p,'canvas'),ctx=c.getContext('2d'),hint=el(p,'small','悬停查看数值'),zones=[],hidden=new Set();
 c.width=1000;c.height=type==='rank'?Math.max(360,rows.length*55+32):460;c.style.width='100%';
 const save=(b,ext)=>download17(b,(demo?'模拟-':'')+label+'.'+ext);btn(h,'CSV',()=>save(new Blob(['\ufeff'+[['项目','次数'],...rows].map(r=>r.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')]),'csv'));btn(h,'PNG',()=>c.toBlob(b=>save(b,'png')));
 const colors=['#3469cf','#17a58c','#efa338','#9980db','#4ba9dc'];
 function plot(){const css=getComputedStyle(p);ctx.fillStyle=css.backgroundColor;ctx.fillRect(0,0,c.width,c.height);ctx.font='24px sans-serif';const ink=css.color,txt=(v,x,y,w=900)=>{ctx.fillStyle=ink;ctx.fillText(v,x,y,w)};zones.length=0;
 const max=Math.max(1,...rows.map(x=>x[1])),sum=rows.reduce((n,x,i)=>n+(hidden.has(i)?0:x[1]),0);let angle=-Math.PI/2;
 if(type==='line'||type==='bar'){for(let i=0;i<=4;i++){const y=375-i*80;ctx.fillStyle=css.getPropertyValue('--line');ctx.fillRect(96,y,880,2);txt(Math.round(max*i/4),4,y+6,84)}}
 rows.forEach(([k,v],i)=>{if(hidden.has(i))return;const color=colors[i%5];ctx.fillStyle=color;
 if(type==='ring'){const next=angle+Math.PI*2*v/sum;ctx.beginPath();ctx.arc(235,220,148,angle,next);ctx.lineWidth=66;ctx.strokeStyle=color;ctx.stroke();angle=next;ctx.fillRect(500,70+i*68,24,24);txt(k+'   '+pct(v,sum)+'   '+v,540,92+i*68,440);zones.push([490,60+i*68,500,60,i])}
 else if(type==='heat'){const x=70+i%24*38,y=35+Math.floor(i/24)*54;ctx.fillStyle='rgba(47,108,221,'+(.08+.92*v/max)+')';ctx.fillRect(x,y,34,49);if(i%24===0)txt(k.slice(0,2),0,y+34);if(i<24&&i%3===0)txt(i,x,448);zones.push([x,y,38,54,i])}
 else if(type==='rank'){const y=i*55+12;txt(k.length>22?k.slice(0,21)+'…':k,0,y+27,450);ctx.fillStyle='#4176d9';ctx.fillRect(470,y,420*v/max,32);txt(v,903,y+27,95);zones.push([0,y,1000,50,i])}
 else{const step=870/rows.length,x=100+step*(i+.5),y=375-v/max*320;ctx.fillStyle='#3469cf';if(type==='bar')ctx.fillRect(x-step*.34,y,step*.68,375-y);else{if(i){ctx.beginPath();ctx.moveTo(x-step,375-rows[i-1][1]/max*320);ctx.lineTo(x,y);ctx.strokeStyle='#3469cf';ctx.lineWidth=5;ctx.stroke()}ctx.beginPath();ctx.arc(x,y,rows.length<50?6:2,0,7);ctx.fill()}if(i%Math.ceil(rows.length/5)===0)txt(k,Math.min(854,x-45),425,140);zones.push([x-step/2,0,step,450,i])}
 });if(demo)txt('模拟',922,30)}
 if(type==='ring')rows.forEach(([k],i)=>btn(p,k,()=>{if(hidden.has(i))hidden.delete(i);else if(hidden.size<rows.length-1)hidden.add(i);plot()}));plot();c.onpointermove=e=>{const x=e.offsetX*c.width/c.clientWidth,y=e.offsetY*c.height/c.clientHeight,z=zones.find(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h);if(z)hint.textContent=rows[z[4]].join(' · ')}
}
