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
if(!Number.isInteger(state.room)||!rooms[state.room])state.room=0;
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
    for(let i=0;i<4;i++){
      ball(i%2?0xb4d5d2:0x94c1c4,-1.04+.73*i,1.83,-2.798,.69,.5+.29*Math.cos(i*1.82),.023);
    }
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
// Units in the articulated models are head lengths. Front faces +Z.
const portraits=[];
function faceMap(female){
  if(portraits[+female])return portraits[+female];
  const el=document.createElement('canvas');el.width=el.height=1024;
  const c=el.getContext('2d');c.scale(1.024,1.024);
  c.fillStyle=female?'#ffe8dd':'#ffe1cc';c.fillRect(0,0,1000,1000);
  function haze(x,y,w,h,col){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function path(d,col,w=0){
    const p=new Path2D(d);c.lineCap='round';
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
    else {c.fillStyle=col;c.fill(p)}
  }
  function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
  haze(500,165,650,235,'#ac625985');
  haze(500,687,68,50,'#e470658c');
  haze(500,846,89,24,'#be6a5955');
  for(const side of [-1,1]){
    c.save();c.translate(500,0);c.scale(side,1);
    haze(271,631,170,99,female?'#f3848bbb':'#dc826c70');
    haze(192,479,152,68,'#9f494c85');
    haze(195,573,128,43,'#ba5e5c51');
    path('M25 699 Q43 687 54 696','#b57566',4);
    path('M37 510 Q58 600 31 658','#db908356',6);
    c.translate(193,531);c.scale(female?1.085:1.015,female?1.18:.88);
    const lid=female?'M-108 12 Q-21 -74 113 -39 Q75 48 2 48 Q-58 48 -108 12':'M-110 10 Q-37 -47 113 -40 Q57 39 -9 37 Q-74 37 -110 10';
    path(lid,'#fff9f6');c.save();c.clip(new Path2D(lid));
    const iris=c.createLinearGradient(0,-36,0,48);
    iris.addColorStop(0,'#191327');iris.addColorStop(.6,female?'#884633':'#3a485b');iris.addColorStop(1,female?'#efad63':'#99b7bf');
    oval(-8,0,55,61,'#372530');oval(-8,2,49,55,iris);oval(-8,-5,25,34,'#211821');
    oval(-28,-16,12,11,'white');oval(19,21,6,5,'#fffadd');
    c.restore();
    path(female?'M-110 11 Q-24 -81 119 -45 L139 -55 Q124 -29 93 -10 Q100 -24 100 -33 Q-21 -56 -110 11':'M-109 11 Q-36 -59 131 -49 L100 -29 Q-30 -36 -109 11','#37232c');
    path('M-76 -21 Q28 -83 98 -54','#a9645b',4);
    path('M38 40 Q74 31 100 3','#854c45',4);
    if(female)for(let j=0;j<3;j++)path('M'+(79+j*11)+' -37 l18 -18','#40202c',5);
    c.restore();
    c.save();c.translate(500,0);c.scale(side,1);
    path(female?'M75 424 Q208 365 327 421 Q209 388 80 441Z':'M66 431 Q196 392 258 388 L344 413 Q275 402 218 415 L76 454Z',female?'#76483c':'#382933');
    c.restore();
  }
  haze(500,782,131,42,female?'#e45d69bc':'#c16e6177');
  path('M393 767 Q497 802 607 764 Q505 818 393 767',female?'#ad424f':'#88423f');
  path('M464 803 Q490 812 517 805','#fff0e4af',6);
  oval(495,661,14,6,'#fff5df');
  const map=new T.CanvasTexture(el);map.minFilter=T.LinearFilter;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  return portraits[+female]=new T.MeshStandardMaterial({map,roughness:.76});
}
function doll(girl){
  const g=new T.Group();root.add(g);group=g;
  const id=girl?'R':'G',skin=girl?0xffddcd:0xffd5ba,hair=girl?0x43262a:0x211f2c,
    cloth=girl?0xfff4e5:0x303950,trim=girl?0xb96b62:0x788298,pants=girl?0x99576b:0x292a3c;
  function node(parent,x,y,z){
    const n=new T.Group();n.position.set(x,y,z);parent.add(n);return n;
  }
  let serial=0;
  function surface(color,build){
    const m=mesh(id+serial++,build,color,0,0,0);m.receiveShadow=false;
    return m;
  }
  function grid(rows,cols,point,face=false){
    const pos=[],uv=[],ix=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const u=j/cols,v=i/rows,[x,y,z]=point(u,v);
      pos.push(x,y,z);
      uv.push(...(face?[.5+x/.79,y]:[u,v]));
      const a=i*(cols+1)+j,b=a+cols+1;
      if(i<rows&&j<cols)ix.push(a,a+1,b,b,a+1,b+1);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return geo;
  }
  function form(color,levels,face=false){
    return surface(color,()=>{
      const profile=new T.CatmullRomCurve3(levels.map(([y,w,d])=>new T.Vector3(w,y,d)));
      const offset=new T.CatmullRomCurve3(levels.map(([y,,,z=0])=>new T.Vector3(0,y,z)));
      return grid(face?64:levels.length*3,face?88:28,(u,v)=>{
        const a=(u-.5)*2*Math.PI,p=profile.getPoint(v),x=p.x*Math.sin(a),y=p.y;
        let z=p.z*Math.cos(a)+offset.getPoint(v).z;
        if(face&&Math.cos(a)>0){
          const bell=(x0,y0,w,h)=>Math.exp(-(((x-x0)/w)**2+((y-y0)/h)**2));
          z+=.073*bell(0,.337,.046,.055)+.051*bell(0,.43,.044,.12)
            +.018*bell(0,.21,.1,.034)-.019*bell(Math.sign(x)*.15,.47,.118,.077);
        }
        return [x,y,z];
      },face);
    });
  }
  function stroke(color,pts,width){
    return surface(color,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),16,width,6,false));
  }
  // Tapered, flattened locks following the skull and falling behind shoulders.
  function lock(color,pts,width,thickness){
    surface(color,()=>{
      const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
      return grid(21,10,(u,v)=>{
        const mid=curve.getPoint(v),axis=curve.getTangent(v);
        const side=new T.Vector3().crossVectors(axis,new T.Vector3(0,0,1)).normalize();
        const normal=new T.Vector3().crossVectors(axis,side);
        const t=(.04+Math.pow(1-v,.62))*(.55+.75*Math.sin(Math.PI*v)),a=u*Math.PI*2;
        return mid.addScaledVector(side,t*width*Math.cos(a)).addScaledVector(normal,-t*thickness*Math.sin(a)).toArray();
      });
    });
  }
  const hip=3.66;
  const body=node(g,0,hip,0);group=body;
  form(pants,[[-.28,.25,.16],[-.16,.48,.31],[.1,.505,.308],[.35,.46,.27]]);
  form(cloth,[[-.208,.568,.382],[-.145,.579,.4],[.43,.51,.32],[.78,girl?.43:.53,.31],[1.22,girl?.51:.63,.37,.02],[1.5,girl?.55:.68,.39,.025],[1.88,girl?.58:.8,.33],[2.02,girl?.49:.609,.28],[2.15,.22,.21],[2.17,.16,.16]]);
  if(girl){
    for(const s of [-1,1]) {
      stroke(0xc6896e,[[s*.2,2.146,.089],[s*.24,2.03,.249],[0,1.891,.34]],.011);
    }
    for(let j=0;j<4;j++)ball(0xc09461,0,.23+j*.31,[.353,.341,.349,.399][j],.021);
    form(pants,[[-.212,.577,.392],[-.18,.579,.394],[-.161,.576,.397]]);
    form(trim,[[-.17,.58,.401],[-.15,.58,.404],[-.14,.579,.4]]);
    stroke(0xc69144,[[-.32,2.06,.229],[0,1.66,.399],[.32,2.06,.229]],.009);
    ball(brass,0,1.65,.41,.044,.066,.022);
  }else{
    for(let j=0;j<5;j++)ball(0xaeb4bf,0,.36+j*.29,[.34,.332,.365,.416,.418][j],.026,.026,.018);
    for(let s of [-1,1]){
      box(0x22283a,s*.208,1.931,.273,.222,.443,.084,.035).rotation.z=-s*.47;
      stroke(trim,[[s*.32,2.092,.264],[s*.2,1.958,.342],[0,1.688,.405]],.009);
    }
  }
  tube(skin,0,2.21,0,.17,.46,.194);
  const head=node(body,0,2.235,.055);g.head=head;group=head;
  form(faceMap(girl),[[0,.025,.044,.16],[.04,.117,.151,.123],[.13,girl?.218:.247,.286,.063],[.27,.315,.383,.023],[.45,.365,.415],[.61,.384,.411],[.8,.34,.364],[.96,.18,.23],[1,.015,.017]],true);
  const shades=girl?[0x492a29,0x512d2d,0x3b2227,0x57302a]:[0x302b39,0x353143,0x1d1b27,0x242430];
  ball(hair,0,.65,-.096,.414,.462,.47);
  ball(hair,0,.91,.028,.331,.196,.294);
  if(!girl){
    ball(hair,0,.918,.071,.363,.212,.257);
    for(let i=0;i<9;i++){
      const t=i/8;
      lock(shades[i%4],[[.13,1.036,.037],[.06-.18*t,1.069,.248],[.01-.249*t,.917,.397-.081*t],[-.033-.294*t,.759,.444-.13*t],[-.164-.244*t,.568+.17*t,.438-.23*t]],.071,.037);
    }
    for(let s of [-1,1]){
      ball(hair,s*.351,.681,-.018,.091,.255,.256);
      for(let j=0;j<5;j++){
        const k=j/4;
        lock(shades[j%4],[[.064,1.04,.18],[s*(.15+k*.14),1.092-.07*k,.193],[s*(.31+.06*k),1.01-.11*k,.24],[s*(.48-.08*k),.76+.09*k,.07],[s*(.48+.03*k),.7+.12*k,.055]],.082,.068);
      }
    }
  } else {
    ball(hair,0,.947,.043,.316,.158,.281);
    for(let j=-5;j<=5;j++){
      const a=j/5;
      lock(shades[Math.abs(j)%4],[[a*.19,.946,-.24],[a*.36,.37,-.444],[a*.413,-.1,-.427],[a*.5,-.69,-.497],[a*.43,-1.61+.21*Math.sin(j),-.45]],.129,.16);
    }
  }
  for(const s of [-1,1]){
    ball(skin,s*.364,.38,.025,.07,.121,.065);
    if(girl){ball(brass,s*.398,.274,.093,.028);ball(milk,s*.398,.207,.093,.031,.048,.031)}
    for(let i=0;i<8;i++){
      const j=i/7;
      lock(shades[i%4],[[s*.055,1.04,-.04],[s*(.34-.1*j),.93,.22-.54*j],[s*(.416-.22*j*j),.54,.17-.64*j],
        [s*(.414-.19*j),girl?.17:.44,.12-.58*j],girl?[s*(.44-.38*j),-.55-.47*j,-.42-.16*j]:[s*(.355-.29*j),.268-.1*j,-.11-.25*j]],.107,.08);
    }
    if(girl){
      for(let j=0;j<5;j++){
        const a=j*.034;
        lock(shades[j%4],[[s*.008,1.05,.135],[s*(.19+a*.29),.94,.351-a],[s*(.326+a),.645,.29-a],[s*(.334+a),.298,.229-a],[s*(.447+a),-.24,.263-a],[s*(.342+a),-.69,.442-a],[s*(.48+a),-1.27+.1*j,.331-a]],.055,.062);
      }
    }else for(let j=0;j<8;j++){
      const k=j/7;
      lock(shades[j%4],[[.041,1.044,.061],[s*(.078+.22*k),1.004,.284],[s*(.077+.26*k),.802,.44-.158*k],[s*(.074+.298*k),.68+.12*k,.467-.198*k],[s*(.034+.392*k),.547+.12*Math.sin(k*3)+.059*Math.cos(13*k+s),.481-.268*k]],.092,.055);
    }
  }
  head.rotation.x=-.034; head.scale.setScalar(1.013);
  g.arms=[];g.legs=[];g.knees=[];g.elbows=[];
  for(const s of [-1,1]){
    const upper=node(body,s*(girl?.56:.704),1.826,0);
    g.arms.push(upper);group=upper;
    form(cloth,[[-1.21,.151,.158],[-.88,.163,.176],[-.43,.186,.19],[-.12,.202,.219],[.09,.18,.16],[.184,.059,.05]]);
    const lower=node(upper,0,-1.12,0);g.elbows.push(lower);group=lower;ball(cloth,0,0,0,.166);
    form(cloth,[[-1.01,.117,.124],[-.908,.14,.14],[-.774,.157,.16],[-.38,.155,.16],[0,.166,.17],[.09,.12,.123]]);
    tube(girl?0xc78970:0x252a40,0,-.948,0,.144,.096,.13);
    ball(skin,0,-1.124,.008,.082,.173,.114);
    ball(skin,-s*.054,-1.143,.113,.049,.111,.052).rotation.x=-.4;
    const leg=node(g,s*.278,hip,0);g.legs.push(leg);group=leg;leg.rotation.z=(girl?-.019:.037)*s;
    form(pants,[[-1.78,.18,.189],[-1.57,.185,.204],[-.74,.238,.254],[-.22,.256,.285],[0,.253,.284],[.17,.169,.19]]);
    const knee=node(leg,0,-1.69,0);g.knees.push(knee);group=knee;ball(pants,0,0,0,.188);
    form(pants,[[-1.56,.141,.15],[-1.46,.166,.177],[-.89,.173,.187],[-.37,.185,.212],[0,.18,.198],[.12,.159,.16]]);
    tube(milk,0,-1.65,0,.122,.29);
    ball(girl?0xf7bc9d:0x534351,0,-1.75,.124,.165,.127,.331);
    box(girl?milk:ink,0,-1.826,.125,.336,.072,.644,.03);
  }
  g.name=girl?'her':'him';g.scale.setScalar(girl?.396:.449);
  group=g;shadow(0,.192,0,.94,.55);group=root;return g;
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
  him.position.set(-.48,0,1);him.rotation.y=.34;
  her.position.set(.43,0,1.13);her.rotation.y=-.08;
  for (const actor of [him,her]) {
    actor.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*.114);
    actor.elbows.forEach((el,j)=>{el.rotation.x=-.23;el.rotation.z=j?-.19:.19});
    actor.head.rotation.z=actor===her?.09:-.032;
  }
  $('rooms').textContent=rooms[state.room]+' ▾';$('name').textContent=rooms[state.room];mood();
}
let yaw=.12,pitch=.044,zoom=1,close=true;
function paint(){
  if(!root)return;
  const aspect=innerWidth/innerHeight;
  const spread=him.position.distanceTo(her.position);
  const w=(close?Math.max(2.68,5.16*aspect,spread+1.16):Math.max(9.42,10.8*aspect))/zoom;
  const aim=close ? him.position.clone().lerp(her.position,.5).add(new T.Vector3(0,1.82+(zoom-1)*1.12,0)) : new T.Vector3(0,1.51,0);
  Object.assign(cam,{left:-w/2,right:w/2,top:w/2/aspect,bottom:-w/2/aspect});
  cam.position.set(16*Math.sin(yaw)*Math.cos(pitch),1.51+16*Math.sin(pitch),16*Math.cos(yaw)*Math.cos(pitch));
  cam.position.add(aim).y-=1.51;cam.lookAt(aim);cam.updateProjectionMatrix();renderer.render(scene,cam);
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);paint()}
window.onresize=resize;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

