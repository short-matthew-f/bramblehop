function bubble(x,y,k,c,t){
 at(x,y,k);g.scale(.8+.17*Math.sin(t*9),1);oval(-4,-4,4,6,c,ink,.9,-.5);oval(4,-4,4,6,c,ink,.9,.5);
 oval(-3,1,3,3,c,ink,.8);oval(3,1,3,3,c,ink,.8);oval(0,-1,1,4,ink);back()
}
function home(t){
 const y=Math.round(H*.665),k=Math.min(W/405,H/475),big=Math.min(W/405,H/626,1.55);
 backdrop(0,t,0,y);
 mill(W*.825,y-30*k,.88*k,t);
 for(let i=0;i<6;i++)bush(i%2?W-i*16*k:i*18*k,y,(1+i*.13)*k);
 zoom=1;cy=0;earth(-12,y,W+24,H-y+25,3);
 for(let j=0;j<9;j++)flower(j%2?W-j*12*k:j*14*k,y,k*(.7+j*.083),j%3?'#fffedb':'#ff9ac5');
 const a=Math.sin(t*2.6);
 oval(W/2,y+2,58*big,9*big,'#13603555');
 fox(W/2,y-5*big,3.55*big,1,t,saveData.skin);
 bubble(W/2-108*big+12*Math.cos(t),y-100*big+10*a,1.4*big,'#ffd23b',t);
 bubble(W/2+79*big+11*a,y-138*big+7*Math.sin(t*3),1.05*big,'#f880b8',t+.6);
 for(let j=0;j<7;j++)shine(W/2+Math.cos(j*3.9)*118*big,y-(62+Math.sin(j*3.9)*66)*big,(4+Math.sin(j+t*3)*2)*big);
 const fade=g.createLinearGradient(0,y,0,H);fade.addColorStop(0,'#53202c00');fade.addColorStop(1,'#642b30aa');rect(0,y,W,H-y,fade);
}
function plaque(x,y,label,k=1){
 at(x,y,k);box(-3,-24,6,24,2,'#9c5536',ink,1.5);box(-18,-36,36,25,5,'#ed9c48','#69322b',2);line(-14,-32,12,-32,'#ffd58a',2);
 const up=label==='↑';
 at(0,-23,1,up?-Math.PI/2:0);
 path('M-10 -2 H2 V-7 L11 0 L2 7 V2 H-10Z',cream,'#98552c',1.2);back();back()
}
function platform(b){
 const {x,y,w,type}=b;
 if(b.gone){box(x,y,w,4,2,'#fff7b55c');return}
 if(['ice','land','belt'].includes(type)){
  if(w>83){
   const u=x+w*.72;
   if(b.index%4===1)bush(u,y,.6);
   for(let i=0;i<4;i++)flower(x+12+((b.index*173+i*51)%(w-20)),y,.46+i*.13,i%2?'#fffed6':'#ff8b98')
  }
  earth(x,y,w,b.h,b.index);
  if(type==='belt')for(let j=15;j<w;j+=30)text('‹',x+j,y+9,22,cream,ink,2);
  if(type==='ice')for(let j=12;j<w;j+=32)shine(x+j,y+6,6);
 }else if(type==='crate'){
  at(x+w/2,y+17-Math.sin((b.bump||0)*Math.PI/.23)*7);
  box(-17,-17,34,34,6,b.spent?'#b2856d':'#f98115','#76392d',2.7);
  box(-15,-15,30,24,5,b.spent?'#ab826d':'#ffcb34');
  if(!b.spent)shine(0,-1,12);
  else line(-9,0,9,0,'#80513e',3);back()
 }else if(type==='spring'){
  for(let j=-1;j<2;j++)box(x+w/2-11,y+5+4*j,22,6,3,'#89edf8',ink,1.4);
  box(x,y,w,10,5,'#f75177',ink,2);text('▲',x+w/2,y+2,15,cream,ink,2)
 }else{
  const c=type==='crumble'?(b.timer?'#ff6441':'#fcc752'):type==='ferry'?'#8c69f4':theme[6];
  box(x,y,w,17,8,c,ink,1.8);box(x+2,y+1,w-4,7,4,type==='leaf'?theme[5]:'#ffede3ad');
  if(type==='ferry'){for(let j of [x,x+w])oval(j,y+8,10,4,cream,ink,1.5,Math.sin(time*16)*.5)}
  if(type==='crumble')for(let j=11;j<w;j+=20){line(x+j,y+1,x+j-3,y+9,'#a65343',2);line(x+j-3,y+9,x+j+4,y+16,'#a65343',2)}
 }
}
function loot(o,t){
 const {x,y,kind}=o,dy=y+Math.sin(t*4+x)*3;
 if(kind==='flag'){
  line(x,y,x,y-70,ink,5);oval(x,y-70,6,6,'#ffe251',ink,2);
  at(x,y-63);path('M0 0 Q18 4 32 0 L24 10 L32 22 Q10 30 0 23Z',o.got?'#27e6ad':'#ef4773',ink,2);shine(12,12,7);back()
 }else if(o.got)return;
 else if(kind==='gate'){
  box(x-28,y-72,56,72,[27,27,2,2],'#6345ac','#3f2461',3);
  box(x-20,y-63,40,63,[20,20,1,1],run.key?'#91faff':'#39305d','#ffde92',2);
  if(!run.key){oval(x,y-35,6,6,goldColor);rect(x-3,y-36,6,14,goldColor)}
  else for(let j=0;j<4;j++)shine(x+Math.sin(j*2+t)*13,y-13-10*j,5);
 }else if(kind==='key'){
  oval(x-8,dy,8,8,'#ffca26','#8b4328',2);oval(x-8,dy,3,3,'#854c2b');line(x,dy,x+14,dy,'#ffad0b',6);line(x+12,dy,x+12,dy+6,'#ffad0b',5);shine(x-13,dy-4,5)
 }else if(kind==='bell'){
  oval(x,dy,21,21,'#ffdc4d42',cream,1.5);bell(x,dy,1.25,t,saveData.stars[run.level.id]?.includes(o.key));shine(x+13,dy-10,6)
 }else drop(x,y,t)
}
const goldColor='#ffc936';
function finishArch(x,t,locked){
 at(x,0,1);for(const dx of [-38,38]){
  box(dx-5,-102,10,102,4,'#d57237','#703049',3);
  box(dx-9,-18,18,18,3,'#a8553b',ink,2)
 }
 box(-51,-108,102,16,5,'#ed5050',ink,3);box(-48,-105,96,4,2,'#ffac70');
 path('M-50 -108 Q0 -141 50 -108Z','#56b649',ink,2);
 bell(0,-57,2.5,t,locked);if(!locked)shine(20,-68,10);back()
}
// Scroll only for distance actually travelled into either outer band.
// A turn, a stop or a jump in place cannot move the horizontal camera.
function followX(left,track,x,width,end){
 const fraction=(x-left)/width;
 const side=fraction>.5?1:-1;
 const beyond=((side>0?fraction:1-fraction)-.6)*width;
 // Remember the furthest point in the scrolling band. Retracing the
 // same ground must not ratchet the scenery forward on each turn.
 const travel=Math.min(beyond,side*(x-track.edge));
 if(travel<=0)return left;
 track.edge=x;
 const ease=Math.min(1,beyond/(width*.05));
 // Recover extra space gradually when walking out of a boss arena.
 const catchUp=clamp((beyond/width-.05)*4,0,.72);
 return clamp(left+side*travel*(ease+catchUp),-30,end-width+25)
}
const track={edge:0};
function snapCam(restore=false){
 if(!run||mode!=='play')return;
 const width=W/zoom,height=H/zoom;
 const anchor=restore&&Number.isFinite(run.framing)?run.framing:.5;
 track.edge=run.x;
 cam=clamp(run.x-width*anchor,-30,run.level.end-width+25);
 cy=-height*.64+clamp(run.y+Math.max(100,height*.3),-225,0)
}
function play(t,dt){
 const r=run,L=r.level,width=W/zoom,height=H/zoom;
 const stop=r.guard&&!r.guard.dead;
 if(stop){
  const arena=L.arena+154-width*.5;
  cam+=clamp(arena-cam,-320*dt,320*dt)
  track.edge=r.x
 }else cam=followX(cam,track,r.x,width,L.end);
 r.framing=(r.x-cam)/width;
 const dy=clamp(r.y+Math.max(100,height*.3),-225,0);
 cy+=(-height*.64+dy-cy)*Math.min(1,dt*10);
 backdrop(L.zone,t,saveData.reduced?0:cam*zoom,H*.7);
 g.save();g.scale(zoom,zoom);g.translate(-cam,-cy);
 const near=(x,w=40)=>x+w>cam-90&&x<cam+width+90;
 for(const o of L.props)if(near(o.x))plaque(o.x,o.y,o.text);
 if(near(L.goal,55))finishArch(L.goal,t,L.boss&&!r.guard?.dead);
 for(const b of L.platforms)if(near(b.x,b.w))platform(b);
 for(const o of L.items)if(near(o.x))loot(o,t);
 for(const trap of L.traps)if(near(trap.x,trap.w)){
  const count=Math.round(trap.w/15);for(let j=0;j<count;j++){
   at(trap.x+j*trap.w/count,trap.y);path('M0 0 L7 -20 L15 0Z','#ff5c65','#713549',2);path('M2 -2 L7 -18 L7 -2Z','#fff0bb');back()
  }
 }
 for(const o of L.foes)if(!o.dead&&near(o.x))bug(o,t);
 if(stop)bug(r.guard,t,true);
 for(const o of [...r.shots,...r.bullets]){
  if(o.fall&&o.age<0){
   oval(o.x,-3,17,4,'#ff433e99');text('!',o.x,-38,25,'#ffdb39');continue
  }
  oval(o.x,o.y,10,10,'#ff6724','#84224d',2);shine(o.x,o.y,8)
 }
 // Track the surface directly below, including moving and one-way platforms.
 let landing=Infinity;
 for(const b of L.platforms)if(!b.gone&&b.x<r.x+9&&b.x+b.w>r.x-9&&b.y>=r.y-.1)landing=Math.min(landing,b.y);
 if(landing<Infinity){
  const air=landing>r.y+5;
  oval(r.x,landing+2,air?11:15,3,air?'#30102689':'#30102645');
  if(air)line(r.x-6,landing,r.x+6,landing,'#fffeca',2)
 }
 fox(r.x,r.y,1,r.face,t,saveData.skin,r);
 for(const p of particles){
  p.x+=p.v*dt;p.y+=p.vy*dt;p.vy+=550*dt;p.life-=dt;
  if(p.life>0)shine(p.x,p.y,p.life*15,p.color)
 }
 particles=particles.filter(p=>p.life>0);
 back()
}
const stops=[[.13,.75],[.32,.51],[.5,.77],[.68,.59],[.86,.33],[.47,.21]];
let mapGeom;
function worldMap(t){
 const z=mapIndex,tw=Math.min(W-16,H*1.46,900),th=Math.min(Math.max(110,H-180),tw*1.42,640);
 const x=(W-tw)/2,y=(H-th)/2+(H>525?8:-10);
 const pt=i=>[x+tw*stops[i][0],y+th*stops[i][1]];
 mapGeom=stops.map((_,i)=>pt(i));
 theme=themes[z];rect(0,0,W,H,grad(0,H,'#159fdb','#4ddce0'));
 for(let i=0;i<60;i++){
  const dx=modulo(147*i+t*8,W),dy=modulo(i*79,H);
  box(dx,dy,17+i%18,3,2,'#dbffff4a')
 }
 const k=Math.min(tw/385,th/320,1.35);
 const land=[[.3,.57,.265,.255],[.68,.53,.255,.225],[.48,.25,.17,.146],[.16,.72,.14,.14],[.48,.715,.18,.16],[.81,.37,.15,.16]];
 // Draw the shoreline and cliffs as continuous layers around the overlapping hills.
 for(const [lift,edge,c] of [[13,12,'#66f8f2'],[11,7,'#366780'],[9,5,'#994a49'],[5,5,'#d57e46'],[0,5,'#ffe99e'],[-1,0,theme[6]],[-6,-3,theme[5]]]){
  for(const [a,b,rx,ry] of land)oval(x+tw*a,y+th*b+lift*k,tw*rx+edge*k,th*ry+edge*k,c)
 }
 for(let i=0;i<60;i++){
  const a=.09+modulo(i*177,83)/100,b=.13+modulo(53*i,74)/100;
  if(land.some(([u,v,rx,ry])=>Math.hypot((a-u)/rx,(b-v)/ry)<.81)){
   oval(x+tw*a,y+th*b,5*k,2*k,'#faffc17d')
  }
 }
 for(const [a,b] of [[.16,.57],[.22,.59],[.39,.7],[.53,.42],[.47,.45],[.78,.61],[.84,.58],[.67,.41],[.6,.73]]){
  at(x+tw*a,y+th*b,k);
  oval(0,0,13,5,'#31244238');box(-3,-16,6,15,1,'#a65138',ink,1.2);
  path('M-12 -10 L-7 -19 L-10 -19 L0 -38 L10 -19 L7 -19 L12 -10 Q0 -4 -12 -10',z===2?'#fa7855':z>3?'#9b74c5':'#249965','#28616a',1.8);
  path('M-8 -20 L0 -36 L8 -20 Q2 -16 -8 -20',z===3?'#fffad6':'#ffffff50');back()
 }
 mill(x+tw*.255,y+th*.42,.59*k,t);
 at(x+tw*.79,y+th*.33,k*.83);
 for(const [a,h] of [[-16,28],[15,28],[0,42]]){
  box(a-9,-h,18,h,2,'#fff2c6','#6d4058',2);
  at(a,-h);path('M-12 2 L0 -15 L12 2Z','#eb5660','#6d4058',2);box(-3,9,6,10,3,ink);back()
 }
 back()
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[1,5],[5,4]]){
  const [a,b]=pt(i),[c,d]=pt(j);
  const secret=i===5||j===5;
  g.setLineDash(secret?[4,10]:[7,6]);line(a,b,c,d,secret?'#864aad':'#aa5935',5*k);g.setLineDash([])
 }
 for(let j=0;j<6;j++){
  const [a,b]=pt(j),id=6*z+j,open=unlocked(id);
  const radius=clamp(22*k,16,31);
  oval(a,b+3,radius,radius,'#543340',ink,2);
  oval(a,b,radius,radius,open?(saveData.clears[id]?'#25966c':j===5?'#9659dc':'#fb7836'):'#65849a',cream,3);
  text(j===5?'S':j===4?'★':String(j+1),a,b+1,radius*1.14);
  const n=saveData.stars[id]?.length||0;
  if(n)for(let i=0;i<3;i++)bell(a+(i-1)*radius*.8,b+radius*1.32,radius/34,0,!saveData.stars[id].includes(i));
  if(id===selected)fox(a,b-radius+Math.sin(t*3)*3,radius/20,1,t,saveData.skin)
 }
}
function render(dt){
 const t=saveData.reduced?0:time;
 if(mode==='home')home(t);else if(mode==='map')worldMap(t);else if(run)play(t,dt)
}
function resize(){
 W=screenCanvas.clientWidth;H=screenCanvas.clientHeight;dpi=Math.min(2,devicePixelRatio);
 screenCanvas.width=Math.round(W*dpi);screenCanvas.height=Math.round(H*dpi);ctx.setTransform(dpi,0,0,dpi,0,0);
 zoom=Math.min(W/392,H/338,Math.max(W/860,H/650),1.88);
 snapCam(true);render(0)
}
