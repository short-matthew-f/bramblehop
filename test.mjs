import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const sources=['islands.js','paint.js'].map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
new Function('assert',sources+'\n('+test.toString()+')(assert)')(assert);
function test(assert){
 const dt=1/120;
 function tick(n,dir=0,held=true){for(let i=0;i<n;i++)step(dt,dir,held)}
 // Portrait, landscape and desktop. Follow in both directions and
 // reverse repeatedly inside the steady section without shifting a pixel.
 for(const width of [392,731,860]){
  let x=1500,left=x-width/2;const track={edge:x};
  function walk(dx){
   const next=followX(left,track,x+dx,width,6000);
   assert.ok((next-left)*dx>=0&&Math.abs(next-left)<=Math.abs(dx)*1.03);
   x+=dx;left=next
  }
  for(const sign of [1,-1]){
   for(let i=0;i<200;i++)walk(sign*3);
   const anchor=left;
   for(let turn=0;turn<5;turn++){
    for(let i=0;i<30;i++)walk(-sign*3);
    for(let i=0;i<30;i++)walk(sign*3);
    walk(0)
   }
   assert.equal(left,anchor);
   const framing=(x-left)/width;
   assert.ok(Math.abs(x-width*framing-left)<1e-8);
   assert.ok(Math.abs(framing-.5)<.151)
  }
  // Defeat a keeper at the edge, stand still and step toward center.
  assert.equal(followX(0,{edge:25},25,width,6000),0);
  assert.equal(followX(0,{edge:25},30,width,6000),0)
 }
 const rooms=new Map();
 assert.equal(unlocked(1),false);
 assert.equal(enter(4),false);
 assert.equal(equip(1),false);
 assert.equal(dress(1),false);
 for(let z=0;z<6;z++){
  const base=z*6;
  assert.ok(unlocked(base));
  for(let j=0;j<6;j++){
   const id=base+j,l=build(id);
   assert.equal(l.items.filter(o=>o.kind==='bell').length,3);
   assert.equal(l.items.filter(o=>o.kind==='key').length,j===1?1:0);
   for(const a of l.sections){
    const star=l.items.find(o=>o.kind==='bell'&&o.x>a.x&&o.x<a.x+512);
    if(!rooms.has(a.k)||star)rooms.set(a.k,{id,x:a.x,star})
   }
  }
  enter(base);run.bells=[0,1,2];win();const bank=saveData.bank;
  assert.equal(run.won.bonus,61);win();assert.equal(bank,saveData.bank);
  enter(base);run.bells=[1,2];win();assert.equal(bank,saveData.bank);
  enter(base+1);
  assert.ok(!unlocked(base+5));
  for(const kind of ['key','gate']){
   const o=run.level.items.find(o=>o.kind===kind);run.x=o.x;run.y=o.y-3;tick(1)
  }
  assert.ok(run.won.secret&&unlocked(base+5)&&!unlocked(base+2));
  enter(base+5);win();assert.ok(unlocked(base+4));
  for(let k=1;k<4;k++){enter(base+k);assert.equal(run.level.id,base+k);run.x=run.level.goal;tick(1);assert.ok(run.won)}
  enter(base+4);run.x=run.level.arena;tick(1);
  const b=run.guard;assert.equal(b.hp,3+Math.floor(z/2));
  while(!b.dead){
   b.phase='rest';b.wait=1;b.stun=0;run.cool=0;run.x=b.x-43;spin();tick(1);
   assert.ok(b.stun)
  }
  run.x=run.level.goal;tick(1);assert.ok(run.won)
 }
 assert.equal(Object.keys(saveData.clears).length,36);
 assert.equal(starCount(),18);assert.ok(equip(1)&&dress(1));const balance=saveData.bank;dress(1);assert.equal(saveData.bank,balance);
 enter(0);assert.equal(run.hp,4);equip(0);
 enter(0);run.buffer=.13;tick(26,0,false);const short=run.y;
 enter(0);run.buffer=.13;tick(50);assert.ok(run.y<short-35);tick(65);assert.equal(Math.abs(run.y),0);
 // Short stops, air reversals, a late ledge jump and an early landing press.
 enter(0);tick(18,1);const stop=run.x;tick(12);
 assert.ok(run.x-stop<5&&run.v===0);
 tick(15,1);run.buffer=.15;tick(4,1);const turn=run.x;tick(11,-1);
 assert.ok(run.v<0&&run.x-turn<7);
 enter(0);run.x=run.level.sections[1].x+5*tile+8;run.floor=run.level.platforms.find(p=>p.x===run.level.sections[1].x).index;
 tick(10,1);assert.equal(run.floor,-1);run.buffer=.15;tick(1,1);assert.ok(run.vy<0);
 enter(0);run.floor=-1;run.coyote=0;run.y=-12;run.vy=140;run.buffer=.15;tick(12);
 assert.ok(run.vy<0);
 run.cool=.08;run.spinQueue=.13;tick(12);assert.ok(run.spin>0);
 enter(0);
 const crate=run.level.platforms.find(o=>o.type==='crate');
 run.x=crate.x+14;run.hp=2;run.buffer=.13;tick(50);assert.ok(crate.spent&&run.hp===3);
 const bug=run.level.foes[0];run.x=bug.x;run.y=bug.y-24;run.vy=50;tick(5);assert.ok(bug.dead&&run.vy<0);
 run.x=run.level.items.find(i=>i.kind==='flag').x;tick(1);run.y=180;tick(1);
 assert.equal(run.x,run.checkpoint);assert.ok(run.x>75&&run.falls===1);
 const snapshot=JSON.stringify(run);
 tick(120,-1);const result=JSON.stringify(run);
 run=JSON.parse(snapshot);tick(120,-1);assert.equal(JSON.stringify(run),result);
 // Search the real movement model for a clean path across each terrain pattern.
 // Remove roaming foes to isolate geometry, but keep crates, spikes, conveyors and pits.
 for(const [key,{id,x,star}] of rooms){
  enter(id);
  const L=run.level;
  L.boss=false;L.foes=[];L.items=star?[{...star}]:[];
  L.traps=L.traps.filter(o=>o.x>=x&&o.x<x+512);
  L.platforms=L.platforms.filter(o=>o.x>=x&&o.x<x+512);
  L.platforms.forEach((p,i)=>p.index=i);
  run.x=x+36;
  const snap=()=>({...run,shots:[],bullets:[],bells:[...run.bells],level:{...L,items:run.level.items.map(o=>({...o})),platforms:run.level.platforms.map(p=>({...p}))}});
  const queue=[snap()],seen=new Set();let pass=false;
  for(let index=0;index<queue.length&&index<3500&&!pass;index++){
   for(const [walk,hold] of [[0,90],[17,90],[36,90],[0,2],[12,0],[30,0],[53,0],[33,-1],[0,20]]){
    run=queue[index];run=snap();
    tick(walk,hold<0?0:1);
    if(hold>0)run.buffer=.13;
    for(let i=0;i<200;i++){
     tick(1,1,i<hold);
     if(run.floor>=0||run.falls)break
    }
    if(run.hp<3||run.falls)continue;
    if(run.x>=x+474&&(!star||run.bells.length)){pass=true;break}
    const state=[Math.round(run.x/10),run.floor,run.bells.length,Math.round(run.v/100),Math.floor(run.time*3)%10].join(':');
    if(!seen.has(state)){seen.add(state);queue.push(run)}
   }
  }
  assert.ok(pass,'No safe route in '+key+' at '+id)
 }
 console.log('36 courses, 6 shortcuts, bosses, physics, save round trip and '+rooms.size+' terrain routes passed.')
}
