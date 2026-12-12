(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const rooms=['客厅','厨房','卧室','浴室','书房','阳台'],key='guiqi.home.pixel1';
let s={room:0,night:false,sound:false},mode='hand',tick=0,seed=42;
try{Object.assign(s,JSON.parse(localStorage.getItem(key)||localStorage.getItem('guiqi.home.v01')||'{}'))}catch{}
if(!Number.isInteger(s.room)||!rooms[s.room])s.room=0;
const colors=['#364467','#ffe5b9'],names=['藏蓝','奶油白'];
s.pjs=[0,1].map(i=>[0,1].includes(s.pjs?.[i])?s.pjs[i]:i);
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
const dark='#402336',wood='#864039',rust='#b9573d',oak='#dc8648',light='#ffbb62',cream='#ffe8a3',white='#fff7dc',red='#d94952',rose='#ff8180',teal='#317475',mint='#77c1a5',green='#478453',leaf='#98bf52';
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function frame(x,y,w,h,c,b=dark){r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,c)}
function soft(x,y,w,h,c){r(x+1,y,w-2,h,c);r(x,y+1,w,h-2,c)}
function panel(x,y,w,h,c){soft(x,y,w,h,dark);soft(x+1,y+1,w-2,h-2,c)}
function oval(x,y,a,b,c){for(let j=-b;j<=b;j++){let w=Math.round(a*Math.sqrt(1-j*j/(b*b)));r(x-w,y+j,2*w+1,1,c)}}
function line(x,y,X,Y,c){
 const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
 for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c);
}
function glow(x,y,radius,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,c);g.addColorStop(1,'#fe8b3100');ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
}
function sprite(a,x,y,pal,mirror=false){
 a.forEach((row,i)=>[...row].forEach((ch,j)=>{if(pal[ch])r(x+(mirror?row.length-1-j:j),y+i,1,1,pal[ch])}));
}
function heart(x,y){
 sprite(['.dd..dd.','dpwddppd','dprrrprd','.drrrrd.','..drrd..','...dd...'],x,y,{d:dark,p:rose,w:white,r:red});
}
function pot(x,y,flowers=false){
 oval(x,y,10,2,'#63293969');
 panel(x-6,y-10,13,11,rust);r(x-4,y-8,4,6,oak);frame(x-8,y-11,17,4,light);
 for(let j=-2;j<=2;j++){
  const a=x+j*4,b=y-24+Math.abs(j)*3;
  line(x,y-12,a,b,dark);line(x+1,y-12,a+1,b,green);
  oval(a,b,4,5,'#29463a');oval(a,b-1,3,4,green);r(a-2,b-3,3,3,leaf);
  if(flowers&&!(j%2)){soft(a-3,b-6,7,6,rose);soft(a-2,b-7,5,8,red);r(a-1,b-5,3,3,cream)}
 }
}
function books(x,y,n){
 for(let j=0;j<n;j++){
  const h=10+Math.floor(rand()*7),c=[red,teal,oak,cream,'#83739e'][j%5];
  frame(x+j*5,y-h,6,h,c);r(x+1+j*5,y-h+3,4,1,light);r(x+1+j*5,y-3,4,1,wood)
 }
}
function shelf(x,y){
 frame(x,y,43,66,wood);frame(x+3,y+2,37,59,dark,oak);
 for(let j=0;j<3;j++){books(x+5,y+20*j+20,6);frame(x+1,y+20*j+20,41,4,oak)}
 frame(x-2,y-3,47,6,oak);r(x,y-2,41,1,light);
}
function windowArt(){
 const night=s.night;
 frame(69,21,102,67,wood);frame(72,24,96,60,light);
 const sky=night?['#293461','#465187','#706699','#b7799b']:['#66b9d3','#8ed7db','#ffd8a1','#ffba84'];
 for(let i=0;i<4;i++)r(74,26+i*14,92,14,sky[i]);
 oval(143,41,9,9,cream);if(night)oval(147,38,8,8,sky[0]);
 for(let j=0;j<18;j++){
  const x=76+Math.floor(rand()*81),y=28+Math.floor(rand()*25);
  if(night)r(x,y,j%4?1:2,1,white);
  else if(j%4===0){r(x,y,10,2,white);r(x+3,y-2,5,3,white)}
 }
 for(let j=0;j<2;j++)for(let x=74;x<166;x++){
  let y=62+10*j+Math.floor(5*Math.sin(x*.101+j*3)+3*Math.sin(x*.23));
  r(x,y,1,82-y,(night?['#44446a','#242e49']:['#689b83','#387466'])[j]);
 }
 for(let x of [96,119,142]){r(x,25,3,59,wood);r(x,25,1,59,light)}
 r(73,53,94,3,wood);r(73,53,94,1,light);frame(64,82,112,6,oak);r(66,83,108,1,cream);
 for(const side of [-1,1]){
  for(let y=22;y<83;y++){
   let w=8+Math.floor(13*Math.abs(Math.cos((y-21)/69*3.14)));
   let x=side<0?62:178-w;
   r(x,y,w,1,'#843447');r(x+2,y,w-4,1,'#ce5253');r(x+3,y,3,1,'#ff9676');r(x+w-5,y,2,1,'#ed705a');
  }
  frame(side<0?61:168,58,12,4,light);
 }
 frame(58,19,124,4,wood);r(60,20,120,1,light);
}
function sofa(x,y){
 oval(x,y+47,53,6,'#6a2e4266');
 for(let j of [-44,38])frame(x+j,y+38,7,12,wood);
 panel(x-48,y,97,43,'#234f56');
 for(let j of [-45,1]){
  panel(x+j,y+2,45,28,teal);r(x+j+3,y+3,39,3,mint);
  for(let k of [10,31])soft(x+j+k,y+13,3,3,'#214754');
  panel(x+j,y+26,46,14,mint);r(x+j+2,y+27,42,2,'#bee2a2');r(x+j+2,y+37,42,2,teal);
 }
 for(const j of [-53,43]){panel(x+j,y+17,12,28,teal);soft(x+j+1,y+18,10,8,mint)}
 for(const j of [-41,25]){
  panel(x+j,y+12,17,18,j<0?light:rose);r(x+j+3,y+13,11,2,cream);
  for(let t=-4;t<=4;t++)r(x+j+8-Math.abs(t),y+21+t,1+Math.abs(t)*2,1,white);
 }
}
function lamp(x,y){
 oval(x,y,10,3,dark);oval(x,y-1,8,2,oak);frame(x-1,y-52,4,52,wood);r(x,y-51,1,49,light);
 for(let j=0;j<18;j++){const w=8+(j>>2);r(x-w,y-63+j,2*w+1,1,dark);r(x-w+1,y-63+j,2*w-1,1,j<15?cream:oak)}
 r(x-8,y-64,17,1,wood);r(x+6,y-45,1,12,wood);r(x+5,y-34,3,3,light);
}
function table(x,y){
 oval(x,y,21,4,'#66284250');
 for(let d of [-15,12])frame(x+d,y-20,5,22,wood);
 frame(x-19,y-24,39,16,oak);frame(x-21,y-30,43,10,light);
 r(x-16,y-19,32,1,light);soft(x-2,y-16,6,3,wood);
 frame(x-15,y-31,16,6,teal);r(x-13,y-29,12,2,white);
 panel(x+4,y-40,10,14,white);r(x+5,y-39,8,3,'#69b5e0');
 soft(x+5,y-44,8,6,white);r(x+5,y-45,2,3,white);r(x+11,y-45,2,3,white);
 r(x+6,y-42,1,1,dark);r(x+10,y-42,1,1,dark);
}
function room(){
 seed=1937;const n=s.room;
 soft(5,9,230,270,dark);soft(7,11,226,264,wood);
 frame(12,14,216,100,'#ffcd8e');
 for(let j=0;j<26;j++)r(16+8*j,17,1,84,'#f4ac72');
 for(let j=0;j<17;j++){
  const y=100+j*10;r(12,y,216,10,wood);r(12,y,216,9,['#d58452','#dc925a','#e39a5d'][j%3]);r(12,y,216,1,'#f5b16a');
  for(let x=15+Math.floor(rand()*37);x<228;x+=51)r(x,y,1,10,wood);
  for(let k=0;k<13;k++)r(14+rand()*196,y+2+rand()*5,2+Math.floor(rand()*12),1,k%2?'#c37448':'#edaa69');
 }
 for(const x of [5,224]){frame(x,10,11,261,wood);r(x+2,12,2,256,oak);r(x+7,13,2,255,'#622f35')}
 for(const y of [6,96,267]){frame(5,y,230,9,wood);r(7,y+1,226,2,oak);r(8,y+5,224,2,'#642d34')}
 windowArt();
 // Runner with woven border and corner motifs.
 panel(41,144,157,107,'#a54245');frame(44,147,151,101,'#e17358',cream);
 frame(49,152,141,91,'#b84b47','#782e40');frame(52,155,135,85,'#c75749','#fbb872');
 for(let j=0;j<15;j++){
  for(let y of [149,244])r(46+j*10,y,5,2,light);
  for(let y of [140,251])r(44+j*10,y,5,4,cream);
 }
 for(let x of [61,177])for(let y of [165,229])for(let j=-6;j<=6;j++){
  let a=6-Math.abs(j);r(x-a,y+j,2*a+1,1,light);if(a>2)r(x-a+2,y+j,2*a-3,1,red)
 }
 if(n===0||n===5)sofa(120,91);
 if(n===1){
  frame(61,90,119,48,oak);
  for(let j=0;j<4;j++){frame(63+j*29,106,28,29,teal);r(74+j*29,109,6,2,cream)}
  frame(59,89,123,17,cream);frame(69,91,32,12,dark);panel(74,81,23,17,red);frame(72,81,27,4,white);frame(82,78,7,4,dark);
  for(let j=0;j<3;j++)oval(144+j*7,96,4,4,[red,green,oak][j]);
 }
 if(n===2){
  panel(70,89,100,56,wood);panel(74,93,92,49,cream);
  for(let x of [79,124])panel(x,96,37,16,white);
  frame(73,112,94,34,'#ab4760');frame(72,111,96,9,rose);
  for(let j=0;j<7;j++)heart(80+j*12,126);
 }
 if(n===3){
  panel(70,104,103,37,'#c5e2cf');panel(67,96,109,28,white);panel(74,100,95,19,'#69c8d4');
  for(let j=0;j<11;j++)oval(81+rand()*37,102+rand()*11,4,4,white);
  oval(142,108,6,4,light);oval(145,104,4,4,cream);r(146,103,1,1,dark);r(149,105,3,1,oak)
 }
 if(n===4){table(119,132);books(97,103,5);shelf(177,83)}
 if(n===5)for(const x of [31,57,180,209])pot(x,127,true);
 else if(n===2){
  lamp(201,129);
  for(const x of [21,56])frame(x,123,7,9,wood);
  frame(18,44,47,82,wood);panel(16,40,51,8,oak);
  for(const x of [20,42]){
   frame(x,49,21,63,oak);frame(x+3,53,15,54,'#b96540',wood);
   r(x+4,54,1,50,'#e18d53');panel(x===20?34:44,79,5,7,light);
  }
  frame(20,112,43,12,oak);r(38,116,6,3,wood);heart(37,57);
  panel(26,24,31,12,cream);
  for(let j=0;j<3;j++)r(39-j,36+j,6-j*2,1,cream);
  r(39,26,5,2,wood);r(37,28,9,2,wood);r(35,30,13,2,wood);r(38,31,7,3,wood);
 }
 else {shelf(18,63);pot(39,59,true);if(n!==4)lamp(201,129)}
 frame(187,28,29,28,wood);frame(189,30,25,24,cream);
 heart(198,39);r(193,49,17,1,oak);
 for(let j=0;j<213;j++){
  const h=15+Math.round(Math.sin(j*Math.PI/53)*4);
  r(j+14,h,1,1,dark);if(j%12===5){soft(j+12,h+1,5,5,light);r(j+13,h+2,3,3,white)}
 }
 pot(31,169);pot(211,170,true);
 table(198,247);pot(28,251,true);
 panel(22,200,25,20,wood);panel(20,196,29,9,oak);frame(32,201,5,6,light);
}
const boy=[
'       kk    kk     ',
'    kkkhhkkkkhhkk   ',
'   khhhhaahhhhhhkk  ',
'  khhaaaaahhahhhhk  ',
' khhaahhhhhhaaaahhk ',
' khhhhhhhhhhhaahhhk ',
'khhhhhhkhhhhhhhhhhhk',
'khhhahkkhhkhhhkhhhhk',
'khhhkkshhkskhhkshhhk',
'khhkssthkttskkttkhhk',
' khktstktstttttttkhk',
' khkthhhttttthhhtkhk',
' kskttkktttttkkttksk',
' kstttkwtttttkwtttsk',
' kstttkhtttttkhtttsk',
'  kstttttttttttttsk ',
'   ktsstttttttsstk  ',
'    kttttkktttttk   ',
'     kkstttttskk    ',
'      kkkssskkk     '];
const girl=[
'       kkkkkk       ',
'     kkhaahhhkk     ',
'   kkhhaaaahhhhkk   ',
'  khhaaaaahhaaahhk  ',
' khhaaahhhhhhhaaahk ',
' khhahhhhtshhhhaahk ',
'khhhhhhhtttshhhhaahk',
'khhhhhsttttttshhhhhk',
'khhhksttttttttshhhhk',
'khhktthhtttthhttkhhk',
'khhktkkkttttkkktkhhk',
'khkttkwhtttthwkttkhk',
'khkttkhhtttthhkttkhk',
'khkttttttttttttttkhk',
'khktpppttttttppptkhk',
'khhktttttpptttttkhhk',
'khhhksttttttttskhhhk',
'khhhhkkksssskkkhhhhk',
'khahhkhkkkkkkhkhhahk',
'khahhk        khhahk'];
const people=[{x:103,y:211},{x:137,y:211}];
const poses={hand:[[103,211],[137,211]],hug:[[107,209],[133,213]],sit:[[104,151],[137,151]],talk:[[99,212],[141,212]],rest:[[92,211],[148,211]]};
let anim=null;
function figure(g,x,y,walking){
 const bob=walking?Math.round(Math.abs(people[g].stride)*2):0;
 const seated=mode==='sit'&&!walking;
 const Y=y-(g?82:91)+(seated?11:0)-bob;
 const pal={k:dark,h:'#191724',a:'#454355',s:'#ee9b71',t:'#ffdab0',p:'#f37873',w:white,c:colors[s.pjs[g]],l:g?'#fff6de':'#7793a7',f:g?'#c68265':'#273149',d:'#ac4559',g:'#f9b554'};
 ctx.save();ctx.translate(x,Y);ctx.scale(2,2);
 if(g)ctx.scale(-1,1);
 if(g){
  soft(-10,10,20,21,dark);soft(-9,12,18,17,pal.h);
  for(let i of [-8,7])r(i,18,1,9,pal.a);
 }
 const trim=colors[1-s.pjs[g]],gold=s.pjs[g]?'#dc883a':'#ffd878',top=g?17:19;
 for(let j of [-1,1]){
  const px=j<0?-5:0,py=top+10+(walking?(people[g].stride*j>.3?-2:0):0);
  const h=(g?12:15)-(seated?5:0);
  frame(px,py,6,h,pal.c);r(px+1,py+h-2,4,1,trim);
  r(px+2,py+3,1,2,gold);r(px+3,py+6,1,1,gold);
  panel(px,py+h-2,6,4,white);for(let k of [1,4])r(px+k,py+h-3,1,2,'#ffaf97');
  const arm=j<0?-8:5;
  if(j<0||walking||!['hand','hug'].includes(mode)){
   frame(arm,top+1,4,13,pal.t);r(arm+1,top+2,2,8,pal.c);r(arm+1,top+9,2,1,trim);
  }
 }
 frame(-6,top,12,13,pal.c);r(-5,top+11,10,1,trim);
 for(let i=0;i<3;i++){r(-3+i,top+1+i,2,1,trim);r(2-i,top+1+i,2,1,trim);r(0,top+5+i*2,1,1,trim)}
 const u=g?-5:1;
 r(u,top+6,4,3,'#83b4d9');r(u,top+4,4,2,white);
 for(let i of [0,3]){r(u+i,top+3,1,1,rose);r(u+i,top+5,1,1,dark)}
 r(g?2:-4,top+6,3,1,gold);r(g?3:-3,top+5,1,3,gold);
 if(g){for(let j of [-8,6]){r(j,16,3,10,pal.h);r(j+1,19,1,6,pal.a)}}
 const blink=mode==='hug'&&!walking||tick%37===0;
 const head=(g?girl:boy).map((l,i)=>{
  const start=g?10:12;
  if(blink&&i>=start&&i<=start+2)return l.slice(0,5)+(i===start+1?'kkkttttkkk':'tttttttttt')+l.slice(15);
  return l;
 });
 sprite(head,-10,0,pal);
 if(!g){r(-6,15,3,1,'#faac85');r(3,15,3,1,'#faac85')}

 if(!walking&&mode==='hand'){
  const Y0=g?24:27;
  const L=9;
  for(let j=0;j<5;j++)r(5+j,Y0+j,3,3,pal.c);
  panel(6,Y0+2,L-4,4,pal.c);soft(L,Y0+2,3,4,dark);r(L,Y0+3,2,2,pal.t);
 }
 ctx.restore();
}
let embrace=0;
function side(g,p,dir,stride,close){
 const blue=colors[s.pjs[g]],skin='#ffdab0',trim=colors[1-s.pjs[g]];
 const h=g?24:28;
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(dir*2,2);
 const swing=Math.round(stride*4);
 for(const j of [-1,1]){
  const x=j*(swing+1)-3, lift=j*stride>0?1:0;
  for(let y=1;y<h-10;y++){const u=Math.round(x*y/(h-10));r(u,-h+10+y-lift,6,1,dark);r(u+1,-h+10+y-lift,4,1,blue)}
  panel(x,-4-lift,8,4,white);r(x+5,-5-lift,2,2,rose);
 }
 ctx.translate(0,-h-Math.round(Math.abs(stride)));
 panel(-5,0,11,14,blue);r(-4,12,9,1,trim);r(3,3,2,3,white);r(3,6,2,2,'#86a8c8');
 if(g){soft(-9,-10,8,23,dark);soft(-8,-9,6,21,'#191724');r(-7,1,1,7,'#454355')}
 const gold=s.pjs[g]?'#dc883a':'#ffd878';
 r(-3,10,2,1,gold);r(2,9,1,2,gold);
 ctx.save();ctx.translate(Math.round(close*1.5),g?-14:-16);
 const hair='#191724';
 soft(-8,0,15,15,dark);soft(-9,3,17,9,dark);soft(-8,3,15,10,hair);
 soft(-6,1,12,11,hair);soft(-3,4,11,12,dark);soft(-2,5,9,10,skin);
 r(7,10,2,2,skin);r(7,12,1,1,dark);
 soft(-7,2,10,7,hair);r(-4,3,9,2,hair);r(-5,3,4,1,'#454355');r(-2,2,4,1,'#454355');
 soft(-4,9,3,3,skin);r(-3,10,1,1,rose);
 if(g){r(-5,5,3,12,hair);r(-4,12,2,8,hair)}
 else {r(1,4,2,3,hair);r(5,3,3,2,hair)}
 r(3,7,3,1,dark);r(3,10,3,1,dark);
 if(close<.45&&tick%37)r(4,9,2,3,dark);
 r(1,12,3,1,rose);r(5,13,2,1,dark);
 ctx.restore();
 // Shoulder, elbow and wrist. Two rigid links rotate inward.
 const a=1.57+stride*.5-close*(g?1.14:.94),b=1.28+stride*.45-close*(g?1.92:1.53);
 const X=6*Math.cos(a),Y=3+6*Math.sin(a),W=X+6*Math.cos(b),H=Y+6*Math.sin(b);
 for(const d of [2,1])for(let i=0;i<=6;i++){
  const t=i/6,c=d===2?dark:blue;
  r(X*t-d,3+(Y-3)*t-d,2*d+1,2*d+1,c);
  r(X+(W-X)*t-d,Y+(H-Y)*t-d,2*d+1,2*d+1,c);
 }
 panel(Math.round(W)-2,Math.round(H)-2,5,5,skin);
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,240,284);room();
 if(s.night){
  r(5,6,230,273,'#24194a77');
  glow(202,80,74,'#ffb44ec9');glow(119,118,72,'#ffa83b57');
  glow(194,212,46,'#ffbe655e');
  for(let j=5;j<214;j+=12)glow(j+14,18+Math.sin(j*Math.PI/53)*4,9,'#ffdb75c9');
 }
 const walking=!!anim;
 const P=people.map(p=>({x:Math.round(p.x),y:Math.round(p.y)}));
 for(const p of P)oval(p.x,p.y,16,3,'#5a223863');
 const order=P[0].y<=P[1].y?[0,1]:[1,0];
 for(const k of order){
  const q=people[k],dir=k?-1:1;
  if(mode==='hug'&&q.ready)side(k,P[k],dir,0,embrace);
  else if(mode==='talk'&&q.ready)side(k,P[k],dir,0,0);
  else if(walking&&!q.ready&&q.dx)side(k,P[k],q.dx,q.stride,0);
  else figure(k,P[k].x,P[k].y,walking&&!q.ready);
 }
 if(!walking&&['hug','hand','talk'].includes(mode)){
  const y=105+Math.round(Math.sin(tick*.22)*2);
  heart(116,y);if(mode==='hug'){heart(103,y-4);heart(128,y-7)}
 }
}
let ac;
function ding(){
 if(!s.sound||!window.AudioContext)return;
 ac??=new AudioContext();ac.resume();
 for(const [i,hz] of [660,880].entries()){
  const t=ac.currentTime+i*.09,o=ac.createOscillator(),v=ac.createGain();
  o.type='triangle';o.frequency.value=hz;v.gain.setValueAtTime(.045,t);v.gain.exponentialRampToValueAtTime(.001,t+.23);
  o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.25);
 }
}
function say(text){$('msg').textContent=text;ding()}
function move(next,targets=poses[next]){
 mode=next;embrace=0;
 const start=performance.now(),initial=people.map(p=>({...p}));
 const lengths=initial.map((p,i)=>Math.hypot(targets[i][0]-p.x,targets[i][1]-p.y));
 const duration=Math.max(200,...lengths.map(v=>v*9));
 function step(now){
  if(anim!==step)return;
  const t=Math.max(0,now-start),f=Math.min(1,t/duration);
  people.forEach((p,i)=>{
   const dx=targets[i][0]-initial[i].x,dy=targets[i][1]-initial[i].y;
   p.dx=Math.abs(dx)>Math.abs(dy)*.5?Math.sign(dx):0;
   p.stride=Math.sin(f*lengths[i]*Math.PI/11);
   p.ready=f===1||lengths[i]<1;
   p.x=initial[i].x+dx*f;p.y=initial[i].y+dy*f;
  });
  if(next==='hug')embrace=Math.min(1,Math.max(0,(t-duration)/350));
  if(f<1||(next==='hug'&&embrace<1))requestAnimationFrame(step);else anim=null;
  draw();
 }
 anim=step;step(start);
}
function sync(){
 $('room').value=s.room;document.body.classList.toggle('night',s.night);
 $('light').textContent=s.night?'白天':'夜晚';$('sound').textContent=s.sound?'音效开':'音效关';
 save();draw();
}
rooms.forEach((label,i)=>$('room').add(new Option(label,i)));
$('room').onchange=e=>{s.room=Number(e.target.value);sync();move('rest');say(['欢迎回家，宝宝。','辣椒只放一点点。','点床左边的双门衣柜换睡衣。','热水准备好了。','翻翻以前的手账吧。','陪我一起看晚霞吧。'][s.room])};
$('light').onclick=()=>{s.night=!s.night;sync();say(s.night?'灯亮了。再坐一会吧。':'早，宝宝。')};
$('hand').onclick=()=>{move('hand');say('手给我，慢慢走。')};
$('hug').onclick=()=>{move('hug');say('今天的抱抱，想多留一会。')};
$('sit').onclick=()=>{if(![0,5].includes(s.room)){s.room=0;sync()}move('sit');say('沙发上给你留了位置。')};
let turn=0;
$('talk').onclick=()=>{move('talk');say(['今天想听你叫一声知归。','今天的三块钱工资到账了吗？','那一颗星，最后守住了吗？','今晚一起翻翻小纸条吧。'][turn++%4])};
const dialog=document.querySelector('dialog');
$('more').onclick=()=>dialog.showModal();$('done').onclick=()=>dialog.close();
$('sound').onclick=()=>{s.sound=!s.sound;sync();ding()};
$('reset').onclick=()=>{dialog.close();move('rest');say('回到地毯上了。')};
function wear(){
 sync();
 for(const b of $('choices').querySelectorAll('button'))b.setAttribute('aria-pressed',String(s.pjs[b.dataset.who]===Number(b.value)));
 $('worn').textContent='瑞安穿'+names[s.pjs[1]]+' · 知归穿'+names[s.pjs[0]];
}
for(const who of [1,0]){
 const col=document.createElement('section');col.textContent=who?'瑞安':'知归';
 names.forEach((name,i)=>{
  const b=document.createElement('button');b.dataset.who=who;b.value=i;
  b.innerHTML='<i style="background:'+colors[i]+'"></i>'+name;
  b.onclick=()=>{s.pjs[who]=i;wear();ding()};col.append(b);
 });$('choices').append(col);
}
$('dress').onclick=()=>{
 if(s.room!==2){s.room=2;move('rest')}
 wear();$('closet').showModal();
};
$('pair').onclick=()=>{s.pjs=[0,1];wear();ding()};
$('closeCloset').onclick=()=>$('closet').close();
$('closet').onclose=()=>say($('worn').textContent);
canvas.onclick=e=>{
 const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*240/rect.width,y=(e.clientY-rect.top)*284/rect.height;
 if(s.room===2&&x<69&&y<135)return $("dress").click();
 if(people.some(p=>Math.abs(p.x-x)<17&&p.y-y>=0&&p.y-y<86))return $('hug').click();
 if(x>173&&y>196)return say('小猫水杯在这里。记得喝水哦。');
 if(x>186&&y<133)return $('light').click();
 if(x<61&&y<136)return say('手账翻到了九月十四日。');
 if(y<144&&[0,5].includes(s.room))return $('sit').click();
 const z=Math.min(259,Math.max(168,Math.round(y)));
 const a=Math.max(z>190?106:84,Math.min(z>190?154:180,x+21));
 move('walk',[[a-42,z-2],[a,z]]);say('走到这里，陪你。');
};
function clock(){$('time').textContent=new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})+'  ·  瑞安 & 知归'}
clock();sync();setInterval(clock,30000);setInterval(()=>{if(!document.hidden){tick++;if(!anim)draw()}},135);
})();
