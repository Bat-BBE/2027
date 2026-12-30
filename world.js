const T=THREE, $=s=>document.querySelector(s), canvas=$('#space');
let renderer;
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
}catch(error){
 location.replace('fallback.html');
 throw error
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.08,200);
scene.background=new T.Color(0x05060a);
const V=(x,y,z)=>new T.Vector3(x,y,z);
function put(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
const group=(...args)=>put(args[0],new T.Group(),...args.slice(1));
const metal=(color,m=.25,r=.42)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r});
const lit=color=>new T.MeshBasicMaterial({color});
const navy=metal(0x22262b),dark=metal(0x0a0b0e),white=metal(0xf2f6ff,.12),trim=metal(0x7fa1be),accent=metal(0xff7243);
const ice=lit(0xff5929),gold=lit(0xffb272),light=lit(0xffffff);
function mesh(p,geo,mat,...xyz){return put(p,new T.Mesh(geo,mat),...xyz)}
const unit=new T.SphereGeometry(1,48,32),cube=new T.BoxGeometry();
function ball(p,mat,x,y,z,a,b=a,c=a){
 const o=mesh(p,unit,mat,x,y,z);o.scale.set(a,b,c);return o
}
function box(p,mat,x,y,z,a,b,c){
 const o=mesh(p,cube,mat,x,y,z);o.scale.set(a,b,c);return o
}
function cyl(p,mat,x,y,z,a,b,h){return mesh(p,new T.CylinderGeometry(a,b,h,64),mat,x,y,z)}
function ring(p,mat,x,y,z,r,w,flat=true){
 const o=mesh(p,new T.TorusGeometry(r,w,10,128),mat,x,y,z);
 if(flat)o.rotation.x=Math.PI/2;return o
}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
const haze=texture(128,128,g=>{
 const grad=g.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'white');grad.addColorStop(.3,'#ffffff66');grad.addColorStop(1,'#ffffff00');
 g.fillStyle=grad;g.fillRect(0,0,128,128)
});
function glow(p,x,y,z,size,color,opacity=.55){
 const obj=put(p,new T.Sprite(new T.SpriteMaterial({map:haze,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);
 obj.scale.setScalar(size);return obj
}
scene.add(new T.HemisphereLight(0xe0ebff,0x555968,1.08));
put(scene,new T.DirectionalLight(0xe5f0ff,1.93),-5,8,5);
put(scene,new T.DirectionalLight(0xff4a0c,8),4,3,-4);
put(scene,new T.PointLight(0xa1b3cf,3,8),0,1,2.8);
const sky=group(scene);
const dots=[];
for(let i=0;i<5900;i++)dots.push(...V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(48+Math.random()*40).toArray());
const starGeo=new T.BufferGeometry();
starGeo.setAttribute('position',new T.Float32BufferAttribute(dots,3));
sky.add(new T.Points(starGeo,new T.PointsMaterial({color:0xe2faff,size:.115,map:haze,transparent:true,depthWrite:false})));
for(let i=0;i<24;i++){
 const a=i*2.4;
 glow(sky,38*Math.cos(a),8+8*Math.cos(3*a),38*Math.sin(a),32,i%2?0x183148:0x762a15,.42)
}
function planet(parent,x,y,z,r,colors){
 const body=group(parent,x,y,z);body.rotation.z=.31;
 const map=texture(1536,768,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let j=0;j<1300;j++){
   const v=Math.random()*h;
   g.strokeStyle=Math.random()<.5?'#fff3d925':'#30165e20';g.lineWidth=Math.random()**4*13+1;g.beginPath();
   for(let i=0;i<=w;i+=6){
    const a=i/w*2*Math.PI;
    g.lineTo(i,v+9*Math.sin(a*2+v*.02)+4*Math.cos(a*7+v*.05)+2*Math.sin(a*17+v*.06))
   }g.stroke()
  }
 });
 const orb=ball(body,new T.MeshStandardMaterial({map,roughness:1}),0,0,0,r);
 const belts=group(body);belts.rotation.x=.17;
 for(const [a,b,opacity] of [[1.23,1.32,.26],[1.34,1.49,.66],[1.51,1.54,.8],[1.59,1.85,.32],[1.89,1.91,.7]]){
  const mat=new T.MeshBasicMaterial({color:colors[1],side:T.DoubleSide,transparent:true,opacity,depthWrite:false});
  mesh(belts,new T.RingGeometry(a*r,b*r,160),mat).rotation.x=Math.PI/2
 }
 glow(body,0,0,-r,5*r,colors[2],.8);return orb
}
const giant=planet(sky,4.8,5.4,-19,5.7,['#fff7ce','#ffb67b','#f05821','#5b2320','#1a1747']);
ball(sky,trim,-6,6,-20,1.2);
const station=group(scene);
cyl(station,navy,0,-.51,0,13,13,.5);
for(let i=0;i<32;i++){
 const arm=group(station);arm.rotation.y=i*Math.PI/16;
 box(arm,dark,0,-.25,7,.045,.022,12);
 box(arm,ice,0,-.23,8,.038,.018,3);
 if(i%4===2){
  box(arm,navy,0,4.6,11,.68,10,.68);
  box(arm,ice,0,5.6,10.64,.06,5,.06);
  box(arm,trim,0,1,11,1.1,2,1)
 }
}
for(const y of [-.22,1,8.5,9.1]){
 ring(station,dark,0,y,0,11,.24);ring(station,ice,0,y+.1,0,10.78,.032)
}
for(const radius of [2.9,4,7.4,9.8])ring(station,trim,0,-.24,0,radius,.035);
for(const [radius,width,mat] of [[7.4,.48,navy],[6.92,.08,ice],[7.91,.06,trim],[6.78,.018,light]]){
 ring(station,mat,0,2,-9,radius,width,false)
}
function podium(x,z,r){
 const p=group(scene,x,0,z);
 cyl(p,dark,0,-.13,0,r*.95,r,.25);
 ring(p,ice,0,-.06,0,r*.97,.035);
 cyl(p,navy,0,.01,0,r*.91,r*.95,.08);
 ring(p,trim,0,.05,0,r*.88,.035);
 ring(p,ice,0,.06,0,r*.74,.014);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;
  box(p,i%6?trim:gold,r*.81*Math.sin(a),.06,r*.81*Math.cos(a),.03,.02,.13).rotation.y=a
 }
 return p
}
podium(0,0,2.55);
﻿const hero=group(scene,0,.07,0),head=group(hero,0,3.18,0);
const graphite=metal(0x30343b,.46,.43),ceramic=metal(0xbfc1bb,.36,.32);
const rubber=metal(0x121315,.08,.67),chrome=metal(0x9a9ea4,.6,.24);
function shell(p,m,x,y,z,profile,depth=1){
 const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),56);
 const obj=mesh(p,g,m,x,y,z);obj.scale.z=depth;return obj
}
function pipe(p,m,pts,r){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),36,r,10,false),m)
}
function label(p,x,y,z,w,h,title,sub){
 const map=texture(512,160,g=>{
  g.fillStyle='#edece4';g.font='900 90px Arial';g.fillText(title,6,87,490);
  g.font='bold 40px monospace';g.fillText(sub,8,147,490)
 });
 return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z)
}
// Pressure suit with separate thermal liner, chest plates and articulated joints
box(hero,graphite,0,2.27,-.32,.92,1.13,.43);
shell(hero,rubber,0,0,0,[[0,1.35],[.34,1.36],[.415,1.51],[.37,1.93],[.49,2.38],[.49,2.56],[.31,2.76],[0,2.76]],.78);
shell(hero,graphite,0,0,0,[[.38,1.96],[.43,2],[.51,2.41],[.48,2.59],[.31,2.72]],.84);
for(let i=0;i<7;i++)ring(hero,i===0?chrome:rubber,0,1.63+i*.05,0,.383,.024).scale.y=.79;
cyl(hero,rubber,0,2.76,0,.353,.39,.19);
for(let i=0;i<4;i++)ring(hero,[chrome,rubber,accent,chrome][i],0,2.69+i*.046,0,.37,.023);
box(hero,navy,0,2.28,.385,.51,.35,.12);
box(hero,rubber,0,2.28,.451,.46,.31,.02);
label(hero,0,2.32,.466,.394,.13,'ERA / 27','ORBITAL SYSTEMS');
for(let i=0;i<9;i++)box(hero,i<3?ice:graphite,i*.044-.175,2.183,.467,.028,.013,.01);
for(const s of [-1,1]){
 const leg=group(hero,s*.212,1.54,0);
 leg.rotation.z=s*.062;leg.rotation.x=s*.08;
 shell(leg,graphite,0,0,0,[[.12,-1.33],[.156,-1.16],[.176,-.92],[.14,-.76],[.16,-.58],[.201,-.3],[.214,-.08],[.14,.04]],1.1);
 for(let i=0;i<5;i++)ring(leg,rubber,0,-.78+i*.044,0,.153,.019);
 ball(leg,navy,0,-.685,.128,.141,.19,.095);
 box(leg,chrome,0,-.68,.22,.14,.024,.012);
 cyl(leg,rubber,0,-.32,0,.208,.205,.114);
 box(leg,navy,s*.115,-.32,.164,.16,.21,.07);
 for(let i=0;i<3;i++)ring(leg,i===1?accent:rubber,0,-1.18+i*.053,0,.161,.029);
 ball(leg,rubber,0,-1.39,.065,.183,.138,.295);
 box(leg,navy,0,-1.47,.063,.337,.087,.5);
 const arm=group(hero,s*.514,2.51,0);
 arm.rotation.z=s*.165;arm.rotation.x=-.095;
 ball(arm,graphite,0,-.12,0,.195,.29,.214);
 shell(arm,graphite,0,0,0,[[.099,-1.01],[.14,-.74],[.124,-.59],[.15,-.45],[.172,-.26],[.163,-.13]],1.09);
 ball(arm,ceramic,0,0,0,.204,.172,.222);
 cyl(arm,accent,0,-.2,0,.193,.189,.069);
 for(let i=0;i<6;i++)ring(arm,rubber,0,-.64+i*.035,0,.137,.016);
 cyl(arm,chrome,0,-.93,0,.128,.121,.07);
 ball(arm,rubber,0,-1.096,.02,.113,.173,.125);
 for(let i=0;i<4;i++)ball(arm,rubber,0,-1.22,.109-i*.054,.065,.104,.034);
 box(hero,rubber,s*.38,2.355,.256,.122,.588,.086).rotation.z=-s*.17;
 for(let i=0;i<3;i++)box(hero,chrome,s*.37,2.35+i*.042,.308,.105,.019,.022);
 pipe(hero,rubber,[[s*.21,2.12,.386],[s*.36,1.88,.41],[s*.46,1.73,.19],[s*.37,1.57,.065]],.041);
 ball(hero,chrome,s*.21,2.12,.403,.068);
 cyl(hero,navy,0,1.56,0,.425,.421,.134).scale.z=.83;
 box(hero,trim,s*.31,1.563,.257,.118,.099,.05)
}
box(hero,chrome,0,1.56,.348,.184,.115,.045);
// Curved smoked glass. Reflections follow camera direction in world space.
const visor=new T.ShaderMaterial({
 uniforms:{tone:{value:new T.Color(0xff5019)}},
 vertexShader:`varying vec3 N;varying vec3 P;
 void main(){
  N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
  P=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
 fragmentShader:`varying vec3 N; varying vec3 P;uniform vec3 tone;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P),r=reflect(-v,n);
  float edge=pow(1.-max(dot(n,v),0.),3.);
  float horizon=abs(r.y+.17+.14*r.x);
  float sun=length(r- normalize(vec3(-.68,.08,.7)));
  vec3 c=vec3(.004,.006,.01)+vec3(.09,.13,.18)*pow(max(r.y,0.),3.);
  c+=tone*(.38*exp(-horizon*8.)+1.4*exp(-horizon*140.));
  c+=tone*(.16/(sun+.14)+2.*exp(-abs(sun-.43)*60.));
  c+=vec3(1.,.79,.47)*2.*exp(-sun*11.);
  c+=vec3(.92,.94,1.)*smoothstep(.985,.995,dot(r,normalize(vec3(.68,.57,.35))))*.65;
  c+=edge*vec3(.67,.78,.85);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
});
ball(head,graphite,0,0,0,.465,.482,.47);
ball(head,rubber,0,.002,.137,.464,.424,.436);
ball(head,chrome,0,.003,.167,.455,.411,.428);
ball(head,visor,0,.004,.188,.449,.393,.425);
for(const s of [-1,1]){
 for(const [x,r,m] of [[.423,.227,rubber],[.471,.196,chrome],[.489,.165,graphite],[.506,.119,accent],[.516,.095,navy]]){
  cyl(head,m,x*s,-.008,0,r,r,.04).rotation.z=Math.PI/2
 }
 for(let i=0;i<8;i++)ball(head,trim,s*.496,.176*Math.sin(i*Math.PI/4),.176*Math.cos(i*Math.PI/4),.014);
 pipe(head,rubber,[[s*.39,-.13,.18],[s*.49,-.31,.17],[s*.45,-.48,-.28],[s*.31,-.6,-.35]],.034)
}
const eclipse=group(scene,0,2.36,-7);
const corona=texture(1024,1024,(g,w,h)=>{
 const grad=g.createRadialGradient(512,512,0,512,512,512);
 for(const [k,c] of [[0,'#00000000'],[.487,'#ff390000'],[.5,'#fffbe0'],[.507,'#ffbb77'],[.53,'#ff4900cc'],[.65,'#ff2e0060'],[1,'#ff360000']])grad.addColorStop(k,c);
 g.fillStyle=grad;g.fillRect(0,0,w,h)
});
mesh(eclipse,new T.PlaneGeometry(13,13),new T.MeshBasicMaterial({map:corona,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,0,.03);
mesh(eclipse,new T.CircleGeometry(3.24,160),lit(0x08090e));
glow(eclipse,-2.73,1.76,.12,4,0xff4210,1);
glow(eclipse,-2.73,1.76,.14,1.1,0xffc976,1);

const garden=group(scene,-3.8,0,-3.3),launch=group(scene,4,0,-3.4),vault=group(scene,3.8,0,3);
for(const p of [garden,launch,vault])podium(p.position.x,p.position.z,1.65);
const tree=group(garden,0,1.51,0);
mesh(tree,new T.IcosahedronGeometry(.73,1),chrome);
mesh(tree,new T.IcosahedronGeometry(.756,1),new T.MeshBasicMaterial({wireframe:true,color:0xff7b43}));
for(let i=0;i<4;i++){
 const track=ring(tree,i===1?ice:trim,0,0,0,1+i*.121,.011);
 track.rotation.set(i*.71,.5+i*.82,.4);
 const point=ball(track,gold,1+i*.121,0,0,.045);
 glow(point,0,0,0,.53,0xff7730)
}
const rocket=group(launch,0,.12,0);
shell(rocket,ceramic,0,0,0,[[.32,.37],[.34,.56],[.34,2.35],[.32,2.58],[.265,2.8],[.12,3.08],[.001,3.2]]);
cyl(rocket,graphite,0,.32,0,.318,.39,.24);
for(let i=0;i<4;i++){
 const booster=group(rocket);booster.rotation.y=i*Math.PI/2;
 cyl(booster,rubber,.18,.123,0,.09,.128,.205);
 box(booster,graphite,.356,.65,0,.19,.77,.045).rotation.z=-.28;
 cyl(rocket,[accent,navy,trim,graphite][i],0,[.63,1.09,2.11,2.36][i],0,.346,.346,[.08,.05,.02,.155][i])
}
label(rocket,0,1.64,.35,.42,.171,'ERA','LAUNCH   027');
rocket.rotation.y=.2;
const flame=glow(rocket,0,0,0,2.6,0xff9241,1);
const letter=group(vault,0,1.5,0);
cyl(letter,graphite,0,0,0,.568,.568,1.5);
for(const sign of [-1,1]){
 cyl(letter,ceramic,0,sign*.745,0,.592,.592,.197);
 ring(letter,ice,0,sign*.59,0,.57,.026);
 for(let i=0;i<4;i++)ring(letter,navy,0,sign*(.43+i*.032),0,.57,.013)
}
label(letter,0,0,.584,.74,.23,'31.12.27','TIME CAPSULE');
letter.rotation.z=-.23;
const gifts=group(scene,-3.8,0,3.3);
podium(-3.8,3.3,1.65);
const globe=group(gifts,0,1.65,0),trophy=group(gifts),books=group(gifts);
planet(globe,0,0,0,.84,['#f0fff2','#74fff3','#229bd6','#233097']);
cyl(trophy,navy,0,.25,0,.46,.58,.36);
cyl(trophy,gold,0,.88,0,.14,.15,1);
cyl(trophy,gold,0,1.8,0,.72,.19,1.1);
for(const s of [-1,1])ring(trophy,gold,s*.59,1.9,0,.37,.08,false);
for(let i=0;i<5;i++){
 const book=group(books,0,.32+i*.38,0);book.rotation.y=i*.38;
 box(book,white,0,0,0,1.59,.29,1.1);
 for(const s of [-1,1])box(book,[accent,navy,trim][i%3],0,.16*s,0,1.7,.055,1.16)
}
function customize(color,hat,dream){
 accent.color.set(color);
 visor.uniforms.tone.value.set([0xff4c0b,0x58aaff,0xffc449][hat]);
 eclipse.visible=stage===0;station.visible=stage!==0;sky.children.forEach(o=>{if(o.isGroup||o.isMesh)o.visible=stage!==0});
 globe.visible=dream===0;trophy.visible=dream===1;books.visible=dream===2
}
const sparks=[];
for(let i=0;i<5;i++){
 const star=mesh(scene,new T.OctahedronGeometry(.26),gold);
 glow(star,0,0,0,1.65,0xffb128);
 sparks.push(star)
}
const focus=V(0,2.77,0),target=focus.clone();
let distance=4.3,goal=3,yaw=.24,pitch=.08,angle=0,tilt=.08,spin=0,drag,elapsed=0,flight=-10;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function visit(point,d=7.4,a=0){
 target.copy(point);goal=d;angle=a;spin=0;tilt=stage===0?-.028:.08;
}
const pointer=new T.Vector2(),drift=new T.Vector2();
function center(){spin=0;tilt=stage===0?-.028:.08;pointer.set(0,0)}
canvas.onpointerleave=()=>pointer.set(0,0)
$('#reset').onclick=center;
function motionIcon(){
 $('#motion').textContent=paused?'▶':'Ⅱ';
 $('#motion').ariaLabel=paused?'Хөдөлгөөн эхлүүлэх':'Хөдөлгөөн зогсоох'
}
motionIcon();
$('#motion').onclick=()=>{paused=!paused;motionIcon()};
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,spin,tilt}
};
canvas.onpointermove=e=>{
 if(!drag){
  if(stage===0&&e.pointerType==='mouse')pointer.set((e.clientX/innerWidth-.5)*.16,(e.clientY/innerHeight-.5)*.09);
  return
 }
 spin=drag.spin+(drag.x-e.clientX)*.008;
 tilt=T.MathUtils.clamp(drag.tilt+(e.clientY-drag.y)*.006,stage===0?-.13:.025,.65)
};
canvas.onpointercancel=()=>drag=null;
const ray=new T.Raycaster();
canvas.onpointerup=e=>{
 const click=drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9;
 drag=null;if(!click)return;
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
 const hit=ray.intersectObjects(sparks.filter(s=>s.visible),false)[0];
 if(hit)collect(hit.object);
 else if(stage===7)tourHit();
 else if(stage===0&&ray.intersectObject(hero,true).length)go(1);
 else if(stage===3&&ray.intersectObject(rocket,true).length)launchRocket()
};
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
 renderer.setSize(innerWidth,innerHeight,false)
}
resize();addEventListener('resize',resize);
function frame(cam,w,h,offsetX,offsetY,d,azimuth,elevation,point){
 cam.setViewOffset(w,h,-w*offsetX,-h*offsetY,w,h);
 cam.position.set(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation)).multiplyScalar(d).add(point);
 cam.lookAt(point)
}
let lastFrame=0;
function animate(now){
 requestAnimationFrame(animate);
 if(now-lastFrame<16)return;
 const dt=Math.min(.05,(now-lastFrame)*.001);lastFrame=now;
 if(!paused)elapsed+=dt;
 const t=elapsed,k=paused?1:1-Math.exp(-dt*5);
 focus.lerp(target,k);distance+=(goal-distance)*k;yaw+=(angle+spin-yaw)*k;pitch+=(tilt-pitch)*k;
 if(stage!==0||paused)pointer.set(0,0);
 drift.lerp(pointer,k);
 const mobile=innerWidth<=innerHeight;
 const scale=mobile?Math.max(1.7,.97*innerHeight/innerWidth):Math.max(1,1.35*innerHeight/innerWidth);
 camera.fov=2*Math.atan(Math.tan(Math.PI/9)*scale)*180/Math.PI;
 frame(camera,innerWidth,innerHeight,mobile?0:.2,mobile?-.225:0,distance, yaw+drift.x+(stage===0?.025*Math.sin(t*.45):0),pitch+drift.y,focus);
 head.rotation.y=-.32+Math.sin(t*.61)*.095;
 head.rotation.z=.032*Math.sin(t*.7);
 head.position.y=3.18+.009*Math.sin(t*1.45);
 giant.rotation.y=t*.023;sky.rotation.y=.035*Math.sin(t*.14);
 letter.position.y=1.5+.14*Math.sin(t*1.5);letter.rotation.y=Math.sin(t)*.28;
 globe.rotation.y=t*.4;tree.rotation.y=t*.24;tree.rotation.x=.32*Math.sin(t*.45);
 const rise=performance.now()-flight;
 flame.visible=flight>0&&rise<1400;
 rocket.position.y=.12+(flame.visible&&!paused?Math.pow(rise/480,2):0);
 sparks.forEach((s,i)=>{
  const a=i*2*Math.PI/5+.3*t;
  s.position.set(1.82*Math.sin(a),2.05+1.69*Math.cos(a),.76+.35*Math.cos(a));
  s.rotation.y=.55*Math.sin(t+i)
 });
 renderer.render(scene,camera);
 if(exportFrame)exportFrame()
}
