import './media/restore.mjs';
import fs from 'node:fs';
import {siteTour} from './tour-embed.mjs';
import vm from 'node:vm';
import {gzipSync} from 'node:zlib';
const read=f=>fs.readFileSync(f,'utf8');
const seed=vm.runInNewContext(read('web/content.js')+'\ninitialSite');
const assets={};
for (let path of fs.readdirSync('web',{recursive:true})) {
  path=String(path);
  if(path==='content.js'||!fs.statSync('web/'+path).isFile()) continue;
  const type={mp4:'video/mp4',png:'image/png',webp:'image/webp',js:'application/javascript',html:'text/html',css:'text/css'}[path.split('.').pop()];
  if(!type) continue;
  let body=fs.readFileSync('web/'+path),format=(type.startsWith('image/')||type.startsWith('video/'))?'binary':path==='lab-tour.html'?'gzip':'text';
  assets['/'+path]=[type,format,format==='text'?body.toString():(format==='gzip'?gzipSync(siteTour(body.toString('utf8'))):body).toString('base64')];
}
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.cpSync('drizzle','dist/.openai/drizzle',{recursive:true});
const output='const seed='+JSON.stringify(seed)+', assets='+JSON.stringify(assets)+';\n'+read('worker/import.js')+'\n'+read('worker/index.js');
fs.writeFileSync('dist/server/index.js', output);
console.log(Object.keys(assets).length,'assets,',gzipSync(output).length,'bytes compressed');
