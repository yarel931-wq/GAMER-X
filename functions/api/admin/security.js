import {sessionValid} from "../../../lib/admin-session.js";
import {securityInit} from "../../../lib/security.js";
const out=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
export async function onRequestGet({request,env}){try{if(!await sessionValid(request,env))return out({error:"No autorizado"},403);await securityInit(env);const rows=await env.DB.prepare("SELECT substr(source,1,12) AS source,kind,hits,country,last_seen FROM gx_security_events WHERE last_seen>unixepoch()-604800 ORDER BY last_seen DESC LIMIT 100").all();return out({events:rows.results})}catch{return out({error:"Alertas no disponibles"},503)}}
