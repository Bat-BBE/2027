const panel=$('#panel'),colors=['#ff521e','#3eced1','#a77aff','#ffcb50'];
const challenges=['Нар мандахыг уулнаас харах','Анх удаа ганцаараа аялах','Шинэ хэлээр нэг дуу сурч дуулах','Хуучин найзтайгаа аялалд гарах','Өөрийн бүтээлээ олон нийтэд үзүүлэх'];
const titles=['Аялагч','Манлайлагч','Судлаач'];
const data={name:'',self:'',color:0,hat:0,dream:0,wish:'',memory:'',task:-1};
let draft='';
let stage=0,visitor=false,exportFrame=null,launchTimer;
const home=V(0,1.88,0);
const online=/^https?:$/.test(location.protocol);
const safe=value=>String(value).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function show(html){
 panel.innerHTML=html;panel.scrollTop=0;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  panel.animate?.([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'})
}
function button(id,text,primary=false){
 return '<button id="'+id+'" class="'+(primary?'primary':'')+'">'+text+'</button>'
}
function field(key,label,limit){
 return '<input id="'+key+'" aria-label="'+label+'" placeholder="'+label+'" maxlength="'+limit+'" value="'+safe(data[key])+'" required>'
}
function options(key,names){
 return '<div class="row">'+names.map((name,i)=>'<button type="button" data-key="'+key+'" data-id="'+i+'" aria-label="'+name+'" aria-pressed="'+(data[key]===i)+'" '+(key==='color'?'class="swatch" style="background:'+colors[i]+'"':'')+'>'+(key==='color'?'':name)+'</button>').join('')+'</div>'
}
function step(title,content,action='Дараагийнх'){
 show('<div class="progress"><small>0'+stage+' / 06</small>'+Array.from({length:6},(_,i)=>'<i class="'+(i<stage?'on':'')+'"></i>').join('')+'</div><h2>'+title+'</h2><form>'+content+'<div class="row"><button type="button" id="back" aria-label="Буцах">←</button>'+button('next',action,true)+'</div></form>');
 $('#back').onclick=()=>go(stage-1);
 panel.querySelectorAll('input').forEach(input=>input.oninput=()=>{input.setCustomValidity('');data[input.id]=input.value});
 panel.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
  data[b.dataset.key]=+b.dataset.id;
  for(const item of b.parentNode.children)item.setAttribute('aria-pressed',item===b);
  refresh()
 });
 $('form').onsubmit=e=>{
  e.preventDefault();
  for(const input of panel.querySelectorAll('input')){
   if(!input.value.trim()){input.setCustomValidity('Энд бичээрэй');input.reportValidity();return}
   data[input.id]=input.value.trim()
  }
  if(stage===3&&data.task<0)return launchRocket();
  if(stage===6&&$('#letter').value.trim()){
   try{localStorage.setItem('future-note-2027', $('#letter').value.trim())}
   catch{if(!confirm('Захидлыг хадгалж чадсангүй. Хадгалалгүй үргэлжлүүлэх үү?'))return}
  }
  go(stage+1)
 }
}
function refresh(){customize(colors[data.color],data.hat,data.dream)}
function readNote(){
 try{return localStorage.getItem('future-note-2027')||''}catch{return ''}
}
function go(n){
 clearTimeout(launchTimer);stage=n;document.body.dataset.stage=n;
 $('#status').textContent=['ORBIT  /  2027','МИНИЙ ДҮР','МӨРӨӨДӨЛ','АДАЛ ЯВДАЛ','ДУРСАМЖ','ДОХИО','ЗАХИДАЛ','МИНИЙ 2027'][n];
 sparks.forEach(s=>s.visible=n===5);
 gifts.visible=n>=2;tree.visible=n>=4;letter.visible=n>=6;
 refresh();
 switch(n){
 case 0:
  visit(V(0,2.69,0),3.06,.075);
  show('<div class="tag">ИРЭЭДҮЙН БИ</div><h1>2027</h1><p><b>Жилийн дараа чи хэн байх вэ?</b><br>Дүрээ бүтээж, зорилгоо тодорхойлоод<br>ирээдүйн өөртөө захидал үлдээ.</p>'+button('start','Эхлэх',true)+(readNote()?'<aside id="note"></aside>':''));
  $('#start').onclick=()=>go(1);
  if($('#note'))$('#note').textContent=new Date()>=new Date(2027,11,31)?'Өөртөө бичсэн захидал • '+readNote():'Захидал 2027.12.31-нд энэ хөтөч дээр нээгдэнэ.';
  break;
 case 1:
  visit(V(0,2.47,0),4.32,.32);
  step('Өөрийгөө бүтээ',field('name','Нэр эсвэл хоч',16)+field('self','Өөрийгөө нэг өгүүлбэрээр',32)+'<label>Хувцасны өнгө</label>'+options('color',['Улбар шар','Оюу','Нил ягаан','Алтлаг'])+'<label>Дуулганы шил</label>'+options('hat',['Зэс','Мөс','Алт']));
  break;
 case 2:
  visit(V(-3.8,1.45,3.3),6.6,-.35);
  step('Юунд хүрмээр байна?',options('dream',['Аялал','Амжилт','Мэдлэг'])+field('wish','Энэ жил би заавал…',40));
  break;
 case 3:
  visit(V(4,1.65,-3.4),6.8,.48);
  step(data.task<0?'Тав тухын бүсээсээ гар':'2027 оны сорилт',data.task<0?'<p>Пуужингаа хөөргөж, энэ жилийн сорилтоо нээ.</p>':'<p>'+challenges[data.task]+'</p>',data.task<0?'Хөөргөх':'Хүлээж авъя');
  break;
 case 4:
  visit(V(-3.8,1.5,-3.3),6.7,-.42);
  step('Хадгалж үлдэх мөч','<p>2026 оны нэг мөчийг давтаж болох бол алийг нь сонгох вэ?</p>'+field('memory','Нэг сайхан мөч…',40));
  break;
 case 5:
  visit(home,8.45);
  step('Дохио хүлээн авах','<p>Дүрийг тойрох таван талстыг дарж дохиог нэгтгэ.</p><small id="count">0 / 5</small>','Шууд нэгтгэх');
  break;
 case 6:
  visit(V(3.8,1.5,3),5.8,.3);
  step('Өөртөө бичих захидал','<textarea id="letter" maxlength="900" rows="3" placeholder="2027 оны сүүлчийн өдөр үүнийг уншихдаа…" aria-label="Захидал"></textarea><aside>Алгасаж болно. Захидал зөвхөн энэ хөтөч дээр 2027.12.31-нд нээгдэнэ.  '+(readNote()?'Шинээр бичвэл өмнөх захидал солигдоно.':'')+' Хөтчийн өгөгдлийг устгавал захидал арилна.</aside>','Миний 2027');
  $('#letter').value=draft;$('#letter').oninput=e=>draft=e.target.value;
  break;
 case 7:
  visit(home,7.8,0);result();break
 }
}
function launchRocket(){
 if(data.task>=0||$('#next').disabled)return;
 flight=performance.now();$('#next').disabled=true;$('#next').textContent='Хөөрч байна…';
 launchTimer=setTimeout(()=>{data.task=Math.floor(Math.random()*challenges.length);go(3)},paused?120:1400)
}
function collect(star){
 star.visible=false;
 const left=sparks.filter(o=>o.visible).length;
 $('#count').textContent=(5-left)+' / 5';
 if(!left)go(6)
}
function result(){
 const name=safe(data.name);
 show('<small>'+titles[data.dream].toUpperCase()+' • 2027</small><h2>'+name+'</h2><p>'+safe(data.self)+'</p><aside>Мөрөөдөл • '+safe(data.wish)+'<br>Сорилт • '+challenges[data.task]+'<br>Дурсамж • '+safe(data.memory)+'</aside><div class="row">'+button('share','Хуваалцах',true)+button('photo','Story татах')+button('movie','6 сек видео')+(online?button('visit','Холбоос + QR'):'')+'</div><div id="feedback" role="status"></div><div class="row">'+(visitor?'':button('edit','Засах'))+button('tour','3D аялал')+button('again',visitor?'Өөрийн ертөнцийг бүтээх':'Шинээр эхлэх')+'</div>');
 if(!visitor)$('#edit').onclick=()=>go(1);
 $('#tour').onclick=()=>tour(0);
 $('#again').onclick=()=>{if(!visitor&&!confirm('Шинээр эхэлбэл энэ дүр, хариултууд арилна. Эхлэх үү?'))return;location.hash='';location.reload()};
 $('#photo').onclick=()=>picture(false);
 $('#share').onclick=()=>picture(true);
 $('#movie').onclick=record;
 if(online)$('#visit').onclick=link
}
function link(){
 const url=location.href.split('#')[0]+'#v1='+btoa(Array.from(new TextEncoder().encode(JSON.stringify(data)),n=>String.fromCharCode(n)).join(''));
 const qr=new QRCode(-1,1);qr.addData(url);
 $('#feedback').innerHTML='<aside>Нэр, мөрөөдөл, дурсамж холбоост багтана. Захидал орохгүй. Найзад чинь энэ сайт нээлттэй байх шаардлагатай.</aside><input readonly aria-label="Зочлох холбоос">'+button('copy','Хуулах')+'<canvas id="qr"></canvas>';
 const input=$('#feedback input');input.value=url;
 $('#copy').onclick=async()=>{
  input.select();
  try{await navigator.clipboard.writeText(url);$('#copy').textContent='Хууллаа'}catch{$('#copy').textContent='Холбоосыг сонголоо'}
 };
 try{qr.make()}catch{$('#qr').remove();return}
 const c=$('#qr'),g=c.getContext('2d'),size=qr.getModuleCount();
 c.width=c.height=(size+8)*5;
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(qr.isDark(i,j))g.fillRect((j+4)*5,(i+4)*5,5,5);
 c.scrollIntoView({block:'nearest'})
}
function tourHit(){
 if(exportFrame)return;
 const objects=[gifts,rocket,tree,hero];
 const hit=ray.intersectObjects(objects,true).find(hit=>hit.object.isMesh);
 if(!hit)return;
 let obj=hit.object;
 while(obj&&!objects.includes(obj))obj=obj.parent;
 if(obj)tour(objects.indexOf(obj))
}
function tour(i){
 const stops=[
  ['Миний мөрөөдөл',data.wish,V(-3.8,1.45,3.3),-.35],
  ['Миний сорилт',challenges[data.task],V(4,1.65,-3.4),.48],
  ['Миний дурсамж',data.memory,V(-3.8,1.5,-3.3),-.42],
  [data.name,data.self,home,0]
 ];
 const [title,text,point,angle]=stops[i];
 visit(point,i===3?7.4:6.8,angle);
 show('<small>0'+(i+1)+' / 04</small><h2>'+safe(title)+'</h2><p>'+safe(text)+'</p><div class="row">'+button('return','Дуусгах')+button('forward',i===3?'Миний 2027':'Цааш',true)+'</div>');
 $('#forward').onclick=()=>i===3?go(7):tour(i+1);
 $('#return').onclick=()=>go(7)
}
const story=document.createElement('canvas'),g=story.getContext('2d');
story.width=720;story.height=1280;
const lens=new T.PerspectiveCamera(40,1,.08,200);
let studio;
function drawStory(a=0){
 frame(lens,720,1280,0,-.085,10.1,a,.1,home);
 if(!studio){
  try{studio=new T.WebGLRenderer({antialias:true})}catch{throw new Error('WebGL unavailable')}
  studio.setSize(720,1280,false)
 }
 studio.render(scene,lens);
 g.drawImage(studio.domElement,0,0);
 const shade=g.createLinearGradient(0,0,0,1280);
 for(const [f,color] of [[0,'#060709fc'],[.28,'#06070900'],[.52,'#06070900'],[.69,'#060709f8'],[1,'#060709']])shade.addColorStop(f,color);
 g.fillStyle=shade;g.fillRect(0,0,720,1280);
 function text(str,y,size,color='white'){
  g.textAlign='center';g.font='bold '+size+'px Arial';g.fillStyle=color;g.fillText(str,360,y,650)
 }
 text('MY ERA   /   2027   /   '+titles[data.dream].toUpperCase(),72,27,'#ff7447');
 text(data.name,148,62);text(data.self,204,34);
 [['МӨРӨӨДӨЛ',data.wish],['СОРИЛТ',challenges[data.task]],['ДУРСАМЖ',data.memory]].forEach(([k,v],i)=>{
  text(k,888+i*126,23,'#ff7447');text(v,938+i*126,32)
 })
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function feedback(msg){if($('#feedback'))$('#feedback').textContent=msg}
function picture(share){
 try{drawStory()}catch{return feedback('Зураг гаргах санах ой хүрэлцэхгүй байна.')}
 story.toBlob(async blob=>{
  if(!blob)return feedback('Зургийг хадгалж чадсангүй.');
  if(share)try{
   const files=[new File([blob],'2027.png',{type:'image/png'})];
   if(navigator.canShare?.({files})){await navigator.share({files});return}
  }catch(e){if(e.name==='AbortError')return}
  download(blob,'2027.png');feedback('Зургаа хадгалаад найзууддаа илгээгээрэй.')
 })
}
function record(){
 let stream;
 const finish=()=>{
  stream?.getTracks().forEach(track=>track.stop());exportFrame=null;
  panel.querySelectorAll('button').forEach(b=>b.disabled=false)
 };
 try{
  const type=['video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  drawStory();
  stream=story.captureStream(24);
  const rec=new MediaRecorder(stream,type?{mimeType:type}:{}),chunks=[];
  rec.ondataavailable=e=>chunks.push(e.data);
  rec.onerror=()=>{finish();feedback('Бичлэг тасарлаа.')};
  rec.onstop=()=>{
   finish();
   const mime=rec.mimeType||type||'video/webm',blob=new Blob(chunks,{type:mime});
   if(!blob.size)return feedback('Бичлэг тасарлаа.');
   $('#feedback').innerHTML=button('save','Видеогоо хадгалах');
   $('#save').onclick=()=>download(blob,'2027.'+(mime.includes('mp4')?'mp4':'webm'))
  };
  panel.querySelectorAll('button').forEach(b=>b.disabled=true);
  feedback('Бичиж байна… 6 секунд хүлээгээрэй.');
  rec.start();
  const start=performance.now();let last=-100;
  exportFrame=()=>{
   const t=performance.now()-start;
   if(t-last<40)return;
   last=t;drawStory(.54*Math.sin(t*Math.PI/3000))
  };
  setTimeout(()=>{if(rec.state!=='inactive')rec.stop()},6000)
 }catch{finish();feedback('Энэ хөтөч видео бичих боломжгүй байна. Story зургаа аваарай.')}
}
if(location.hash.startsWith('#v1=')&&location.hash.length<4096){
 try{
  const obj=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(4)),v=>v.charCodeAt(0))));
  const ok=Object.entries({name:16,self:32,memory:40,wish:40}).every(([key,n])=>typeof obj[key]==='string'&&obj[key].length<=n);
  if(ok&&[colors.length,3,3,challenges.length].every((n,i)=>{
   const value=obj[['color','hat','dream','task'][i]];
   return Number.isInteger(value)&&value>=0&&value<n
  })){
   for(const key of Object.keys(data))data[key]=obj[key];
   visitor=true
  }
 }catch{}
}
go(visitor?7:0);
requestAnimationFrame(animate);

