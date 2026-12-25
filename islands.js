// The sky atlas. Each letter is a hand-built obstacle or branching route.
// The second trail on each island hides a key and a second exit.
const atlas=[
 ['Honeyhill','Bumble Baron',[
 ['Buttercup Bend','abcasde'],['Hollow Bough','ceakfdbs'],['Windmill Walk','dgbchfei'],['Bouncing Brook','esbihgfd'],['Honeycomb Hall','cgeh'],['Petal Express','ishgsjid']]],
 ['Tidepool Keys','Captain Claw',[
 ['Seashell Steps','cflbimgd'],['Shipwreck Shoals','limkcejgh'],['Swaying Sails','hgmfliga'],['Coral Current','mjlnfiheg'],['Crab Castle','minlg'],['Sunken Bells','nhmcljigf']]],
 ['Maple Ridge','Bramble Bull',[
 ['Rustle Road','obdjpgnel'],['Lantern Trail','gepkclomh'],['Amber Arcade','nmgohpjfs'],['Cider Falls','phsfnojlg'],['Acorn Armory','dogpn'],['Autumn Rush','jmpsgjohni']]],
 ['Sherbet Peaks','Frost Moth',[
 ['Peppermint Pass','qofghrdls'],['Snowdrop Slide','rqmkclngpj'],['Icicle Run','pgqnrmfhj'],['Flurry Ferry','mhljrqigfp'],['Crystal Crown','rqimjp'],['Snowball Sprint','qirpgmnjsl']]],
 ['Cinder Cove','Coal Colossus',[
 ['Pepper Pits','jtmpodnfgh'],['Lantern Lava','okhjtlmpnf'],['Smoky Switchback','prmtlgohis'],['Furnace Flight','nhigtpmljr'],['Firebell Fort','jmtoph'],['Volcano Vault','pitlmjnhrsg']]],
 ['Starglow Isle','Tempest King',[
 ['Starry Steps','slumpgtnqih'],['Cloud Observatory','fhkumojtrpg'],['Moonlit Maze','ponjshugmil'],['Thunder Road','ujltmpnhgos'],['Stormspire','tmjuoph'],['Beyond the Rainbow','sltrqunhmgjip']]]
];
const costumes=[
 ['Ember',0,'#fa6a22','#aa3327','#288ee6','#fff1c5'],
 ['Cloudberry',80,'#ef6f98','#ae366f','#64e8ce','#fff2cf'],
 ['Bluebell',170,'#478eee','#373888','#ffd131','#ebf9ff'],
 ['Moss',260,'#5cc66d','#176658','#ff7540','#fff5bd'],
 ['Moonbeam',410,'#edf4fe','#7079a8','#ac51df','#fffefa'],
 ['Midnight',600,'#5a5486','#201e50','#ff495e','#c3daf9'],
 ['Sun prince',900,'#ffbc26','#cc5222','#9e44c9','#fff9c8']
];
const charms=[
 ['None',0,'Classic controls'],['Heart leaf',6,'Start and respawn with four hearts.'],
 ['Honey magnet',14,'Pull nearby honey drops toward you.'],['Gale knot',25,'Recharge your spin twice as fast.'],
 ['Cloud step',42,'Always have a second jump in the air.'],['Lucky sprout',65,'Recover a heart every 12 drops.']
];
const stageName=id=>atlas[Math.floor(id/6)][2][id%6][0];
const island=id=>Math.floor(id/6);
const label=id=>(1+island(id))+'–'+(id%6===5?'S':id%6+1);
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const fresh=()=>({clears:{},stars:{},times:{},keys:{},bank:0,earned:0,skin:0,owned:[0],charm:0,focus:0,failures:0,quiet:false,reduced:false,session:null});
let saveData=fresh(),run=null,mode='home',emit=()=>{};
const starCount=()=>Object.values(saveData.stars).reduce((n,v)=>n+v.length,0);
const hearts=()=>saveData.charm===1?4:3;
function unlocked(id){
 if(!Number.isInteger(id)||id<0||id>=36)return false;
 const c=saveData.clears;
 if(id%6===5)return !!saveData.keys[id-4];
 if(id%6===0)return !id||!!c[id-2];
 return !!c[id-1]||id%6===4&&!!c[id+1];
}
const nextId=id=>id%6===4?Math.min(35,id+2):id%6===5?id-1:id+1;
const best=()=>{for(let j=0;j<36;j++)if(unlocked(j)&&!saveData.clears[j]&&j%6!==5)return j;return saveData.focus};
function dress(i){
 if(!costumes[i])return false;
 if(!saveData.owned.includes(i)){
  const cost=costumes[i][1];if(saveData.bank<cost)return false;
  saveData.bank-=cost;saveData.owned.push(i)
 }
 saveData.skin=i;return true
}
function equip(i){if(!charms[i]||starCount()<charms[i][1])return false;saveData.charm=i;return true}
const tile=32;
function build(id){
 const zone=island(id),code=atlas[zone][2][id%6][1],boss=id%6===4;
 const platforms=[],items=[],foes=[],traps=[],props=[],sections=[];
 let a=0,serial=0;
 function platform(x,y,w,type='land',dx=0,dy=0){
  const p={x:(a+x)*tile,y:-y*tile,w:w*tile,h:['land','ice','belt'].includes(type)?650:18,type,dx:dx*tile,dy:dy*tile};
  p.ox=p.x;p.oy=p.y;p.index=platforms.length;platforms.push(p);return p;
 }
 const land=(x,w,y=0)=>platform(x,y,w),ledge=(x,y,w=3)=>platform(x,y,w,'leaf');
 const put=(kind,x,y,key=0)=>items.push({kind,x:(a+x)*tile,y:-y*tile,key});
 const row=(x,y,n=4)=>{for(let j=0;j<n;j++)put('drop',x+j*.79,y)};
 const arc=(x,y,w=4,h=1.65)=>{for(let j=0;j<6;j++)put('drop',x+j*w/5,y+Math.sin(Math.PI*j/5)*h)};
 const spike=(x,w=1.5,y=0)=>traps.push({x:(a+x)*tile,w:w*tile,y:-y*tile});
 const sign=(x,y,text)=>props.push({x:(a+x)*tile,y:-y*tile,text});
 function enemy(x,y=0,kind='bug',range=1.5){
  const xx=(a+x)*tile;
  foes.push({kind,x:xx,y:-y*tile,ox:xx,oy:-y*tile,range:range*tile,age:serial++*.73,dir:-1});
 }
 const pad=(x,y=0)=>platform(x,y+.36,1.5,'spring');
 function crate(x,y,what){const b=platform(x,y,1.16,'crate');b.h=34;b.what=what}
 land(-3,13);sign(4,0,'→');row(5,1,4);a=10;
 const stars=[1,Math.floor(code.length/2),code.length-1];
 for(let j=0;j<code.length;j++){
  const k=code[j],before=platforms.length;let peak=[8,2];
  sections.push({x:a*tile,k});
  switch(k){
  case 'a':
   land(0,16);arc(1,1);crate(4,3.35,'heart');crate(5.16,3.35,'drop');enemy(10);ledge(12,2,3);
   row(12.5,2.9,3);peak=[13,3];break;
  case 'b':
   land(0,5);land(7.4,8.6);arc(3.6,.94,5.2);enemy(12);peak=[6.1,2.6];break;
  case 'c':
   land(0,16);ledge(2,1.7);ledge(6,3.4);ledge(10,2);row(2.3,2.6,3);row(9.9,2.9);enemy(7,0,'bug',3);peak=[7.4,4.4];break;
  case 'd':
   land(0,4);land(4,3,1);land(7,3,2);land(10,3,1);land(13,3);arc(3,2,7);enemy(11.5,1,'bug',1);peak=[8.5,3.2];break;
  case 's':
   land(0,16);pad(4);ledge(6,4.4,4);ledge(11,3);arc(4.6,1,5,4.7);row(10.8,4,4);crate(12,6.4,'feather');peak=[8.1,5.4];break;
  case 'e':
   land(0,16);spike(4);arc(3,.9,4);enemy(10,0,'hopper');crate(13,3.4,'spark');peak=[5,2.7];break;
  case 'f':
   land(0,4);land(6,3,1);land(11,5);arc(2,1,5,2);arc(8,2,5);peak=[7.5,2.2];break;
  case 'g':
   land(0,16);enemy(5,1.5,'bee',2);enemy(11,0,'bug',2);ledge(6,2,4);row(6.7,3);crate(9,5.35,'shield');peak=[7.4,3];break;
  case 'h':
   land(0,4);land(12,4);platform(6.3,1,3.5,'ferry',2.4);row(6.5,2.3);peak=[8,2.25];break;
  case 'i':
   land(0,16);spike(5,6);ledge(3,1.6,3);ledge(7,2.7);ledge(11,1.3);row(3,2.6,4);enemy(13,1.3,'bug',.7);peak=[8.6,3.7];break;
  case 'k':
   land(0,16);ledge(1.5,2);ledge(5,4);ledge(8.6,6,4);put('key',10,7);row(5,5,3);
   enemy(7,0,'hopper');sign(2,0,'↑');peak=[6,5.2];break;
  case 'l':
   land(0,16);platform(3,1.8,3,'ferry',0,1.65);ledge(7,4,4);pad(13);row(8,5,3);spike(8,2);peak=[9,5.2];break;
  case 'm':
   land(0,3.7);land(12.4,3.6);
   for(let i=0;i<3;i++)platform(5+i*2.6,1.1+i%2,2,'crumble');
   arc(4,1.3,8);peak=[8.6,3.4];break;
  case 'n':
   land(0,16);enemy(4,0,'brute');enemy(8,2.8,'bee');enemy(13,0,'bug',1.8);crate(10,3.4,'heart');row(4.5,2.3,5);peak=[5.3,2.6];break;
  case 'o':
   land(0,4);land(4,4,-1.7);land(8,4.5,-.7);land(12.5,3.5);row(5,-.7,3);ledge(4,2.1);ledge(8,3.6);ledge(12,2.2);enemy(10,-.7,'hopper',1);peak=[9.5,4.6];break;
  case 'p':
   land(0,16);pad(2);spike(5,1.8);ledge(5,4.8);enemy(10,3,'bee');ledge(10,5.8,3);crate(13,3.5,'spark');peak=[11.8,6.9];break;
  case 'q':
   platform(0,0,16,'ice');spike(4,2);spike(11,2);arc(3,1,4);arc(10,1,4);peak=[12,2.75];break;
  case 'r':
   land(0,4);land(12,4);platform(5,1.1,2.6,'ferry',0,1.1);platform(8.8,1.15,2.6,'ferry',0,-1.1);row(6,3,5);peak=[9,3.6];break;
  case 'j':
   platform(0,0,16,'belt');spike(4,1.8);enemy(10,0,'brute',2);ledge(8,2);arc(3,1);row(9,3);peak=[9.3,3.2];break;
  case 't':
   land(0,16);spike(4,8);platform(4,1.2,2.5,'crumble');ledge(8,2.5);enemy(10,4,'bee',1);row(8,3.5);peak=[8.5,3.5];break;
  case 'u':
   land(0,4);land(12,4);pad(2);platform(6,3,4,'ferry',1.8);arc(3,1,8,4.9);peak=[8,5.4];break;
  default:throw Error('Unknown room '+k)
  }
  if(stars.includes(j))put('bell',...peak,stars.indexOf(j));
  if(zone>=2&&j%3===0&&k!=='k')enemy(13,3.8,'bee',1.9);
  if(platforms.length===before)throw Error('Empty room');
  a+=16;
  if(j===Math.floor((code.length-1)/2)){
   land(0,8);put('flag',3,0);crate(6,3.4,'heart');a+=8;
  }
 }
 if(id%6===1){
  land(0,13);ledge(2,2);ledge(6,4);ledge(9,5.5,4);put('gate',11,5.5);sign(3,0,'↑');a+=13;
 }
 land(0,boss?25:14);
 const arena=boss?(a+4)*tile:0;
 if(boss){put('flag',1,0);a+=15}
 const goal=(a+9)*tile;
 return {id,zone,boss,arena,platforms,items,props,foes,traps,sections,goal,end:goal+96};
}
function enter(id){
 if(!unlocked(id))return false;
 const level=build(id);
 run={level,x:75,y:0,v:0,vy:0,face:1,hp:hearts(),floor:0,coyote:.125,buffer:0,spin:0,cool:0,immune:0,
  power:'',flap:true,key:false,drops:0,bells:[],chain:0,time:0,checkpoint:75,shots:[],bullets:[],falls:0,guard:null,won:false};
 saveData.focus=id;mode='play';return true;
}
function win(secret=false){
 const r=run;if(r.won)return;
 const id=r.level.id;
 const stars=saveData.stars[id]??=[];
 let bonus=0,newBells=0;
 for(const n of r.bells)if(!stars.includes(n)){stars.push(n);newBells++;bonus+=12}
 if(secret){
  if(!saveData.keys[id])bonus+=50;
  saveData.keys[id]=true;
 }else{
  if(!saveData.clears[id])bonus+=25;
  saveData.clears[id]=true;
 }
 const index=secret?id+'s':id,record=saveData.times[index];
 if(!record||r.time<record)saveData.times[index]=r.time;
 const target=secret?id+4:id===34?best():nextId(id);
 saveData.focus=target;saveData.bank+=bonus;saveData.earned+=bonus;
 r.won={secret,target,newBells,bonus,record:!record||r.time<record};
 saveData.session=null;emit('win')
}
const surface=()=>run.level.platforms[run.floor];
function damage(dir=1,fall=false){
 const r=run;if(!fall&&r.immune>0)return;
 if(r.power!=='shield'||fall)r.hp--;
 r.power='';r.spin=0;r.boost=false;r.spinQueue=0;
 if(fall||r.hp<=0){
  saveData.failures++;r.falls++;r.x=r.checkpoint;r.y=-12;r.v=r.vy=0;r.floor=-1;r.buffer=r.coyote=0;
  if(r.hp<=0)r.hp=hearts();
  if(r.guard&&!r.guard.dead){r.guard=null;r.bullets=[]}
  emit('respawn');
 }else{r.v=-dir*165;r.vy=-200;r.floor=-1;r.coyote=0}
 r.immune=1.5;emit('hurt')
}
function collect(n=1){
 const r=run;r.drops+=n;saveData.earned+=n;saveData.bank+=n;
 if(saveData.charm===5&&Math.floor((r.drops-n)/12)<Math.floor(r.drops/12))r.hp=Math.min(hearts(),r.hp+1);
}
function bounce(v){run.vy=-v;run.floor=-1;run.coyote=0;run.flap=true;run.buffer=0;emit('bounce')}
function spin(){
 const r=run;if(!r||r.won||r.cool>0)return;
 r.spinQueue=0;r.spin=.26;r.cool=saveData.charm===3?.32:.6;
 if(r.floor<0&&r.vy>0)r.vy=Math.min(r.vy,46);
 if(r.power==='spark')r.shots.push({x:r.x,y:r.y-15,v:r.face*395,life:1.1});
 emit('spin')
}
function bump(b){
 if(b.spent)return;
 const r=run;b.spent=true;b.bump=.23;
 if(b.what==='drop')collect(5);
 else if(b.what==='heart'){if(r.hp===hearts())collect(3);else r.hp++}
 else{r.power=b.what;r.flap=true}
 emit('crate',b)
}
function move(dt,dir,jump){
 const r=run,L=r.level;
 const base=surface();
 r.buffer=Math.max(0,r.buffer-dt);r.coyote=base && !base.gone ? .125 :Math.max(0,r.coyote-dt);
 if(r.buffer>0&&(r.coyote>0||r.flap&&(r.power==='feather'||saveData.charm===4))){
  if(!r.coyote)r.flap=false;
  r.buffer=r.coyote=0;r.floor=-1;r.boost=false;r.vy=-453;emit('jump')
 }
 if(dir)r.face=dir;
 // Braking and steering have their own rates. A quick correction shouldn't
 // cost a full tile of runway, even at the top of a jump.
 const braking=!dir||dir*r.v<0;
 const grip=base?.type==='ice'?(braking?710:520):
  base?(braking?4200:2450):(braking?3150:2040);
 const target=dir*204,acc=grip*dt;
 r.v+=clamp(target-r.v,-acc,acc);
 const step=(r.v+(base?.type==='belt'?-52:0))*dt;
 const oldX=r.x;r.x+=step;
 const locked=r.guard&&!r.guard.dead;
 r.x=clamp(r.x,locked?L.arena-16:14,locked?L.arena+324:L.end);
 for(const b of L.platforms){
  if(b.gone||b.x>r.x+12||b.x+b.w<r.x-12||r.y<=b.y+.01||r.y-27>=b.y+b.h)continue;
  if(!['land','belt','crate','ice'].includes(b.type))continue;
  if(r.x+10>b.x&&oldX+10<=b.x+.01){r.x=b.x-10;r.v=0}
  if(r.x-10<b.x+b.w&&oldX-10>=b.x+b.w-.01){r.x=b.x+b.w+10;r.v=0}
 }
 const oldY=r.y;
 // Cap the rise on release. A spring always provides its full launch.
 const cut=!jump&&r.vy<0&&!r.boost;
 if(cut)r.vy=Math.max(r.vy,-274);
 const gravity=cut?1320:1060;
 r.vy=Math.min(720,r.vy+gravity*dt);
 if(r.vy>=0)r.boost=false;
 r.y+=r.vy*dt;r.floor=-1;
 for(const b of L.platforms){
  if(b.gone||r.x+10<=b.x||r.x-10>=b.x+b.w)continue;
  if(r.vy>=0&&oldY<=(b.prev??b.y)+(b.type==='spring'?13:2.1)&&r.y>=b.y){
   r.floor=b.index;r.y=b.y;r.vy=0;r.flap=true;r.chain=0;
   if(b.type==='spring'){bounce(681);r.boost=true}
   if(b.type==='crumble'&&!b.timer)b.timer=.58;
  }else if(b.type==='crate'&&r.vy<0&&oldY-27>=b.y+b.h-.1&&r.y-27<=b.y+b.h){
   r.y=b.y+b.h+27;r.vy=60;bump(b)
  }
 }
 if(r.y>136)damage(1,true);
 for(const o of L.traps)if(r.x>o.x-5&&r.x<o.x+o.w+5&&r.y>o.y-15&&r.y<o.y+12)damage(r.face);
}
function foes(dt,jump){
 const r=run,L=r.level;
 for(const o of L.foes){
  if(o.dead||Math.abs(o.x-r.x)>680)continue;
  o.age+=dt;
  const bee=o.kind==='bee',big=o.kind==='brute',h=big?33:23;
  o.x=o.ox+Math.sin(o.age*(bee?2.2:1.48))*o.range;
  o.dir=Math.cos(o.age*(bee?2.2:1.48))<0?-1:1;
  if(bee)o.y=o.oy+Math.sin(o.age*3)*23;
  if(o.kind==='hopper')o.y=o.oy-66*Math.max(0,Math.sin(o.age*3.7));
  const x=Math.abs(r.x-o.x),dy=r.y-o.y;
  if(o.stun>0){o.stun-=dt;continue}
  const hit=r.shots.find(p=>p.life>0&&Math.abs(p.x-o.x)<20&&Math.abs(p.y-o.y+h/2)<h*.75);
  const stomp=r.vy>=0&&dy<=-h+12&&dy>=-h-3&&x<23;
  if(hit||stomp||r.spin&&x<37&&Math.abs(dy)<31){
   if(hit)hit.life=0;
   if(stomp){bounce(jump?459:322);r.chain++}
   if(big&&!o.cracked){o.cracked=true;o.stun=.54;emit('crack',o)}
   else{o.dead=true;collect(Math.min(5,1+r.chain));emit('pop',o)}
  }else if(x<(big?24:20)&&dy>-h+5&&dy<21)damage(r.x<o.x?1:-1)
 }
}
function keeper(dt,jump){
 const r=run,L=r.level,z=L.zone;
 if(!L.boss||r.guard?.dead)return;
 if(!r.guard){
  if(r.x<L.arena)return;
  const n=3+Math.floor(z/2);
  r.guard={x:L.arena+276,y:0,hp:n,max:n,phase:'warn',age:0,wait:1.35,turn:0,dir:-1,stun:0};emit('warn')
 }
 const b=r.guard;b.age+=dt;b.wait-=dt;b.stun=Math.max(0,b.stun-dt);
 if(b.phase==='warn'&&b.wait<=0){
  b.dir=b.x>L.arena+144?-1:1;
  b.phase=(b.turn+z)%3===1?'leap':'charge';b.turn++;b.wait=1.26-z*.075;b.duration=b.wait;
  b.start=b.x;b.stop=L.arena+(b.dir===1?283:34);
  // Higher islands introduce ricochets, falling embers and return waves.
  if(z>=1&&b.turn%2===1)r.bullets.push({x:b.x,y:-18,v:b.dir*(137+z*9),hop:z===2||z===5,age:0});
  if(z>=4){
   const count=z===5?3:2;
   for(let i=0;i<count;i++)r.bullets.push({x:L.arena+54+((b.turn*83+i*110)%230),y:-192,v:0,fall:true,age:-.5-i*.24})
  }
 }else if(b.phase==='leap'||b.phase==='charge'){
  const p=clamp(1-b.wait/b.duration,0,1);b.x=b.start+(b.stop-b.start)*p;
  b.y=b.phase==='leap'?-125*Math.sin(Math.PI*p):0;
  if(p===1){b.y=0;b.phase='rest';b.wait=1.7-.1*z;emit('slam');
   if(z>2)r.bullets.push({x:b.x,y:-11,v:-b.dir*(135+z*10)})
  }
 }else if(b.phase==='rest'&&b.wait<=0){b.phase='warn';b.wait=.8;emit('warn')}
 const dx=Math.abs(r.x-b.x),dy=r.y-b.y;
 const stomp=r.vy>0&&dy>=-53&&dy<=-30&&dx<34;
 const strike=b.phase==='rest'&&r.spin&&dx<54&&Math.abs(dy)<40;
 if(!b.stun&&(stomp||strike)){
  b.hp--;b.stun=1.1;if(stomp)bounce(jump?475:373);else r.v=b.x>r.x?-173:173;
  r.immune=Math.max(.7,r.immune);emit('crack',b);
  if(!b.hp){b.dead=true;collect(18);r.bullets=[];emit('pop',b)}
 }else if(!b.stun&&dy>-38&&dy<20&&dx<30)damage(b.x>r.x?1:-1);
 r.bullets=r.bullets.filter(o=>{
  o.x+=o.v*dt;
  if(o.fall||o.hop)o.age+=dt;
  if(o.fall){
   if(o.age<0)return true;
   o.y+=248*dt;
   if(o.y>0)return false
  }
  if(o.hop)o.y=-12-55*Math.abs(Math.sin(o.age*4));
  if(Math.abs(o.x-r.x)<17&&Math.abs(o.y-r.y+13)<21){if(!r.spin)damage(-Math.sign(o.v));return false}
  return Math.abs(o.x-L.arena-155)<183
 })
}
function step(dt,dir,held,spinning=false){
 const r=run;if(!r||r.won)return;
 const L=r.level;
 r.time+=dt;
 for(const k of ['spin','cool','immune'])r[k]=Math.max(0,r[k]-dt);
 if(spinning||r.spinQueue>0)spin();
 if(r.spinQueue>0)r.spinQueue=Math.max(0,r.spinQueue-dt);
 for(const b of L.platforms){
  b.prev=b.y;
  if(b.type==='ferry'){
   const f=Math.sin(r.time*1.86),x=b.ox+f*b.dx,y=b.oy+f*b.dy;
   if(b.index===r.floor){r.x+=x-b.x;r.y+=y-b.y}
   b.x=x;b.y=y
  }
  if(b.timer>0){
   b.timer-=dt;
   if(b.timer<=0){b.gone=!b.gone;b.timer=b.gone?2.3:0;if(b.index===r.floor)r.floor=-1}
  }
  if(b.bump)b.bump=Math.max(0,b.bump-dt)
 }
 move(dt,dir,held);
 r.shots=r.shots.filter(o=>{o.x+=o.v*dt;o.life-=dt;return o.life>0});
 foes(dt,held);keeper(dt,held);
 for(const o of L.items){
  if(o.got)continue;
  const dist=Math.hypot(o.x-r.x,o.y-r.y+14);
  if(o.kind==='flag'){
   if(r.x>=o.x&&r.checkpoint<o.x){o.got=true;r.checkpoint=o.x;r.hp=hearts();emit('flag',o)}
   continue
  }
  if(o.kind==='gate'){
   if(dist<38&&r.key)return win(true);
   continue
  }
  if(dist>(o.kind==='drop'?(saveData.charm===2?86:26):31))continue;
  o.got=true;
  if(o.kind==='key')r.key=true;
  if(o.kind==='bell')r.bells.push(o.key);
  if(o.kind==='drop')collect();
  emit(o.kind,o)
 }
 if(r.x>=L.goal-12&&(!L.boss||r.guard?.dead))win();
}
