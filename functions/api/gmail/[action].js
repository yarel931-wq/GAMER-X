import {sessionValid} from "../../../lib/admin-session.js";
const origin="https://gamer-x.pages.dev", redirect=origin+"/api/gmail/callback";
const scope="https://www.googleapis.com/auth/gmail.readonly";
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
const hash=async s=>hex(await crypto.subtle.digest("SHA-256",enc.encode(s)));
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const reply=(data,status=200,extra={})=>Response.json(data,{status,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer",...extra}});
async function init(db){await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS gx_gmail_oauth_state (id TEXT PRIMARY KEY, verifier TEXT NOT NULL, expires INTEGER NOT NULL)"),db.prepare("CREATE TABLE IF NOT EXISTS gx_gmail_connection (id INTEGER PRIMARY KEY CHECK(id=1), ciphertext TEXT NOT NULL, iv TEXT NOT NULL, created INTEGER NOT NULL)")]);}
const cookie=(v,age)=>"__Host-gxgmail="+v+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
async function key(env){return crypto.subtle.importKey("raw",await crypto.subtle.digest("SHA-256",enc.encode("gx-gmail-v1:"+env.GOOGLE_CLIENT_SECRET)),"AES-GCM",false,["encrypt","decrypt"]);}
export async function onRequest({request,env,params}){
try{
const url=new URL(request.url), action=params.action;
if(url.origin!==origin)return reply({error:"Entorno no autorizado"},403);
if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET)return reply({error:"Configuración pendiente"},503);
if(action==="start"&&request.method==="POST"){
if(request.headers.get("Origin")!==origin||!await sessionValid(request,env))return reply({error:"No autorizado"},403);
await init(env.DB);
const state=random(),verifier=random(),challenge=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(verifier))))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
await env.DB.batch([env.DB.prepare("DELETE FROM gx_gmail_oauth_state WHERE expires<=unixepoch()"),env.DB.prepare("INSERT INTO gx_gmail_oauth_state VALUES(?,?,unixepoch()+600)").bind(await hash(state),verifier)]);
const q=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:redirect,response_type:"code",scope,access_type:"offline",prompt:"consent",state,code_challenge:challenge,code_challenge_method:"S256"});
return reply({url:"https://accounts.google.com/o/oauth2/v2/auth?"+q},200,{"Set-Cookie":cookie(state,600)});
}
if(action==="callback"&&request.method==="GET"){
const state=url.searchParams.get("state"),code=url.searchParams.get("code"),local=request.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-gxgmail=([a-f0-9]{64})(?:;|$)/)?.[1];
if(!state||state!==local||!code)return reply({error:"Autorización inválida"},403);
await init(env.DB);
const row=await env.DB.prepare("DELETE FROM gx_gmail_oauth_state WHERE id=? AND expires>unixepoch() RETURNING verifier").bind(await hash(state)).first();
if(!row)return reply({error:"Autorización vencida"},403);
const res=await fetch("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,code,code_verifier:row.verifier,redirect_uri:redirect,grant_type:"authorization_code"})});
const data=await res.json();
if(!res.ok||!data.refresh_token||!String(data.scope||"").split(" ").includes(scope))return reply({error:"Google no concedió el acceso requerido"},400,{"Set-Cookie":cookie("",0)});
const iv=crypto.getRandomValues(new Uint8Array(12)), encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv},await key(env),enc.encode(data.refresh_token));
await env.DB.prepare("INSERT INTO gx_gmail_connection VALUES(1,?,?,unixepoch()) ON CONFLICT(id) DO UPDATE SET ciphertext=excluded.ciphertext,iv=excluded.iv,created=excluded.created").bind(hex(encrypted),hex(iv)).run();
return reply({ok:true,message:"Gmail autorizado. No se acreditan pagos automáticamente."},200,{"Set-Cookie":cookie("",0)});
}
if(action==="status"&&request.method==="GET"){
if(!await sessionValid(request,env))return reply({error:"No autorizado"},403);
await init(env.DB);
return reply({connected:!!await env.DB.prepare("SELECT id FROM gx_gmail_connection WHERE id=1").first(),automaticCredits:false});
}
return reply({error:"Ruta no disponible"},404);
}catch{return reply({error:"No se pudo completar la operación"},500);}
}
