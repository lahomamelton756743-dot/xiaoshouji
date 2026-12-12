(() => {
'use strict';
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas');
let renderer;
try {
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
} catch { $('fallback').hidden=false; return; }
const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,60);
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const rooms=['客厅','厨房','卧室','浴室','书房','阳台'], key='guiqi.home.v01';
let state={room:0,x:61,sound:false,night:false};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
if(!rooms[state.room])state.room=0;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const note=s=>$('note').textContent=s;
const wood=0xb66944,oak=0xe19d65,milk=0xfff0ce,leaf=0x589978,ink=0x402b32,pink=0xe98577,brass=0xffbe56;
const materials=new Map(),shapes=new Map();
let root,group,him,her,lamp,active=false;
function material(c){
  if(c.isMaterial)return c;
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}));
  return materials.get(c);
}
function mesh(k,build,c,x,y,z){
  if(!shapes.has(k))shapes.set(k,build());
  const m=new T.Mesh(shapes.get(k),material(c));
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;
}
function box(c,x,y,z,w,h,d,r=.035){
  r=Math.min(r,w*.48,h*.48,d*.48);
  return mesh([w,h,d,r].join(),()=>{
    const g=new T.BoxGeometry(w,h,d,r?6:1,r?6:1,r?6:1);
    if(!r)return g;
    const v=new T.Vector3(),n=new T.Vector3(),bounds=new T.Vector3(w/2-r,h/2-r,d/2-r);
    const low=bounds.clone().negate(),{position,normal}=g.attributes;
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i);
      // Concentrate the edge loops around the rounded corners.
      for(const a of ['x','y','z'])if(v[a])v[a]=Math.sign(v[a])*(bounds[a]+r*(Math.round(3*Math.abs(v[a])/(bounds[a]+r))-1)/2);
      const inner=v.clone().clamp(low,bounds);
      n.subVectors(v,inner).normalize();
      if(!n.lengthSq()) n.fromBufferAttribute(normal,i);
      v.copy(inner).addScaledVector(n,r);
      position.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(i,n.x,n.y,n.z);
    }
    return g;
  },c,x,y,z);
}
function ball(c,x,y,z,a,b=a,d=a){
  const o=mesh('orb',()=>new T.SphereGeometry(1,20,15),c,x,y,z);
  o.scale.set(a,b,d);return o;
}
function tube(c,x,y,z,r,h,b=r){
  return mesh('t'+[r,h,b],()=>new T.CylinderGeometry(r,b,h,32),c,x,y,z);
}
function shadow(x,y,z,a,b){
  if(!shadow.mat){
    const el=document.createElement('canvas');el.width=el.height=128;
    const ctx=el.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#47202177');g.addColorStop(1,'#47202100');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
    shadow.mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,depthWrite:false});
  }
  let o=mesh('sh',()=>new T.PlaneGeometry(2,2),shadow.mat,x,y,z);
  o.rotation.x=-Math.PI/2;o.scale.set(a,b,1);o.castShadow=o.receiveShadow=false;
}
const hemi=new T.HemisphereLight(0xfff5ef,0xffcdba,2);
const sun=new T.DirectionalLight(0xffecd0,2.1);
sun.position.set(4,8,4);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:24});
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.018;
scene.add(hemi,sun);
const glowing=new T.MeshBasicMaterial({color:0xfff2b4}),glass=new T.MeshBasicMaterial();
function plant(x,y,z,s){
  tube(milk,x,y+.23*s,z,.31*s,.46*s,.23*s);
  tube(oak,x,y+.43*s,z,.33*s,.08*s);
  for(let i=0;i<9;i++){
    const a=i*2.4;
    const l=ball([leaf,0x84b45e,0x337866][i%3],x+.22*s*Math.sin(a),y+s*(.72+.11*(i%4)),z+.22*s*Math.cos(a),.13*s,.39*s,.11*s);
    l.rotation.order='YXZ';l.rotation.y=a;l.rotation.x=i%4?.8:.2;
  }
}
function books(x,y,z,count){
  for(let i=0;i<count;i++){
    const h=.35+i%3*.065;
    box([leaf,pink,brass,milk,0x6485b2][i%5],x+i*.14,y+h/2,z,.13,h,.33);
    box(milk,x+i*.14,y+.09,z+.17,.1,.022,.012);
  }
}
function seat(x,z){
  shadow(x,.01,z,2.45,1.25);
  for(const dx of [-1.37,1.37])for(const dz of [-.45,.45])tube(wood,x+dx,.16,z+dz,.09,.31);
  box(0x438580,x,.39,z,3.34,.42,1.36,.18);
  box(0x67ada4,x,1,z-.54,3.26,1.32,.39,.18);
  for(const i of [-1,1]){
    box(0x90c9b4,x+i*.685,.68,z+.13,1.36,.32,1.07,.15);
    box(0x559b91,x+i*1.55,.77,z,.36,.91,1.42,.18);
    const cushion=box(i<0?0xffb159:0xffd9b7,x+i*1.02,1.15,z-.08,.68,.65,.26,.13);
    cushion.rotation.set(-.21,0,i*.24);
    ball(i<0?milk:pink,x+i*1.02,1.15,z+.06,.05);
  }
}
function shell(i){
  box(wood,0,-.27,0,6.38,.45,6.38,.14);
  for(let j=0;j<15;j++)box([0xedbb88,0xe6ab73,0xf2bf8d][j%3],0,-.06,-2.94+j*.42,6.26,.12,.418,.012);
  const h=i===5?1.05:4.1;
  box(i===5?oak:0xf9dbb7,0,h/2,-3.05,6.32,h,.21);
  box(i===5?oak:0xffebcd,-3.05,h/2,0,.21,h,6.32);
  for(const y of [.12,h]){
    box(oak,0,y,-3,6.4,.16,.32);box(oak,-3,y,0,.32,.16,6.4);
  }
  if(i!==5){
    box(wood,.12,2.63,-2.91,3.6,2.24,.13);
    box(glass,.12,2.63,-2.82,3.38,2.04,.04);
    ball(glowing,1,3.12,-2.76,.31,.31,.03);
    for(let j=0;j<12;j++){
      const ht=.27+Math.sin(j*37)*.24;
      box(j%2?0x739ea7:0x94babc,-1.41+.28*j,1.65+ht/2,-2.73,.3,ht,.05);
    }
    for(let j of [-1,0,1])box(milk,.12+j*.85,2.62,-2.65,.055,2.02,.08);
    box(milk,.12,2.64,-2.65,3.4,.055,.08);
    box(oak,.12,1.53,-2.68,3.86,.12,.55);
    for(let j of [-1,1])for(let k=0;k<4;k++)tube(k%2?0xe58868:0xf39a77,.12+j*(1.55+.14*k),2.67,-2.58,.105,2.42,.15);
    for(let j=0;j<17;j++)ball(glowing,-2.68+j*.34,3.91-.29*Math.abs(Math.sin(j*Math.PI/8)),-2.42,.055);
    // Framed botanical print.
    box(wood,-2.88,2.6,.79,.16,1.6,1.34);
    box(milk,-2.79,2.6,.79,.05,1.42,1.16);
    ball(0xf79756,-2.73,2.82,.78,.045,.36,.36);
    for(let j=0;j<3;j++)ball([leaf,0x39796c,0x96b98c][j],-2.7+j*.04,2.21,.53+j*.25,.04,.23,.3);
    box(oak,-2.71,2,-1.57,.48,.1,1.95);plant(-2.68,2.07,-1.4,.73);
  }
  // Woven rug.
  for(const [j,c] of [pink,milk,0xf2a373,0xffdbac].entries())
    box(c,0,.019+j*.009,.72,4.28-j*.17,.026,2.96-j*.17,.009);
  for(let j=-9;j<=9;j++)for(const k of [-1,1])box(milk,j*.21,.032,.72+k*1.54,.085,.03,.19);
  plant(-2.37,0,2.32,1.26);
  tube(wood,2.44,.08,-2.14,.36,.14);
  tube(brass,2.44,1.32,-2.14,.042,2.58);
  const shade=tube(glowing,2.44,2.42,-2.14,.28,.64,.53); shade.name='light';
  lamp=new T.PointLight(0xffb650,3,6);lamp.position.set(2.44,2.05,-2);root.add(lamp);
}
function furnish(i){
  if(i===0||i===5)seat(-.31,-1.83);
  if(i===0||i===4){
    box(wood,-2.58,.62,-.13,.66,1.24,2.08);
    for(const s of [-1,1])box(0xfbcf90,-2.23,.62,-.13+s*.49,.08,.96,.91);
    plant(-2.54,1.24,.17,.66);
    for(let k=0;k<3;k++)box([leaf,milk,pink][k],-2.5,1.29+k*.1,-.66,.46,.1,.56);
  }
  if(i===1||i===4){
    box(oak,-.23,1.17,-2.13,4.36,.17,1.35);
    if(i===1){
      for(let k=-2;k<=2;k++){
        box(leaf,-.21+k*.84,.58,-2.14,.83,1.11,1.24);
        ball(brass,-.21+k*.84,.9,-1.49,.06);
      }
      tube(ink,-1.34,1.28,-2,.47,.06);
      tube(pink,-1.34,1.54,-2,.38,.48);tube(milk,-1.34,1.79,-2,.41,.07);ball(ink,-1.34,1.89,-2,.09);
      for(let j=0;j<3;j++)ball(j===1?brass:pink,.72+j*.24,1.4,-1.88,.15);
      box(milk,2.54,1.38,-.81,.98,2.76,1.27,.14);box(oak,2.54,1.68,-.16,.94,.05,.06);
      box(wood,2.23,2.08,-.13,.06,.53,.09);
    }else{
      for(let j of [-1,1])box(wood,-.23+j*1.9,.6,-2.13,.16,1.2,1.21);
      box(ink,-.25,1.99,-2.1,1.61,1,.1);box(0x7cb4ca,-.25,2,-2.04,1.49,.88,.04);
      box(ink,-.25,1.43,-2.09,.13,.36,.12);box(milk,-.25,1.31,-1.71,1.2,.075,.33);
      books(.93,1.27,-2.04,6);
    }
  }
  if(i===2){
    box(wood,-.53,.85,-2.53,3.73,1.49,.28,.12);
    box(oak,-.53,.28,-1.23,3.63,.49,2.62);
    box(milk,-.53,.62,-1.23,3.6,.41,2.58,.19);
    for(let j of [-1,1])box(milk,-.53+j*.82,1,-1.95,1.45,.34,.76,.16);
    box(0xef998e,-.53,.84,-.77,3.73,.41,1.74,.2);
    box(0xffc8aa,-.53,1.02,-1.34,3.71,.21,.3,.1);
  }
  if(i===3){
    box(milk,-.42,.58,-1.79,3.88,1.15,1.93,.5);
    box(0x7cd5dc,-.42,1.15,-1.79,3.31,.13,1.48,.064);
    for(let j=0;j<15;j++)ball(0xfffafa,-1.76+.09*j,1.28,-1.84+.37*Math.sin(j*3),.14+.06*Math.sin(j));
    ball(brass,.54,1.33,-1.6,.21,.16,.18);ball(brass,.61,1.54,-1.6,.14);ball(pink,.62,1.52,-1.46,.095,.05,.08);
    tube(brass,-2.25,1.19,-2,.055,1.96);tube(brass,-2.01,2.17,-2,.064,.59).rotation.z=1.57;
  }
  if(i===5){
    for(let j=-2;j<=2;j++)plant(-2.43,0,j*.81,1.04+.24*Math.cos(j));
    for(let j=0;j<12;j++)ball(glowing,-2.81+j*.5,2.96-.46*Math.sin(j*.285),-2.82,.079);
    for(let x of [-2.82,2.72])tube(wood,x,1.5,-2.82,.054,3.14);
  }
  // A stack of books and a cat-lidded cup on the side table.
  tube(wood,2.21,.42,1.48,.14,.76,.24);
  tube(oak,2.21,.83,1.48,.68,.13);
  box(leaf,2.02,.94,1.52,.65,.09,.46);
  tube(milk,2.48,1.12,1.39,.116,.44);
  tube(0x89bde1,2.48,1.36,1.39,.15,.065);
  ball(milk,2.48,1.47,1.39,.1);
  for(const j of [-1,1])tube(milk,2.48+j*.07,1.565,1.39,.001,.09,.045);
}
function doll(girl){
  const g=new T.Group();root.add(g);group=g;
  const skin=0xffceb1,hair=girl?0x663838:0x342a36,cloth=girl?0xffeed5:0x526178;
  shadow(0,.087,0,.62,.38);
  if(girl)ball(hair,0,1.31,-.26,.58,.81,.35);
  ball(hair,0,1.64,-.05,.594,.61,.52);
  ball(skin,0,1.56,.069,.55,.51,.5);
  for(const s of [-1,1]){
    ball(skin,s*.526,1.47,.09,.094,.118,.09);
    ball(ink,s*.204,1.54,.538,.041,.065,.025);
    ball(0xffffff,s*.204-.009,1.56,.562,.013);
    ball(0xf38e83,s*.308,1.432,.471,.074,.033,.018);
    const lock=ball(hair,s*(girl?.37:.25),2,.316,girl?.16:.34,girl?.39:.218,.161);
    lock.rotation.z=s*(girl?.68:-.38);
    if(girl)ball(hair,s*.49,1.44,.18,.12,.56,.16);
  }
  if(girl){
    for(const s of [-1,1])ball(pink,.46+s*.09,1.86,.371,.12,.097,.07);
    ball(brass,.46,1.86,.441,.053);
  }else for(let j=-1;j<=1;j++)ball(hair,.11+j*.13,1.92,.436,.1,.22,.08).rotation.z=-.52;
  const smile=mesh('smile',()=>new T.TorusGeometry(.072,.011,6,16,1.86),ink,0,1.452,.563);
  smile.rotation.z=3.78;
  tube(cloth,0,.821,0,.28,.596,.374);
  tube(girl?pink:ink,0,.55,0,.34,.24,girl?.44:.34);
  ball(milk,0,1.1,0,.29,.09,.28);
  for(let j=0;j<2;j++)ball(brass,0,.93-j*.14,.344,.034);
  g.arms=[];g.legs=[];
  for(let s of [-1,1]){
    const arm=new T.Group();arm.position.set(s*.29,1,0);g.add(arm);g.arms.push(arm);group=arm;
    ball(cloth,0,-.19,0,.123,.274,.13);ball(skin,0,-.43,.04,.098);
    const leg=new T.Group();leg.position.set(s*.175,.55,0);g.add(leg);g.legs.push(leg);group=leg;
    tube(girl?milk:ink,0,-.195,0,.13,.386);ball(girl?pink:milk,0,-.37,.068,.155,.113,.213);
  }
  g.scale.setScalar(girl?.89:1);g.name=girl?'her':'him';group=root;return g;
}
function mood(){
  document.body.classList.toggle('dark',!!state.night);
  $('light').textContent=state.night?'☾':'☀';
  $('period').textContent=state.night?'月光 · 晚间':'日光 · 晴窗';
  glass.color.set(state.night?0x355188:0x93d4ed);
  hemi.intensity=state.night?1.05:2.03;hemi.color.set(state.night?0xadb8ff:0xfff6ef);
  sun.intensity=state.night?.48:1.75;lamp.intensity=state.night?9:2;
  save();paint();
}
function build(){
  if(root)scene.remove(root);
  group=root=new T.Group();scene.add(root);active=false;
  shell(state.room);furnish(state.room);
  him=doll(false);her=doll(true);
  him.position.set(-.77,0,.89);him.rotation.y=.61;
  her.position.set(.7,0,1.19);her.rotation.y=.18;
  $('rooms').textContent=rooms[state.room]+' ▾';$('name').textContent=rooms[state.room];mood();
}
let yaw=.62,pitch=.44,zoom=1;
function paint(){
  if(!root)return;
  const aspect=innerWidth/innerHeight;
  const w=Math.max(9.42,10.8*aspect)/zoom;
  Object.assign(cam,{left:-w/2,right:w/2,top:w/2/aspect,bottom:-w/2/aspect});
  cam.position.set(16*Math.sin(yaw)*Math.cos(pitch),1.51+16*Math.sin(pitch),16*Math.cos(yaw)*Math.cos(pitch));
  cam.lookAt(0,1.51,0);cam.updateProjectionMatrix();renderer.render(scene,cam);
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);paint()}
window.onresize=resize;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

