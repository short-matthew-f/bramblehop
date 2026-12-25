const $=id=>document.getElementById(id),modal=$('modal');
const shapes={
 left:'M5 12 18 3V21Z',right:'M19 12 6 3V21Z',up:'M2 12 12 2 22 12H16V21H8V12Z',
 pause:'M5 4H10V20H5ZM14 4H19V20H14Z',close:'M5 3L12 10 19 3 21 5 14 12 21 19 19 21 12 14 5 21 3 19 10 12 3 5Z',
 home:'M2 11 12 2 22 11H19V21H14V14H10V21H5V11Z',
 spin:'M2 12C2 1 18 -1 21 9Q26 22 8 22Q21 18 17 10C14 4 6 7 7 12H10L5 18 0 12Z',
 gear:'M10 2H14L15 5 18 4 20 6 19 9 22 10V14L19 15 20 18 18 20 15 19 14 22H10L9 19 6 20 4 18 5 15 2 14V10L5 9 4 6 6 4 9 5ZM8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12'
};
const pictures={
 map:'<path fill="#85ec9b" d="M2 5L9 2 15 5 22 2V19L15 22 9 19 2 22Z"/><path fill="#5ad7ed" d="M9 2L15 5V22L9 19Z"/><path d="M4 14Q11 6 18 11" fill="none" stroke-dasharray="2 2"/>',
 bag:'<path fill="none" d="M9 6V4Q9 1 12 1Q15 1 15 4V6"/><rect fill="#ed7050" x="3" y="5" width="18" height="17" rx="5"/><rect fill="#ffb73e" x="6" y="13" width="12" height="7" rx="2"/><path d="M4 10H20M12 9V12"/>',
 heart:'<path fill="#ff4761" d="M12 22Q-3 12 2 6Q7 0 12 7Q17 0 22 6Q27 12 12 22Z"/><path d="M5 9Q5 7 7 7" stroke="white" fill="none"/>',
 bell:'<circle fill="#ffa12f" cx="12" cy="19" r="3"/><path fill="#ffce27" d="M2 18Q5 16 5 12Q5 6 10 5C9 0 15 0 14 5Q19 6 19 12Q19 16 22 18Q12 21 2 18Z"/><path stroke="#ffffcb" fill="none" d="M8 12Q8 9 10 9"/>',
 drop:'<ellipse fill="#ffb10c" cy="12" cx="12" rx="9" ry="11"/><ellipse fill="#ffda27" stroke="#fff783" cy="11" cx="12" rx="6" ry="8"/><path stroke="#fff" d="M9 10L10 8"/>'
};
const icon=(k,dim=false)=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="#39233b" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" opacity="'+(dim?.29:1)+'">'+(pictures[k]||'<path fill-rule="evenodd" d="'+shapes[k]+'"/>')+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const button=(act,title,cls='',disabled=false)=>'<button data-do="'+act+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+title+'</button>';
const row=(...args)=>'<div class="row">'+args.join('')+'</div>';
const watch=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')+'.'+Math.floor(n*10%10);
const slot='bramblehop-save-v1';
let memoryOnly=false;
try{
 const data=JSON.parse(localStorage.getItem(slot));
 if(data){
  Object.assign(saveData,data);
  if(data.session?.level&&unlocked(data.session.level.id))run=data.session;
 }
}catch{memoryOnly=true}
function persist(){
 saveData.session=run&&!run.won?run:null;
 try{localStorage.setItem(slot,JSON.stringify(saveData))}catch{memoryOnly=true}
}
let selected=saveData.focus,mapIndex=island(selected),audioContext;
function audioOn(){
 if(saveData.quiet)return;
 try{
  audioContext??=new AudioContext();
  if(audioContext.state==='suspended')audioContext.resume()
 }catch{}
}
function cue(start,end,duration=.1,shape='sine'){
 const a=audioContext;if(!a||saveData.quiet)return;
 const o=a.createOscillator(),v=a.createGain(),t=a.currentTime;
 o.type=shape;o.frequency.value=start;o.frequency.exponentialRampToValueAtTime(end,t+duration);
 v.gain.setValueAtTime(.065,t);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(v);v.connect(a.destination);o.start();o.stop(t+duration)
}
const sounds={jump:[320,800,.22,'triangle'],drop:[1010,1430,.1],bell:[1450,2120,.47],key:[890,1780,.4],bounce:[190,690,.27,'triangle'],spin:[710,100,.21,'triangle'],hurt:[250,58,.3,'sawtooth'],win:[460,1750,.75,'triangle'],flag:[670,1040,.39],pop:[450,90,.15],crack:[180,50,.1,'square'],crate:[400,1200,.28],slam:[110,45,.38,'triangle']};
let hintTime=0,lastStats='',lastBoss='';
function hint(message,seconds=2){
 $('hint').textContent=message;$('hint').hidden=!message;hintTime=seconds
}
const powers={spark:'Spark · Spin to shoot',shield:'Shield · Blocks a hit',feather:'Feather · Jump twice',drop:'+5 honey',heart:'Heart crate'};
emit=(what,o)=>{
 if(sounds[what])cue(...sounds[what]);
 if(o&&!saveData.reduced){
  const n=what==='drop'?3:what==='pop'?14:8;
  for(let i=0;i<n;i++)particles.push({x:o.x+(o.w||0)/2,y:o.y-9,v:(Math.random()-.5)*207,vy:-Math.random()*230,life:.24+.3*Math.random(),color:i%2?'#fffbd0':'#ffda16'})
 }
 if(what==='respawn'){snapCam();hint(run.checkpoint===75?'Try again!':'Back at the flag',1)}
 if(what==='flag'){hint('Checkpoint · Hearts refilled');persist()}
 if(what==='crate')hint(powers[o.what]);
 if(what==='key')hint('Key found! Look up for the purple door.',3);
 if(what==='bell')hint(run.bells.length+' / 3 bells',1.2);
 if(what==='warn'&&!run.guard.turn)hint('Stomp the crown or spin when it rests!',3);
 if(what==='slam'&&run.guard.hp)hint('Spin now!',.75);
 if(what==='pop'&&o===run.guard)hint('The bell is open! Run right.');
 if(what==='win'){persist();victory()}
};
function hud(){
 const r=run;
 const code=[r.hp,r.drops,r.key,r.power,r.bells.join(),r.level.id,hearts()].join('/');
 if(code!==lastStats){
  lastStats=code;
  const icons=(n,k,p)=>Array.from({length:n},(_,i)=>icon(k,!p(i))).join('');
  $('stats').innerHTML='<span>'+icons(hearts(),'heart',i=>r.hp>i)+'</span><span>'+icons(3,'bell',i=>r.bells.includes(i)||saveData.stars[r.level.id]?.includes(i))+'</span><span>'+icon('drop')+r.drops+'</span>'+(r.key?' KEY':'')
 }
 $('spin').classList.toggle('cool',r.cool>0);
 const b=r.guard;
 const msg=b&&!b.dead?atlas[r.level.zone][1]+'  '+('♥'.repeat(b.hp)):'';
 if(lastBoss!==msg){lastBoss=msg;$('boss').hidden=!msg;$('boss').textContent=msg}
}
function wallet(){
 $('totals').innerHTML='<span>'+icon('drop')+saveData.bank+'</span><span>'+icon('bell')+starCount()+'/108</span>';
 $('play').innerHTML=icon('right')+(run||Object.keys(saveData.clears).length?'Continue':'Play')
}
function show(next){
 clearInputs();modal.close();mode=next;particles=[];hint('');
 if(run?.won)run=null;
 $('home').hidden=mode!=='home';$('islands').hidden=mode!=='map';
 $('bar').hidden=mode==='play';$('game').hidden=mode!=='play';$('back').hidden=mode!=='map';
 if(mode==='play'){hud();snapCam();budget=0}
 else{
  wallet();
  if(mode==='map'){
   selected=saveData.focus;mapIndex=island(selected);course()
  }
 }
 resize();persist()
}
function start(id,reset=false){
 if(!unlocked(id))return;
 if(!reset&&run&&!run.won&&id!==run.level.id){
  panel('Switch courses?',"<p>Starting a different course replaces your current checkpoint. You keep all your honey. Finish the course to bank its bells.</p>"+button('start-'+id,'Start '+label(id),'gold')+button('close','Stay here'));return
 }
 const resume=!reset&&run&&!run.won&&id===run.level.id;
 if(!resume)enter(id);
 show('play');
 if(resume)hint('Welcome back!');else if(id===0&&!saveData.clears[0])hint('Tap to hop · Hold to jump higher',4);
 else hint(label(id)+'  '+stageName(id)+(id%6===1?' · Find the hidden key':''),2.5)
}
function course(){
 const id=selected,open=unlocked(id),s=saveData,bells=s.stars[id]?.length||0;
 const locked=id%6===5?'Find the hidden door in '+label(id-4):'Clear '+label(id%6?id-1:id-2)+' to open';
 const detail=open?bells+'/3 bells'+(s.times[id]?' · '+watch(s.times[id]):'')+(id%6===1?(s.keys[id]?' · Door found':' · Hidden door'):''):locked;
 $('islandName').innerHTML='<small>ISLAND '+(mapIndex+1)+' / 6</small>'+atlas[mapIndex][0];
 $('course').innerHTML='<div>'+label(id)+'  '+stageName(id)+'<small>'+detail+'</small></div>'+button('go',open?(run?.level.id===id?'Resume':'Play'):'Locked','gold',!open);
 render(0)
}
screenCanvas.onpointerup=e=>{
 if(mode!=='map'||modal.open)return;
 const a=screenCanvas.getBoundingClientRect();
 const i=mapGeom.findIndex(([x,y])=>Math.hypot(x+a.x-e.clientX,y+a.y-e.clientY)<33);
 if(i<0)return;
 audioOn();cue(380,670);
 const id=i+mapIndex*6;
 if(id===selected&&unlocked(id))start(id);else{selected=id;course()}
};
function panel(title,html,close='close',scroll=0){
 clearInputs();
 modal.innerHTML='<header>'+title+'<button aria-label="Close" class="circle" data-do="'+close+'">'+icon('close')+'</button></header><article><div class="stack">'+html+'</div></article>';
 modal.dataset.close=close;
 if(!modal.open)modal.showModal();
 modal.querySelector('article').scrollTop=scroll;
}
function gear(tab='shop',scroll=0){
 const skin=tab==='shop',idx=skin?saveData.skin:saveData.charm;
 const count=skin?saveData.bank:starCount();
 const list=(skin?costumes:charms).map(([name,cost,desc],i)=>{
  const have=skin?saveData.owned.includes(i):count>=cost;
  return '<div class="option">'+(skin?'<canvas width="120" height="108"></canvas>':'')+'<div>'+name+(skin?'':'<small>'+desc+'</small>')+'</div>'+
   button((skin?'skin-':'charm-')+i,idx===i?'On':have?'Equip':icon(skin?'drop':'bell')+cost,idx===i?'gold':'',idx===i||!have&&count<cost)+'</div>'
 }).join('');
 panel('Gear',row(button('shop','Outfits',skin?'gold':''),button('charms','Charms',skin?'':'gold'))+row(icon(skin?'drop':'bell'),count+(skin?' honey':' bells'))+'<small>'+(skin?'Buy once, wear anytime.':'Equip one charm. You keep your bells.')+'</small><div>'+list+'</div>','close',scroll);
 modal.querySelectorAll('canvas').forEach((c,i)=>{g=c.getContext('2d');fox(75,99,1.95,1,0,i);g=ctx})
}
function settings(scroll=0){
 const active=mode==='play';
 panel('How to play',
 row(button('sound',saveData.quiet?'Sound off':'Sound on'),button('motion',saveData.reduced?'Motion low':'Motion full'))+
 '<p><b>Move</b> with the arrows or A / D. Slide across the arrow pad to turn. Lift to brake. Tap Jump or the right side of the scene for a hop, or hold for height (Space, ↑ or Z). The shadow shows your landing spot.</p><p><b>Spin</b> with X or Shift to attack or deflect fire. Hold to repeat. Slide from Jump onto Spin to attack in midair. Stomp enemies for a bounce. Press Esc to pause.</p>'+
 '<p><b>Hit crates from below.</b> A feather gives a second jump, a spark makes your spin shoot fire and a shield blocks one hit. Pink pads launch you automatically.</p>'+
 '<p><b>Ring the big bell</b> to finish. Flags heal and save your position. On boss courses, stomp the crown or spin when the boss rests.</p>'+
 '<p><b>Explore.</b> Each second course hides a key and a high purple door. Take that exit to reach a shortcut course. Finish either way to save your three little bells. Spend honey on outfits and equip charms in Gear. Bring all 108 bells home to earn a crown.</p>'+
 '<small>'+(memoryOnly?'Storage unavailable. Progress lasts this visit only.':'Progress saves automatically on this device.')+'</small>'+
 button(active?'pause':'close',active?'Back':'Got it','gold'),active?'pause':'close',scroll)
}
function pause(){
 if(!run||run.won||mode!=='play')return;
 persist();
 panel('Paused','<div>'+label(run.level.id)+'  '+stageName(run.level.id)+'</div><small>'+watch(run.time)+' · '+run.bells.length+'/3 bells · '+run.falls+' retries</small>'+
 button('close','Resume','big gold')+row(button('map','Map'),button('home','Home'))+row(button('reset','Restart'),button('settings','Help & sound')))
}
function victory(){
 const r=run,w=r.won,id=r.level.id,end=id===34;
 const title=w.secret?'Hidden trail!':end?'Sky restored!':'Course clear!';
 const next=w.target;
 panel(title,'<div class="result">'+stageName(id)+'</div><div class="result">'+[0,1,2].map(n=>icon('bell',!saveData.stars[id].includes(n))).join(' ')+'</div>'+
 row('<span>'+icon('drop')+' +'+(r.drops+w.bonus)+' honey</span>','<span>'+watch(r.time)+(w.record?' · Best!':'')+'</span>')+
 (starCount()===108&&w.newBells?'<div>All 108 bells! You earned the sky crown.</div>':'')+'<small>'+w.newBells+' new bells · '+r.falls+' retries · '+starCount()+'/108 total</small>'+
 (end?'<p>You toppled the Tempest King! '+(starCount()===108?'Every bell is home.':'Explore the islands to bring every bell home.')+'</p>':button('advance',(w.secret?'Secret trail':'Next')+' · '+stageName(next),'gold big'))+
 row(button('map','Map',end?'gold':''),button('restart','Replay'),button('home','Home')),'map')
}
const actions={
 play:()=>start(saveData.focus),go:()=>start(selected),home:()=>show('home'),map:()=>show('map'),
 next:()=>browse(1),prev:()=>browse(-1),shop:()=>gear(),charms:()=>gear('charms'),
 close:()=>{modal.close();clearInputs()},pause,settings:()=>settings(),
 reset:()=>panel('Restart course?', '<p>You keep the honey, but lose this checkpoint and any unbanked bells.</p>'+row(button('pause','Cancel'),button('restart','Restart','gold')),'pause'),
 restart:()=>start(run.level.id,true),advance:()=>start(run.won.target,true),
 sound:()=>{saveData.quiet=!saveData.quiet;audioOn();persist();settings(modal.querySelector('article').scrollTop)},
 motion:()=>{saveData.reduced=!saveData.reduced;persist();settings(modal.querySelector('article').scrollTop)}
};
function browse(dir){
 mapIndex=modulo(mapIndex+dir,6);selected=mapIndex*6;course()
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-do]')?.dataset.do;if(!action)return;
 audioOn();cue(430,730);
 const [key,num]=action.split('-');
 if(key==='start')start(+num,true);
 else if(key==='skin'||key==='charm'){
  const skin=key==='skin';
  if(skin?dress(+num):equip(+num)){
   if(run)run.hp=Math.min(run.hp,hearts());
   persist();wallet();gear(skin?'shop':'charms',modal.querySelector('article').scrollTop)
  }
 }else actions[key]?.()
});
modal.oncancel=e=>{e.preventDefault();actions[modal.dataset.close]()};

