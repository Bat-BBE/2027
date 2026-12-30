const room=document.querySelector('#room'), ctx=room.getContext('2d');
const motion=document.querySelector('#motion');
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function syncMotion(){
 motion.textContent=paused?'▶':'Ⅱ';
 motion.ariaLabel=paused?'Хөдөлгөөн эхлүүлэх':'Хөдөлгөөн зогсоох';
}
syncMotion();
motion.onclick=()=>{paused=!paused;syncMotion()};

// Generate a shaded globe with turbulent cloud bands.
function globe(hue){
 const b=document.createElement('canvas'),d=b.getContext('2d'),r=400;
 b.width=b.height=2*r;
 const pixels=d.createImageData(800,800),a=pixels.data;
 const noise=Float32Array.from({length:65536},Math.random);
 function field(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,k=(i+256*j)&65535;
  return (noise[k]*(1-u)+noise[(k+1)&65535]*u)*(1-v)+(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)*v;
 }
 const palette=Array.from({length:256},(_,i)=>{
  d.fillStyle='hsl('+(hue+42-i*.25)+' 86% '+(5+i*.35)+'%)';
  d.fillRect(0,0,1,1);return d.getImageData(0,0,1,1).data
 });
 for(let j=0;j<800;j++)for(let i=0;i<800;i++){
  const x=i/r-1,y=j/r-1,z=Math.sqrt(1-x*x-y*y);
  if(!z)continue;
  const u=Math.atan2(x,z)*4+10,v=Math.asin(y)*6+10;
  let f=0;
  for(let s=1;s<=64;s*=2)f+=(field(u*s,v*s)-.5)/Math.pow(s,.7);
  const band=Math.sin(v*6+f*5+u*.6)+Math.sin(v*14+f*10)*.32;
  const light=Math.max(0,.48-.57*x-.81*y+.1*z);
  const color=palette[Math.min(255,Math.max(0,22+light*(123+band*31+f*84)+Math.pow(1-z,3)*170))|0];
  let p=(j*800+i)*4;
  for(let k=0;k<3;k++)a[p++]=color[k]+Math.random()*5;
  a[p]=255;
 }
 d.putImageData(pixels,0,0);return b
}
let sphere=globe(194);
function orbit(g,x,y,r,t,h){
 g.save();g.translate(x,y);g.rotate(-.32+.025*Math.sin(t));g.scale(r,r);
 const glow=g.createRadialGradient(0,0,.88,0,0,1.65);
 glow.addColorStop(0,'hsla('+h+',100%,67%,.65)');glow.addColorStop(1,'transparent');
 g.fillStyle=glow;g.fillRect(-2,-2,4,4);
 function rings(start){
  for(let i=0;i<38;i++){
   if(i>25&&i<29)continue;
   const a=1.2+i*.017;
   g.beginPath();g.ellipse(0,0,a,a*.204,0,start,start+Math.PI);
   g.strokeStyle='hsla('+(h+i)+',95%,'+(i%5?77:96)+'%,'+(.2+.5*Math.sin(i*1.7)**2)+')';
   g.lineWidth=i===22?.013:.004;g.stroke()
  }
 }
 rings(Math.PI);g.drawImage(sphere,-1,-1,2,2);rings(0);g.restore()
}
const stars=Array.from({length:850},()=>[Math.random(),Math.random(),Math.random()]);
let tx=0,ty=0,dx=0,dy=0,time=0,last=0,dirty=true;
window.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5});
window.addEventListener('resize',()=>dirty=true);
function render(now){
 requestAnimationFrame(render);
 if(!dirty&&(paused||document.body.classList.contains('playing')||now-last<30))return;
 if(!paused)time+=Math.min(50,now-last)/1000;
 last=now;dirty=false;
 dx+=(tx-dx)*.075;dy+=(ty-dy)*.075;
 const w=innerWidth,h=innerHeight,m=w<=h,s=Math.min(devicePixelRatio,1.6),g=ctx;
 if(room.width!==Math.round(w*s)||room.height!==Math.round(h*s)){room.width=Math.round(w*s);room.height=Math.round(h*s)}
 g.setTransform(s,0,0,s,0,0);
 const x=w*(m?.5:.714),y=h*(m?.31:.44),R=Math.min(w*(m?.57:.37),h*(m?.34:.61)),r=R*.425;
 function rect(a,b,c,d,color){g.fillStyle=color;g.fillRect(a,b,c,d)}
 function line(a,b,c,d,color,size=1){g.strokeStyle=color;g.lineWidth=size;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
 function arc(a,b,A,B,color,size,start=0,end=7){
  g.beginPath();g.ellipse(a,b,A,B,0,start,end);g.lineWidth=size;g.strokeStyle=color;g.stroke()
 }
 let sky=g.createRadialGradient(x,y+R*.66,0,x,y,R*1.27);
 ['#ffb691','#9357ad','#233883','#081432','#020615'].forEach((v,i)=>sky.addColorStop([0,.22,.46,.72,1][i],v));
 rect(0,0,w,h,sky);
 for(const [a,b,k] of stars){
  let X=a*w-dx*k*22,Y=b*h-dy*k*22,L=k**6*2+.6;
  g.globalAlpha=.6+.35*Math.sin(time*2+a*500);
  rect(X,Y,L,L,'white');
  if(k>.98){rect(X-4,Y+1,11,.7,'white');rect(X+1,Y-4,.7,11,'white')}
 }
 g.globalAlpha=1;
 const X=x-dx*55,Y=y-dy*40;
 // Recessed viewport and illuminated metal ribs
 for(const [radius,width,color] of [[1.95,2,'#060c1b'],[.99,.11,'#152944'],[.96,.07,'#080f23'],[.926,.008,'#648dbc'],[.918,.009,'#14234e'],[.909,.004,'#adfaff']]){
  arc(X,Y,R*radius,R*radius,color,R*width)
 }
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48;
  arc(X,Y,R*.977,R*.977,i%12?'#385378':'#bffaff',R*.02,a,a+.004);
  if(i%12===1)arc(X,Y,R*.945,R*.945,'#70eaff',R*.009,a,a+.38)
 }
 const floor=y+R*.64;
 // Distant ridges
 for(let j=0;j<3;j++){
  g.fillStyle=['#4d417b','#272b59','#101934'][j];g.beginPath();
  for(let i=-100;i<=100;i++){
   let a=i/100;
   g.lineTo(X+a*R*.78,floor-R*(.06+.23*Math.abs(a)+.04*Math.cos(i*.17+j*2)+.025*Math.sin(i*.65)+.014*Math.sin(i*4)-j*.06))
  }
  g.lineTo(X+R,floor);g.lineTo(X-R,floor);g.fill()
 }
 const ground=g.createLinearGradient(0,floor,0,h);
 ground.addColorStop(0,'#253768');ground.addColorStop(.3,'#101f3c');ground.addColorStop(1,'#020714');
 rect(0,floor,w,h-floor,ground);
 for(let i=-20;i<=20;i++)line(X+i*R*.08,floor,X+i*R*.46,h,'#649be944');
 for(let i=0;i<12;i++){const b=floor+(h-floor)*(i/12)**2;line(0,b,w,b,'#7caaff33')}
 const px=x-dx*27,py=y-dy*20+Math.sin(time*1.3)*8;
 const base=floor+R*.15;
 for(let i=0;i<26;i++){
  const a=.55-i*.009;
  arc(X,base-i*R*.004,R*a,R*a*.19,[1,12,24].includes(i)?'#8dfaff':i<14?'#071025':'#304775',R*.009)
 }
 let beam=g.createLinearGradient(0,base-R*.53,0,base);
 beam.addColorStop(0,'transparent');beam.addColorStop(1,'#56eaff66');
 rect(X-R*.22,base-R*.6,R*.44,R*.51,beam);
 orbit(g,px,py,r,time,194);
 for(let i=0;i<4;i++){
  let a=time*.32+i*1.57;
  const A=px+Math.cos(a)*r*1.53,B=py+Math.sin(a)*r*1.16;
  if(i===2)g.drawImage(sphere,A-r*.11,B-r*.11,r*.22,r*.22);
  else {g.shadowBlur=12;g.shadowColor='white';arc(A,B,2,2,'white',3);g.shadowBlur=0}
 }
 const fade=m?g.createLinearGradient(0,h*.43,0,h*.61):g.createLinearGradient(0,0,w*.62,0);
 fade.addColorStop(0,m?'transparent':'#030817');fade.addColorStop(.55,m?'#030817aa':'#030817ed');fade.addColorStop(1,m?'#030817':'transparent');
 rect(0,0,w,h,fade)
}
requestAnimationFrame(render);
