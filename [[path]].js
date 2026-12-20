const API = "https://mcfreehost.com/api/automation/v1";
const ALLOWED = new Set([
 "servers_list","server_status","server_start","server_stop","server_restart","server_tps",
 "players_list","players_live","players_broadcast","player_kick","player_ban","whitelist_read","whitelist_add","whitelist_remove",
 "console_read","console_command","files_list","file_read","file_write","file_decompress","files_search",
 "backups_list","backup_create","backup_restore","world_backup_create","world_backup_restore",
 "bedrock_packs_list","bedrock_catalog","bedrock_pack_install","bedrock_pack_enable","bedrock_pack_disable","bedrock_pack_remove","bedrock_experiments_enable",
 "settings_read","settings_update","minecraft_gameplay_options_read","minecraft_gameplay_option_set"
]);
const MUTATING = new Set([...ALLOWED].filter(x=>!["servers_list","server_status","server_tps","players_list","players_live","whitelist_read","console_read","files_list","file_read","files_search","backups_list","bedrock_packs_list","bedrock_catalog","settings_read","minecraft_gameplay_options_read"].includes(x)));
function b64u(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
async function sign(value,secret){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64u(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value)))}
async function cookieValue(env){const exp=Date.now()+8*60*60*1000;const v=String(exp);return v+"."+await sign(v,env.SESSION_SECRET)}
async function authed(req,env){const raw=(req.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("lux_session="))?.slice(12);if(!raw)return false;const [exp,sig]=raw.split(".");if(!exp||!sig||Number(exp)<Date.now())return false;return await sign(exp,env.SESSION_SECRET)===sig}
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}})}
async function body(req){try{return await req.json()}catch{return {}}}
async function callHost(env,action,payload){const headers={"Authorization":"Bearer "+env.MCFREEHOST_API_TOKEN,"Content-Type":"application/json"};if(MUTATING.has(action))headers["Idempotency-Key"]=crypto.randomUUID();const r=await fetch(API+"/actions/"+action,{method:"POST",headers,body:JSON.stringify(payload||{})});const raw=await r.text();let data;try{data=JSON.parse(raw)}catch{data={raw}}return {ok:r.ok,status:r.status,data};}
export async function onRequest({request,env}) {
 if(!env.OWNER_PASSWORD||!env.SESSION_SECRET||!env.MCFREEHOST_API_TOKEN)return json({error:"ยังตั้งค่า OWNER_PASSWORD, SESSION_SECRET หรือ MCFREEHOST_API_TOKEN ใน Cloudflare ไม่ครบ"},503);
 const path=new URL(request.url).pathname.replace(/^\/api\/?/,"");
 if(path==="login"&&request.method==="POST"){const b=await body(request);if(typeof b.password!=="string"||b.password!==env.OWNER_PASSWORD)return json({error:"รหัสเจ้าของไม่ถูกต้อง"},401);const c=await cookieValue(env);return json({ok:true},200,{ "Set-Cookie":"lux_session="+c+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800" });}
 if(path==="logout"&&request.method==="POST")return json({ok:true},200,{"Set-Cookie":"lux_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"});
 if(path==="me"&&request.method==="GET")return json({authenticated:await authed(request,env)});
 if(!await authed(request,env))return json({error:"กรุณาเข้าสู่ระบบเจ้าของก่อน"},401);
 if(path==="action"&&request.method==="POST"){
  const b=await body(request);const action=String(b.action||"");if(!ALLOWED.has(action))return json({error:"ไม่อนุญาต action นี้"},400);
  const payload=(b.payload&&typeof b.payload==="object"&&!Array.isArray(b.payload))?b.payload:{};
  if(env.MCFREEHOST_SERVER_ID && !["servers_list"].includes(action) && !payload.server_id)payload.server_id=env.MCFREEHOST_SERVER_ID;
  const result=await callHost(env,action,payload);
  return json({ok:result.ok,status:result.status,data:result.data},result.ok?200:result.status);
 }
 return json({error:"ไม่พบ API endpoint"},404);
}