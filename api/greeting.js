const {randomBytes,timingSafeEqual,createHash}=require('node:crypto')
const limit=700000,ttl=30*86400
const digest=s=>createHash('sha256').update(s).digest()
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{22}$/.test(s)
const validPart=n=>Number.isInteger(n)&&n>=0&&n<32

// Only the server holds the Redis token. The editor password is separate.
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const {UPSTASH_REDIS_REST_URL:url,UPSTASH_REDIS_REST_TOKEN:token,GREETING_UPLOAD_KEY:password}=process.env
 const enabled=!!(url?.startsWith('https://')&&token&&password?.length>=20)
 if(req.method==='GET'&&req.query.status==='1')return res.json({enabled})
 if(!enabled)return res.status(503).json({error:'disabled'})
 async function redis(...command){
  const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify(command),signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error('storage')
  const data=await response.json()
  if(data.error)throw Error('storage')
  return data.result
 }
 const fail=status=>res.status(status).json({error:'unavailable'})
 try{
  if(req.method==='GET'){
   const {id,index}=req.query
   if(!validId(id)||!validPart(Number(index)))return fail(400)
   const result=await redis('GET','g27:'+id+':'+Number(index))
   if(!result)return fail(404)
   return res.json(JSON.parse(result))
  }
  if(req.method!=='POST')return fail(405)
  if(!timingSafeEqual(digest(String(req.headers['x-upload-key']||'')),digest(password)))return fail(403)
  if(!req.headers['content-type']?.startsWith('application/json'))return fail(415)
  const {index,count,chunk}=req.body||{}
  if(!validPart(index)||!validPart(count-1)||index>=count||typeof chunk!=='string'||!chunk.length||chunk.length>limit)return fail(400)
  const id=index===0?randomBytes(16).toString('base64url'):req.body.id
  if(!validId(id))return fail(400)
  const result=await redis('SET','g27:'+id+':'+index,JSON.stringify({count,chunk}),'EX',ttl,'NX')
  if(result!=='OK')return fail(409)
  return res.json({id})
 }catch{return fail(502)}
}
