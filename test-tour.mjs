import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {siteTour} from './tour-embed.mjs';
const raw=fs.readFileSync('web/lab-tour.html','utf8');
const source=siteTour(raw);
const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
for(const js of scripts)new vm.Script(js);
const layout=JSON.parse(source.match(/data-layout-id="[^"]+">([^<]+)<\/script>/)[1]);
const lib=scripts.find(s=>s.includes('function createLabDemonstration('));
const engine=lib.slice(0,lib.indexOf('const LAB_PHOTOS='));
const context=vm.createContext({layout,atob,AbortController,TextDecoder,document:{createElement:()=>({getContext:()=>({fillRect(){}})})}});
vm.runInContext(engine,context,{timeout:4000});
const sample=vm.runInContext(`(()=>{
 const T=THREE,scene=new T.Scene(),devices=new Map();
 const factory=createLabSampleFactory(T);
 const automation=createLabAutomation(T,new T.MeshBasicMaterial(),factory);
 const arms=new Set(),belts=new Set();
 for(const item of layout.added){
   const d=automation[item.type]();
   scene.add(d.group);
   d.group.position.set(item.x,0,item.z);
   d.group.rotation.y=item.angle;
   d.group.userData.deviceId=item.id;
   d.mountAt?.(item.lift,item.pedestalHeight??0);
   d.dimension(item.size,item.width,item.height);
   if(d.rig){
     const pose=d.rig.pose.bind(d.rig);
     d.rig.pose=(angles,...more)=>{if(angles.some(a=>Math.abs(a)>.001))arms.add(item.id);return pose(angles,...more)};
   }
   if(d.runBelt){
     const run=d.runBelt.bind(d);
     d.runBelt=(t,...more)=>{if(t>0)belts.add(item.id);return run(t,...more)};
   }
   devices.set(item.id,{...item,...d});
 }
 const demo=createLabDemonstration(T,scene,devices,LAB_DEMO_LAYOUT,factory);
 demo.play(layout);
 for(let frame=0;frame<=600;frame++)demo.draw(frame*100);
 const active=demo.running&&demo.exactLayout;
 demo.pause();
 const paused=!demo.running&&demo.prepared;
 demo.play(layout);demo.draw(61000);demo.draw(61100);
 const resumed=demo.running&&demo.exactLayout;
 demo.stop();
 return {active,paused,resumed,stopped:!demo.running&&!demo.prepared,arms:arms.size,belts:belts.size};
})()`,context,{timeout:9000});
assert.deepEqual({...sample},{active:true,paused:true,resumed:true,stopped:true,arms:11,belts:7});
console.log('PASS: 60 simulated seconds of FR3 motion, 11 arms and 7 conveyors, pause, resume and stop');
