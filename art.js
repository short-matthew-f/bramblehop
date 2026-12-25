const screenCanvas=document.getElementById('world'),ctx=screenCanvas.getContext('2d',{alpha:false});
let g=ctx,W,H,dpi,cam=0,cy=0,zoom=1,time=0,particles=[],theme;
const themes=[
 // zenith, horizon, mountain, hills, close, turf, shadow, soil, stone
 ['#249bea','#c3f8ff','#90d8d5','#5ac9a5','#2a9783','#bbed41','#5db631','#cb7842','#874430'],
 ['#3188e8','#beffff','#76dfe7','#4fc2cf','#3389b6','#fced8d','#e39e47','#c47446','#815047'],
 ['#eb765f','#ffdf99','#fba874','#de7b55','#9c4e4c','#ffdc42','#e38228','#a9523c','#6e3736'],
 ['#6886e2','#e5faff','#a6dbf5','#74b5dd','#5077ba','#ffffff','#85e8fb','#689acc','#495198'],
 ['#512d79','#ffad72','#c46c91','#924f7f','#5d3864','#ffaf4d','#e14f39','#693b54','#3c233f'],
 ['#272870','#fc97c2','#9166bf','#644fba','#433c8d','#9efaec','#47bac9','#745097','#503776']
];
const ink='#402339',cream='#fff7cc';
function grad(y,h,a,b){const v=g.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v}
function fill(color,stroke,w=1){
 if(color){g.fillStyle=color;g.fill()}
 if(stroke){g.lineJoin='round';g.lineCap='round';g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function oval(x,y,w,h,c,s,d=1,a=0){
 g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);fill(c,s,d)
}
function box(x,y,w,h,r,c,s,d){
 g.beginPath();g.roundRect(x,y,w,h,r);fill(c,s,d)
}
const paths=new Map();
function path(data,c,s,d=1){
 if(!paths.has(data))paths.set(data,new Path2D(data));
 const p=paths.get(data);if(c){g.fillStyle=c;g.fill(p)}
 if(s){g.lineJoin='round';g.lineCap='round';g.strokeStyle=s;g.lineWidth=d;g.stroke(p)}
}
function line(x,y,a,b,s,d){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);fill(null,s,d)}
function at(x,y,k=1,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k)}
function back(){g.restore()}
function text(str,x,y,size,c='#fff',stroke=ink,width=3){
 g.font=size+'px Lilita,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.strokeText(str,x,y)}
 g.fillStyle=c;g.fillText(str,x,y)
}
function shine(x,y,r,c='#fffeda'){
 at(x,y,r);path('M0 -1 Q.12 -.15 .8 0 Q.12 .15 0 1 Q-.12 .15 -.8 0 Q-.12 -.15 0 -1',c);back()
}
function bell(x,y,k,t,dim=false){
 at(x,y,k,Math.sin(t*3)*.16);
 const edge=dim?'#496681':'#a9480b';
 oval(0,-9,4,5,'#ffca35',edge,2);oval(0,9,4,4,'#fa7530',edge,2);
 path('M-11 8 Q-7 5 -7 -1 Q-7 -9 0 -9 Q7 -9 7 -1 Q7 5 11 8 Q0 11 -11 8',dim?'#99d2e0':grad(-10,20,'#fff68e','#ff9d12'),edge,2);
 line(-8,5,8,5,dim?'#70aabe':'#eb6813',2);oval(-3,-3,1.5,3,'#fffce2',null,1,.4);
 back()
}
function drop(x,y,t,k=1){
 at(x,y,k);g.scale(.75+.25*Math.sin(t*5+x*.012),1);
 oval(0,0,8,10,'#ff9b13','#b9560d',1.7);
 oval(0,-1,6.5,8,'#ffdb25','#fff493',1.4);oval(0,-1,3.4,5,'#ffaa00');
 oval(-2.6,-4,1.2,2.5,'#fff',null,1,.45);back()
}
function flower(x,y,k,c='#fff9df'){
 at(x,y,k);line(0,0,0,-10,'#3d8131',2);oval(3,-4,4,2,'#78bd20',null,1,-.4);
 for(let i=0;i<6;i++)oval(Math.sin(i*Math.PI/3)*4,Math.cos(i*Math.PI/3)*4-12,3.1,3.2,c);
 oval(0,-12,3.5,3.5,'#ffac0e');back()
}
function fox(x,y,k,dir,t,skin,state={}){
 const [,,orange,red,blue,white]=costumes[skin];
 const walking=Math.abs(state.v||0)>18&&state.floor>=0,air=state.floor===-1;
 const stride=walking?Math.sin(t*19):0,bob=walking?Math.abs(stride)*2:Math.sin(t*3)*.7;
 at(x,y-19*k,k);g.scale(dir,1);
 if(state.spin>0){
  g.rotate((1-state.spin/.26)*Math.PI*2);
  oval(0,0,34,26,'#fffabd44','#fff7a0',2);
  path('M-31 0 Q-4 -37 33 0 Q-1 -25 -31 0','#ffffe9')
 }
 if(state.immune>0&&Math.floor(t*14)%2===0)g.globalAlpha=.54;
 if(state.power==='shield')oval(0,0,25,27,'#b7fcff4d','#efffff',2);
 // Tail with a white brush, blue neckerchief and articulated paws.
 at(-6,11,1,Math.sin(t*5)*.135+(air?.55:0));
 path('M3 0 Q-21 13 -25 -9 L-27 -19 Q-21 -13 -15 -15 Q-9 -16 -3 -8 Z',orange,ink,2);
 path('M-24 -9 L-25 -16 Q-21 -12 -15 -14 L-11 -10 L-16 -9 L-12 -5 L-18 -5 L-18 1 Q-23 -2 -24 -9',white);
 path('M-17 3 Q-9 7 -4 0 L-5 -7 L2 0 Q-6 8 -17 3',red);back();
 for(const i of [-1,1]){
  at(i*4,11,1,air?i*-.88:stride*i*1.05);
  box(-3,0,6,8,3,red,ink,1.7);box(-3,4,8,4,2,ink);back()
 }
 g.translate(0,-bob);
 oval(0,7,8.2,8.9,orange,ink,2);oval(2,8,4.8,6,white);
 at(-4,2,1,.2+Math.sin(t*6)*.1);
 path('M0 0 Q-7 -7 -19 -3 L-15 0 L-18 4 Q-11 0 -1 5',blue,ink,1.6);back();
 for(const i of [-1,1]){
  at(i*6,5,1,i*(air?-1.4:stride*.9-.3));
  box(-2.5,-1,5.4,9,2.8,orange,ink,1.6);oval(.1,6,3,2.7,ink);back()
 }
 box(-9,0,19,6,3,blue,ink,1.6);line(-7,2,3,2,'#ffffff7d',1);
 at(0,-7,1,air?-.07:0);
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  path('M4 -8 Q10 -17 14 -16 Q16 -8 12 1',orange,ink,2.3);
  path('M7 -7 L13 -13 L12 -5',ink);back()
 }
 path('M-14 -1 Q-14 -12 -2 -12 L-3 -15 Q3 -14 4 -11 Q13 -10 14 -1 L17 1 Q13 12 0 11 Q-11 11 -16 4 L-13 3 L-17 -1Z',orange,ink,2.2);
 path('M-13 4 Q-9 -1 0 4 Q3 -1 7 3 Q10 0 15 2 Q10 10 1 10 Q-8 10 -13 4',white);
 for(const d of [-4,9]){
  if(t%4.7>4.57)line(d-1.8,0,d+2,0,ink,1.8);
  else{oval(d,-1,2,3.3,ink);oval(d+.6,-2.3,.75,1,'#fff')}
 }
 oval(-8,3,2.3,1.1,'#ff9673');oval(5,3,2.1,1.5,ink);
 path('M1 5 Q3 8 6 5',null,ink,1.1);
 if(starCount()===108)path('M-8 -16 L-10 -25 L-5 -21 L-2 -27 L2 -21 L7 -25 L5 -16Z','#ffdf32',ink,1.6);
 if(state.power==='feather')path('M-9 -11 Q-20 -13 -20 -22 Q-9 -20 -9 -11','#fffecc','#9066c1',1.5);
 if(state.power==='spark')shine(0,-10,4);
 back();back()
}
function bug(o,t,boss=false){
 at(o.x,o.y,boss?1.94:o.kind==='brute'?1.28:1);g.scale(o.dir||1,1);
 const bee=o.kind==='bee',hopper=o.kind==='hopper',big=o.kind==='brute',z=run.level.zone;
 const c=boss?['#ffb527','#fc6143','#c98057','#98a7ff','#fb4e4a','#ae73e0'][z]:bee?'#fec430':hopper?'#84d335':big?'#854998':'#d95586';
 if(o.stun&&Math.floor(t*14)%2)g.globalAlpha=.6;
 const f=Math.sin(t*12)*2;
 if(bee||boss&&(z===0||z===3)){
  oval(-13,-19,9,5,'#e2fffc',ink,1.5,.6+f*.2);oval(12,-19,9,5,'#e2fffc',ink,1.5,-.6-f*.2)
 }
 for(const d of [-1,1])oval(d*7,-3+d*f*.56,5,3,ink);
 oval(0,-13,14,11,c,ink,2);
 if(bee)box(-8,-22,4,18,2,ink);
 if(boss||big&&!o.cracked){
  for(const d of [-1,1]){g.save();g.scale(d,1);
   if(boss&&z===1)path('M9 -8 Q23 -5 22 -22 L18 -16 L14 -21 L13 -13',c,ink,1.6);
   else path('M6 -21 Q12 -21 14 -28 Q16 -16 9 -14',cream,ink,1.6);back()}
 }
 if(hopper){oval(-6,-23,3,8,c,ink,1.6,-.5);oval(3,-23,3,8,c,ink,1.6,.45)}
 oval(3,-11,9,7,'#fff2cf');
 for(const i of [-1,7]){
  oval(i,-12,1.75,2.7,ink);line(i-3,-17-(i<0?1:-1),i+2,-17+(i<0?1:-1),ink,1.6)
 }
 if(boss){path('M-6 -23 L-7 -30 L-2 -27 L1 -32 L4 -27 L8 -30 L7 -23Z','#ffdf32',ink,1.4);
  if(o.phase==='rest')text('Z',-9,-37,9,cream,ink,2);
  if(o.phase==='warn')text('!',0,-39,15,'#ffea49',ink,2);
 }
 back()
}
function cloud(x,y,k){
 at(x,y,k);
 const c='#fffef3';
 oval(0,5,55,10,'#def2fe');oval(-23,0,27,11,c);oval(-2,-9,25,23,c);oval(20,-4,20,14,c);oval(40,2,16,9,c);oval(0,3,44,10,c);
 back()
}
function mill(x,y,k,t){
 at(x,y,k);
 path('M-19 1 L-10 -55 L11 -54 L19 1','#fff3bb','#b87655',1.5);
 path('M-18 -45 L0 -67 L18 -45','#db5140','#a3533f',1.5);
 box(-5,-18,10,19,5,'#94574a');
 at(0,-44,1,t*.45);
 for(let j=0;j<4;j++){
  g.rotate(Math.PI/2);line(0,0,0,43,'#a86243',3);
  box(-1,12,9,33,2,'#fff9d6','#db9153',1.5);
  for(let m=0;m<3;m++)line(0,20+m*8,7,20+m*8,'#eba26e',1)
 }
 oval(0,0,5,5,'#ffd445','#a35236',2);back();back()
}
const modulo=(v,m)=>((v%m)+m)%m;
function backdrop(z,t,offset=0,base=H*.68){
 theme=themes[z];
 const [sky,low,hill,mid,near]=theme;
 rect(0,0,W,H,grad(0,base,sky,low));
 const u=Math.min(W/400,H/390,1.65);
 g.save();g.globalAlpha=.23;
 for(let i=0;i<24;i++){
  const a=i*2.4;
  at(W*.78,H*.235,1,a);
  polyRay(u);back()
 }
 g.restore();
 oval(W*.78,H*.235,36*u,36*u,z===5?'#fff8f2':'#ffef91');oval(W*.78,H*.235,30*u,30*u,cream);
 if(z>3)for(let i=0;i<32;i++)shine(modulo(i*73,W),modulo(i*37,H*.52),1.2+i%3);
 for(let j=0;j<9;j++){
  const x=modulo((j*.29-.12)*W-offset*.045+t*(j%3+1)*3,W+180*u)-90*u;
  g.globalAlpha=.89;cloud(x,base*(.26+(j*57%61)*.008),(.65+j%3*.36)*u)
 }
 g.globalAlpha=1;
 for(let n=0;n<3;n++){
  const width=(125-18*n)*u;const d=offset*[.09,.19,.35][n];
  for(let i=Math.floor(d/width)-2;i<Math.ceil((d+W)/width)+2;i++){
   const x=i*width-d,ht=(base*.52-30*n*u)*(.65+Math.sin(i*5+n*3)*.32),c=[hill,mid,near][n];
   const y=base-ht+15*n*u;
   box(x-width*.77,y,width*1.5,H+300,width*.73,grad(y,Math.max(10,ht+100),c,low));
   oval(x-width*.22,y+41*u,width*.06,18*u,'#ffffff30',null,1,.3);
   if(i%5===2&&n===1)mill(x,y+4,.65*u,t);
   if(i%4===1&&n===0&&z===3)oval(x,y+29*u,width*.59,31*u,'#effcff');
   if(i%4===1&&n===1){
    box(x-24*u,y+54*u,41*u,H,9*u,'#88e5f6');
    for(let j=0;j<8;j++)box(x+(-21+4.6*j)*u,y+60*u+modulo(57*j+t*85,187)*u,2*u,31*u,2,'#eaffff')
   }
  }
 }
 for(let j=0;j<28;j++){
  const x=modulo(j*94+t*9-offset*.56,W+22)-10,y=base*.24+modulo(j*73-t*14,base*.84);
  oval(x,y,3.5,1.6,z===2?'#ffdf60':'#fffff0aa',null,1,t+j)
 }
}
function polyRay(u){path('M0 0 L-16 -435 L21 -435Z','#fffbc270')}
function bush(x,y,k){
 at(x,y,k);
 for(let i=0;i<5;i++){
  const r=16+(i*13)%12;oval(i*17-34,-r*.4,r,r,theme[6],'#2a796c',2);
  oval(i*17-37,-r*.7,r*.76,r*.65,theme[5])
 }
 back()
}
function earth(x,y,w,h,id){
 const [,,,,,a,b,c,d]=theme;
 const bottom=Math.max(y+33,Math.min(y+h,H/zoom+cy+100));
 box(x,y,w,bottom-y,8,c,d,3);
 g.save();g.clip();
 for(let j=0;j<Math.ceil((bottom-y)/31);j++)for(let i=0;i<=Math.ceil(w/34);i++){
  const u=x+i*34-(j%2)*17,v=y+j*31+17;
  box(u,v,31,28,7,(i+j)%3===0?'#200f4024':'#30112412');
  oval(u+8,v+7,5,2.8,'#fff1be47',null,1,-.46);oval(u+22,v+18,4,3,'#35112521')
 }
 rect(x,y,w,19,b);
 for(let i=0;i<w;i+=19){
  const len=14+((i*113+id*13)%16);
  box(x+i,y+6,18,len,9,d);box(x+i,y+3,18,len,9,b);box(x+i,y,18,len-3,9,a)
 }
 rect(x,y+2,w,9,a);rect(x,y+1,w,4,'#fff9ac99');
 for(let i=2;i<w;i+=15)oval(x+i,y+9,4,1.55,'#fffbdca6',null,1,i%2?.4:-.4);
 back()
}