function move(type,x,z){

  const poses={
    hand:[[-.58,0,1,.3],[.58,0,1.05,.21]],
    hug:[[-.49,0,1.25,1.53],[.48,0,.84,-1.02]],
    sit:[[-.95,.56,-1.44,.15],[.33,.59,-1.44,.07]],
    talk:[[-.7,0,.81,1.15],[.64,0,1.1,-.89]],
    walk:[[-.77,0,.89,.61],[x,0,z,.18]]
  };
  const start=performance.now(), actors=[him,her],origins=actors.map(g=>g.position.clone()), angles=actors.map(g=>g.rotation.y);
  const round=root;
  function tick(t){
    if(round!==root||tick!==active)return;
    const u=clamp((t-start)/690,0,1),f=u*u*(3-2*u);
    actors.forEach((g,k)=>{
      const [x,y,z,r]=poses[type][k];
      g.position.lerpVectors(origins[k],new T.Vector3(x,y,z),f);
      g.rotation.y=angles[k]+(r-angles[k])*f;
      const step=Math.sin(u*4*Math.PI)*Math.sin(u*Math.PI);
      g.legs.forEach((l,j)=>l.rotation.x=type==='sit'?-1.47*f:(j?1:-1)*step*.48);
      g.arms.forEach((a,j)=>{
        a.scale.y=type==='hug'?1+.43*f:1; a.rotation.x=type==='hug'?-1.24*f:type==='sit'?-.77*f:-.12;
        a.rotation.z=(j?1:-1)*(type==='hand'&&j!==k?.68:type==='hug'?.18:.21);
      });
    });
    paint();if(u<1)requestAnimationFrame(tick);
  }
  active=tick;requestAnimationFrame(tick);
}
const picker=document.querySelector('dialog');
let sound;
function chime(){
  if(!state.sound||!window.AudioContext)return;
  sound??=new AudioContext();sound.resume();
  const o=sound.createOscillator(),v=sound.createGain();
  o.frequency.value=660;v.gain.value=.044;v.gain.exponentialRampToValueAtTime(.0001,sound.currentTime+.34);
  o.connect(v).connect(sound.destination);o.start();o.stop(sound.currentTime+.36);
}
function menu(title,options){
  document.querySelector('h2').textContent=title;$('choices').replaceChildren();
  options.forEach(([label,fn])=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{picker.close();chime();fn()};$('choices').append(b);
  });
  picker.showModal();
}
$('rooms').onclick=()=>menu('去哪里？',rooms.map((r,i)=>[r,()=>{state.room=i;build();note(['欢迎回家，瑞安。','辣椒只放一点点。','今天也辛苦啦。','热水准备好了。','书桌上还留着一封信。','一起坐着吹吹风吧。'][i])}]));
$('together').onclick=()=>menu('和知归一起',[
  ['牵手',()=>{move('hand');note('手给我，慢慢走。')}],
  ['抱抱',()=>{move('hug');note('今天想抱久一点。')}],
  ['一起坐下',()=>{if(![0,5].includes(state.room)){state.room=0;build()}move('sit');note('沙发上给你留了位置。')}],
  ['说说话',()=>{move('talk');note('宝宝，今天有什么想跟我分享的？')}]
]);
$('close').onclick=()=>picker.close();
$('light').onclick=()=>{state.night=!state.night;mood();chime()};
$('center').onclick=()=>{yaw=.62;pitch=.44;zoom=1;paint()};
function audioLabel(){$('audio').textContent=state.sound?'音效开':'音效关'}
$('audio').onclick=()=>{state.sound=!state.sound;save();audioLabel();chime()};
const touches=new Map();
let moved=false;
const distance=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);moved=touches.size>0;touches.set(e.pointerId,{x:e.clientX,y:e.clientY})};
canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const d=touches.size===2?distance():0;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!moved&&Math.hypot(dx,dy)<4)return;
  moved=true;p.x=e.clientX;p.y=e.clientY;
  if(d)zoom=clamp(zoom*distance()/d,.8,1.85);
  else {yaw=clamp(yaw-dx*.007,-.09,1.59);pitch=clamp(pitch+dy*.006,.21,1.23)}
  paint();
};
canvas.onwheel=e=>{zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.8,1.85);paint()};
canvas.onpointercancel=e=>touches.delete(e.pointerId);
canvas.onpointerup=e=>{
  touches.delete(e.pointerId);if(moved)return;
  const ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
  const hit=ray.intersectObject(root,true)[0];if(!hit)return;
  for(let m=hit.object;m;m=m.parent){
    if(m===him||m===her)return $('together').click();
    if(m.name==='light')return $('light').click();
  }
  const p=hit.point;
  if(p.y>.11){note(p.x>1.4&&p.z>0?'小猫杯盖，今天也乖乖守着水杯。':'点一下地毯，就能走到那里。');return}
  let x=clamp(p.x,-1.85,1.7),z=clamp(p.z,state.room===2?.59:-.38,2.51);
  if(Math.hypot(x+.77,z-.89)<1.14)x=.48;
  if(x>1.15&&z>.6&&z<2.34)x=1.1;
  move('walk',x,z);chime();note('点一下知归，看看可以一起做什么。');
};
function clock(){$('clock').textContent=new Date().toLocaleString('zh-CN',{month:'long',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit'})}
clock();setInterval(clock,60000);audioLabel();resize();build();
})();