const held=new Map(),keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyZ:'jump',ShiftLeft:'spin',ShiftRight:'spin',KeyX:'spin'};
const pads=[...document.querySelectorAll('[data-input]')];
const active=()=>mode==='play'&&!modal.open&&!run.won&&!document.hidden;
let direction=0,high=false,spinning=false,nudge=0,nudgeTicks=0;
function inputs(){
 direction=0;high=spinning=false;
 // Last direction wins when switching thumbs or overlapping key presses.
 for(const {key,jumping} of held.values()){
  if(key==='left'||key==='right')direction=key==='left'?-1:1;
  if(key==='jump'||jumping)high=true;
  if(key==='spin')spinning=true
 }
 const on={left:direction<0,right:direction>0,jump:high,spin:spinning};
 for(const b of pads)b.classList.toggle('down',on[b.dataset.input])
}
function clearInputs(){
 held.clear();nudgeTicks=0;inputs();
 if(run){run.buffer=run.spinQueue=0}
}
function press(id,key,area){
 if(!active()||held.has(id))return;
 held.set(id,{key,area});inputs();
 if(key==='left'||key==='right'){
  // A tap that lands entirely between frames still moves a few pixels from rest.
  nudge=direction;nudgeTicks=run.floor>=0&&Math.abs(run.v)<20?5:0
 }
 if(key==='jump')run.buffer=.15;
 if(key==='spin'){run.spinQueue=.13;spin()}
 audioOn()
}
function release(id){if(held.delete(id))inputs()}
const playfield=document.querySelector('main');
function padBounds(){
 const [left,right,spin,jump]=pads.map(b=>b.getBoundingClientRect());
 const bounds=playfield.getBoundingClientRect();
 return {
  axis:(left.right+right.left)/2,edge:(spin.right+jump.left)/2,
  top:Math.min(left.top,spin.top,jump.top)-Math.min(36,left.height*.38),
  end:Math.min(right.right+30,(right.right+spin.left)/2),
  start:Math.max(spin.left-27,(right.right+spin.left)/2),
  mid:bounds.left+bounds.width/2
 }
}
playfield.addEventListener('pointerdown',e=>{
 if(!active()||e.button!==0||e.target.closest('[data-do]'))return;
 const a=padBounds(),x=e.clientX,y=e.clientY;
 let key=e.target.closest('[data-input]')?.dataset.input;
 if(!key){
  if(x<=a.end&&y>=a.top)key=x<a.axis?'left':'right';
  else if(x>=a.mid)key=x>=a.start&&x<a.edge&&y>=a.top?'spin':'jump';
  else return
 }
 e.preventDefault();playfield.setPointerCapture(e.pointerId);
 a.move=key==='left'||key==='right';
 press(e.pointerId,key,a)
});
playfield.addEventListener('pointermove',e=>{
 const state=held.get(e.pointerId);if(!state||!active())return;
 const a=state.area,x=e.clientX,y=e.clientY;
 if(a.move){
  // The middle of the rocker brakes. Sliding off it never switches to an attack.
  const key=y<a.top-18||x>a.end+8||Math.abs(x-a.axis)<6?'':x<a.axis?'left':'right';
  if(key!==state.key){nudgeTicks=0;state.key=key;inputs()}
 }else if(y>=a.top&&x>=a.start&&state.key==='jump'&&x<a.edge-8){
  // Roll the same thumb onto Spin without cutting the current jump short.
  state.key='spin';state.jumping=true;run.spinQueue=.13;spin();inputs()
 }else if(y>=a.top&&state.key==='spin'&&x>a.edge+8){
  state.key='jump';if(!state.jumping)run.buffer=.15;inputs()
 }
});
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 playfield.addEventListener(name,e=>{
  if(name!=='pointerup'&&held.get(e.pointerId)?.area.move)nudgeTicks=0;
  release(e.pointerId)
 })
}
playfield.addEventListener('contextmenu',e=>{if(active())e.preventDefault()});
window.addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
 if(mode==='map'&&e.code==='Enter'&&!e.repeat){e.preventDefault();start(selected);return}
 if(mode==='map'&&['ArrowLeft','ArrowRight'].includes(e.code)){
  selected=mapIndex*6+modulo(selected+(e.code==='ArrowRight'?1:-1),6);course();return
 }
 if(!active())return;
 const k=keys[e.code];
 if(k){e.preventDefault();if(!e.repeat)press(e.code,k)}
});
window.addEventListener('keyup',e=>release(e.code));
function suspend(){
 clearInputs();
 if(mode==='play'&&!modal.open)pause();
 persist()
}
window.addEventListener('blur',suspend);
window.addEventListener('pagehide',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
let last=0,budget=0,saveTime=0;
function frame(now){
 requestAnimationFrame(frame);
 if(modal.open||document.hidden){last=now;return}
 if(mode!=='play'&&now-last<32)return;
 const dt=clamp((now-last)/1000,0,.075);last=now;time+=dt;
 if(active()){
  budget+=dt;
  while(budget>=1/120&&!run.won){
   step(1/120,direction||(nudgeTicks?nudge:0),high,spinning);
   if(nudgeTicks)nudgeTicks--;
   budget-=1/120
  }
  hud();saveTime+=dt;
  if(saveTime>=1){persist();saveTime=0}
  hintTime-=dt;if(hintTime<=0)$('hint').hidden=true
 }else budget=0;
 render(dt)
}
new ResizeObserver(()=>{clearInputs();resize()}).observe(screenCanvas);
show('home');requestAnimationFrame(frame);
