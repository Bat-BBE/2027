const fs=require('node:fs')
const origin=new URL(process.argv[2]||'https://2027-steel-two.vercel.app/')
if(origin.protocol!=='https:'||origin.search||origin.hash||!origin.pathname.endsWith('/'))throw Error('Expected an HTTPS base URL ending in /')
const themes=['gold','aurora','rose']
const audiences=[
 ['all','Танд шинэ оны мэндчилгээ ирлээ','Айл бүрд инээд цалгиж, хүн бүрийн сэтгэл амгалан байх болтугай.'],
 ['family','Хайрт гэр бүлийнхэндээ','Шинэ ондоо эрүүл энх байж, нэг ширээнд улам олон удаа цуглацгаая.'],
 ['friends','Дотнын найзууддаа','Хамтдаа дурсах олон сайхан түүх биднийг хүлээж байна!'],
 ['love','Хайрт минь, шинэ оны мэнд!','Чамтай байхад энгийн өдрүүд хүртэл сайхан.'],
 ['team','Эрхэм хамт олондоо','Хамтдаа бүтээсэн бүхэн, нэгэндээ өгсөн урам зоригт баярлалаа.'],
 ['partners','Эрхэм харилцагч Танд','Эхлүүлсэн үйлс бүхэн тань өгөөжөө өгч, зорьсон бүхэн тань бүтэх болтугай.'],
 ['parents','Хайрт ээж, аавдаа','Эрүүл энх, урт удаан наслаарай. Та хоёртоо хайртай.'],
 ['you','Чамд зориулсан шинэ оны мэндчилгээ','Ирэх онд зүрхэлж эхэлсэн бүхэн чинь бүтэх болтугай.']
]
function metadata(path,theme,title,description){
 const url=new URL(path,origin).href,image=new URL('share/'+theme+'.jpg',origin).href
 const alt='2027 • Шинэ оны мэнд! Гэрлэн гацуур, бэлэг, салюттай өвлийн шөнө'
 const props={
 'og:site_name':'Шинэ он 2027','og:type':'website','og:locale':'mn_MN','og:url':url,
 'og:title':title,'og:description':description,'og:image':image,'og:image:secure_url':image,
 'og:image:type':'image/jpeg','og:image:width':'1200','og:image:height':'630','og:image:alt':alt}
 const extra={description,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':image,'twitter:image:alt':alt}
 const schema={'@context':'https://schema.org','@type':'WebPage',name:title,description,image,url,inLanguage:'mn'}
 return ['<title>'+title+'</title>','<link rel="canonical" href="'+url+'">',
 ...Object.entries(props).map(([k,v])=>'<meta property="'+k+'" content="'+v+'">'),
 ...Object.entries(extra).map(([k,v])=>'<meta name="'+k+'" content="'+v+'">'),
 '<script type="application/ld+json">'+JSON.stringify(schema)+'</script>'].join('\n')
}
const file='index.html'
let html=fs.readFileSync(file,'utf8')
const tags=metadata('','gold','2027 • Шинэ оны мэнд!','Танд зориулсан хөдөлгөөнт мэндчилгээг нээж, харваж буй одонд хүслээ шивнээрэй.')
html=html.replace(/<title>[\s\S]*?(?=<style>)/,tags+'\n')
const choices=JSON.stringify({themes,audiences})
html=html.replace(/const previewData=.*?;\n/,'').replace('const palettes=',()=> 'const previewData='+choices+';\nconst palettes=')
fs.writeFileSync(file,html)
for(const theme of themes)for(const [id,heading,description] of audiences){
 const path='share/'+theme+'-'+id+'.html',title='2027 • '+heading
 fs.writeFileSync(path,`<!doctype html>
<html lang="mn"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${metadata(path,theme,title,description)}
<style>body{background:#030a17;color:white;font:18px system-ui;text-align:center}img{max-width:100%;height:auto}a{color:#ffda92}</style></head>
<body><main><a id="go" href="../index.html"><img src="${theme}.jpg" width="600" height="315" alt="Шинэ оны мэнд!"><h1>${title}</h1>Мэндчилгээг нээх</a><p>${description}</p></main>
<script>
const go=document.getElementById('go');
if(location.hash.startsWith('#g='))go.hash=location.hash;
location.replace(go.href);
</script></body></html>
`)
}
