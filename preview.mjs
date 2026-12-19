import './media/restore.mjs';
// Generate a portable, read-only preview with the original tour embedded.
import fs from 'node:fs';
import {siteTour} from './tour-embed.mjs';
import vm from 'node:vm';
const read=name=>fs.readFileSync('web/'+name,'utf8');
const content=vm.runInNewContext(read('content.js')+'\ninitialSite');
const assets={};
for(const file of fs.readdirSync('web/assets',{recursive:true})){
  if(!/\.(png|webp)$/.test(file))continue;
  const data=fs.readFileSync('web/assets/'+file).toString('base64');
  assets['/assets/'+file]='data:image/'+file.split('.').pop()+';base64,'+data;
}
const script=text=>'<script>'+text.replace(/<\/script/gi,'<\\/script')+'</script>';
const tour64=Buffer.from(siteTour(read('lab-tour.html'))).toString('base64');
const movie=fs.readFileSync('web/assets/elements.mp4').toString('base64');
const init=script('const previewClip=URL.createObjectURL(new Blob([Uint8Array.from(atob("'+movie+'"),c=>c.charCodeAt(0))],{type:"video/mp4"}));const previewAssets='+JSON.stringify(assets)+';const tourSource=new TextDecoder().decode(Uint8Array.from(atob("'+tour64+'"),c=>c.charCodeAt(0)));const tourLink=t=>URL.createObjectURL(new Blob([t],{type:"text/html"}));const tour=tourLink(tourSource),embed=tourLink(tourSource.replace("location.search","\'embedded=1\'"));');
const group64=fs.readFileSync('media/group-film.mp4').toString('base64');
const groupInit=script('const groupClip=URL.createObjectURL(new Blob([Uint8Array.from(atob("'+group64+'"),c=>c.charCodeAt(0))],{type:"video/mp4"}));');
const code=['model','publications','lattice','reel','site'].map(k=>script(read(k+'.js')
  .replace("return esc(value);","if(previewAssets[value])return previewAssets[value];return esc(value);")
  .replace("'/assets/elements.mp4?v=9'","previewClip")
  .replace("'/assets/reel-end.webp'","previewAssets['/assets/reel-end.webp']")
  .replace("'/assets/start.webp'","previewAssets['/assets/start.webp']")
  .replace("'/assets/group-cover.webp'","previewAssets['/assets/group-cover.webp']")
  .replace("'/films/7f863892-766b-42c6-9fd2-20bf86ac90ab.mp4'","groupClip")
  .replace("copy.labFile||'/original-lab.html'","tour")
  .replace('${labURL}?embedded=1','${embed}'))).join('\n');
const html=read('index.html')
  .replace(/<script src="[^"]+" defer><\/script>/g,'')
  .replace('<!--DATA-->',()=>'<script type="application/json" id="site-data">'+JSON.stringify(content).replaceAll('<','\\u003c')+'</script>')
  .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+read('styles.css').replaceAll('/assets/poster.webp',assets['/assets/poster.webp'])+'</style>')
  .replaceAll('"assets/xmu-crest.png"','"'+assets['/assets/xmu-crest.png']+'"')
  .replace('"assets/wafer.webp"','"'+assets['/assets/wafer.webp']+'"')
  .replace('href="/admin"','href="https://xmu-2d-lab.witty-rose-0427.chatgpt.site/admin"')
  .replace('</body>',()=>init+groupInit+code+'</body>');
for(const [,source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(source);
fs.writeFileSync(process.argv[2]||'dist/preview.html',html);
