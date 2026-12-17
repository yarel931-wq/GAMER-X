import {sessionValid} from "../../lib/admin-session.js";
const out=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
export async function onRequestPost({request,env}){
try{
if(request.headers.get("Origin")!==new URL(request.url).origin)return out({},403);
const raw=await request.text();if(raw.length>2048)return out({},413);
const p=JSON.parse(raw);
const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Cancun",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const day=`${parts.year}-${parts.month}-${parts.day}`;
if(p.action==="report"){
if(!await sessionValid(request,env)&&(!env.ADMIN_PASSWORD||typeof p.password!=="string"||p.password!==env.ADMIN_PASSWORD))return out({},401);
}
await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_daily_visits(day TEXT NOT NULL, visitor TEXT NOT NULL, country TEXT NOT NULL, region TEXT NOT NULL, city TEXT NOT NULL, PRIMARY KEY(day,visitor))").run();
if(p.action==="report"){
const daily=await env.DB.prepare("SELECT day,COUNT(*) AS visitors FROM gx_daily_visits GROUP BY day ORDER BY day DESC").all();
const weekly=await env.DB.prepare("SELECT date(day, '-' || ((CAST(strftime('%w',day) AS INTEGER)+6)%7) || ' days') AS week, COUNT(DISTINCT visitor) AS visitors FROM gx_daily_visits GROUP BY week ORDER BY week DESC LIMIT 104").all();
const monthly=await env.DB.prepare("SELECT substr(day,1,7) AS month, COUNT(DISTINCT visitor) AS visitors FROM gx_daily_visits GROUP BY month ORDER BY month DESC").all();
const locations=await env.DB.prepare("SELECT country,region,city,COUNT(DISTINCT visitor) AS visitors FROM gx_daily_visits WHERE substr(day,1,7)=? GROUP BY country,region,city ORDER BY visitors DESC LIMIT 100").bind(day.slice(0,7)).all();
const counts=new Map(daily.results.map(x=>[x.day,x.visitors]));
const history=[];const cursor=new Date(day+"T12:00:00Z");const first=daily.results.at(-1)?.day||day;
while(cursor.toISOString().slice(0,10)>=first){const d=cursor.toISOString().slice(0,10);history.push({day:d,visitors:counts.get(d)||0});cursor.setUTCDate(cursor.getUTCDate()-1);}
return out({day,daily:history,weekly:weekly.results,monthly:monthly.results,locations:locations.results});
}
if(p.action!=="visit"||typeof p.visitor!=="string"||!/^[a-f0-9-]{36}$/i.test(p.visitor))return out({},400);
const cf=request.cf||{};const clean=v=>String(v||"Desconocido").slice(0,100);
await env.DB.prepare("INSERT OR IGNORE INTO gx_daily_visits(day,visitor,country,region,city) VALUES(?,?,?,?,?)").bind(day,p.visitor,clean(cf.country),clean(cf.region),clean(cf.city)).run();
return out({ok:true});
}catch{return out({error:"Estadísticas no disponibles"},503)}
}