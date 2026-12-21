// 填写统计服务的 HTTPS 地址，不要填密钥。
const METRICS_URL = "";
let lastView;
function recordView(route){
 if(!METRICS_URL||location.protocol!=='https:'||lastView===route)return;
 lastView=route;
 fetch(METRICS_URL.replace(/\/$/,'')+'/view',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,redirect:'error'}).catch(()=>{});
}