function move(type,x,z){

  const poses={
    hand:[[-.48,0,1,.14],[.48,0,1,-.13]],
    hug:[[-.19,0,1.08,1.59],[.19,0,1,-1.48]],
    sit:[[-.83,-.693,-1.63,.15],[.09,-.51,-1.63,.07]],
    talk:[[-.47,0,1,1.01],[.48,0,1.07,-.94]],
    walk:[[-.77,0,.89,.61],[x,0,z,.18]]
  };
  const start=performance.now(), actors=[him,her],origins=actors.map(g=>g.position.clone()), angles=actors.map(g=>g.rotation.y);
  const round=root;
  const joints=g=>[g.head,...g.arms,...g.elbows,...g.legs,...g.knees];
  const fromPose=actors.map(g=>joints(g).map(j=>j.quaternion.clone()));
  function tick(t){
    if(round!==root||tick!==active)return;
    const u=clamp((t-start)/690,0,1),f=u*u*(3-2*u);
    actors.forEach((g,k)=>{
      const [x,y,z,r]=poses[type][k];
      g.position.lerpVectors(origins[k],new T.Vector3(x,y,z),f);
      g.rotation.y=angles[k]+(r-angles[k])*f;
      const step=type==='walk'&&k===1?Math.sin(u*4*Math.PI)*Math.sin(u*Math.PI):0;
      const sit=type==='sit',hug=type==='hug',talk=type==='talk';
      const theta=(k?-1:1)*(hug?.19:talk?.105:0);
      g.head.rotation.set(theta,0,k?.068:-.027);
      g.head.rotation.y=(k?1:-1)*(talk?-.36:hug?.44:0);
      g.legs.forEach((l,j)=>{
        l.rotation.x=sit?-1.51:(j?1:-1)*step*.37;
        g.knees[j].rotation.x=sit?1.42:0;
      });
      g.arms.forEach((a,j)=>{
        const hand=type==='hand'&&j!==k;
        a.rotation.x=(hug?(k?-1.19:-.94):sit?-.58:hand?(k?.096:-.26):0);
        a.rotation.z=(j?1:-1)*(hand?(k?.21:.16):hug?.035:sit?-.05:.114);
        g.elbows[j].rotation.x=sit?-.68:hug?-.27:hand&&k?-1.27:-.18;
        g.elbows[j].rotation.z=hug?(j?-1:1)*(k?1.15:1.36):hand?0:(j?-.19:.19);
      });
      joints(g).forEach((joint,i)=>{
        const to=joint.quaternion.clone();
        joint.quaternion.slerpQuaternions(fromPose[k][i],to,f);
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
$('rooms').onclick=()=>menu('去哪里？',rooms.map((r,i)=>[r,()=>{state.room=i;build();cameraMode(false);note(['欢迎回家，瑞安。','辣椒只放一点点。','今天也辛苦啦。','热水准备好了。','书桌上还留着一封信。','一起坐着吹吹风吧。'][i])}]));
$('together').onclick=()=>menu('和知归一起',[
  ['牵手',()=>{move('hand');note('手给我，慢慢走。')}],
  ['抱抱',()=>{move('hug');note('今天想抱久一点。')}],
  ['一起坐下',()=>{if(![0,5].includes(state.room)){state.room=0;build()}move('sit');note('沙发上给你留了位置。')}],
  ['说说话',()=>{move('talk');note('宝宝，今天有什么想跟我分享的？')}]
]);
$('close').onclick=()=>picker.close();
$('light').onclick=()=>{state.night=!state.night;mood();chime()};
function cameraMode(value){
  close=value;yaw=close?.12:.62;pitch=close?.044:.44;zoom=1;
  $('view').setAttribute('aria-label',close?'远景':'近景');$('view').classList.toggle('near',close);
  $('place').hidden=close;
  note(close?'拖动旋转 · 双指缩放':'轻点地面走动 · 轻点人物互动');paint();
}
$('view').onclick=()=>cameraMode(!close);
$('center').onclick=()=>cameraMode(close);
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
  else {yaw=clamp(yaw-dx*.007,close?-1.1:-.09,1.59);pitch=clamp(pitch+dy*.006,close?-.04:.21,1.23)}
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
clock();setInterval(clock,60000);audioLabel();resize();build();cameraMode(true);
})();
