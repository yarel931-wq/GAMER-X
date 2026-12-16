const out=(v,s=200)=>Response.json(v,{status:s,headers:{"Cache-Control":"no-store"}});
const enc=new TextEncoder();
const date=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Mexico_City",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
async function auth(secret,p){if(!secret||secret.length<20||typeof p!=="string"||p.length>512)return false;const k=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);const c=await crypto.subtle.importKey("raw",enc.encode(p||" "),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return crypto.subtle.verify("HMAC",k,await crypto.subtle.sign("HMAC",c,enc.encode("gx-trial")),enc.encode("gx-trial"));}
export async function onRequestPost({request,env}){
try{
if(request.headers.get("Origin")!==new URL(request.url).origin)return out({error:"Origen inválido"},403);
const p=await request.json();if(!await auth(env.ADMIN_PASSWORD,p.password))return out({error:"Acceso denegado"},401);
const clabe=env.SPEI_RECIPIENT_CLABE;if(!/^\d{18}$/.test(clabe||"")||!env.VERIKO_API_KEY)return out({error:"Configuración incompleta"},503);
const db=env.DB;
if(p.action==="create"){
await db.prepare("INSERT OR IGNORE INTO gx_customers(id,email,display_name) VALUES ('gx-private-trial','trial@invalid.example','Prueba privada')").run();
let o=await db.prepare("SELECT * FROM gx_orders WHERE customer_id='gx-private-trial' AND status='pending' ORDER BY created_at DESC LIMIT 1").first();
if(!o){const id=crypto.randomUUID();const ref=1000000+crypto.getRandomValues(new Uint32Array(1))[0]%9000000;await db.prepare("INSERT INTO gx_orders(id,customer_id,product_name,amount_cents,reference,recipient_account) VALUES (?,'gx-private-trial','Juego de prueba',100,?,?)").bind(id,ref,clabe).run();o=await db.prepare("SELECT * FROM gx_orders WHERE id=?").bind(id).first();}
return out({id:o.id,reference:o.reference,clabe:o.recipient_account,amount:1,status:o.status});
}
const o=await db.prepare("SELECT * FROM gx_orders WHERE id=? AND customer_id='gx-private-trial'").bind(String(p.id||"")).first();if(!o)return out({error:"Pedido inexistente"},404);
if(o.status==="delivered")return out({status:"delivered",code:"GX-DEMO-"+o.id.slice(0,8).toUpperCase()});
if(o.status!=="pending")return out({status:o.status});
const headers={Authorization:"Bearer "+env.VERIKO_API_KEY,Accept:"application/json","Content-Type":"application/json"};
let vid=o.validation_id;
if(!vid){
if(p.action!=="validate")return out({status:"pending"});
const bank=String(p.bank||"").trim();if(!/^[\p{L}\d .&-]{2,80}$/u.test(bank))return out({error:"Banco inválido"},400);
const d=date();if(date()!==new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Mexico_City",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(o.created_at*1000)))return out({error:"Pedido de otro día; requiere revisión"},409);
await db.prepare("UPDATE gx_orders SET sender_bank=? WHERE id=? AND sender_bank IS NULL").bind(bank,o.id).run();
const locked=await db.prepare("SELECT sender_bank FROM gx_orders WHERE id=?").bind(o.id).first();if(locked.sender_bank!==bank)return out({error:"Banco ya fijado para este pedido"},409);
const r=await fetch("https://api.veriko.mx/v1/validate?async=1",{method:"POST",headers:{...headers,"Idempotency-Key":o.id},redirect:"error",body:JSON.stringify({send_date:d,amount:1,numeric_reference:String(o.reference),sender_bank:bank,beneficiary_account:o.recipient_account,client_ref:o.id,retry_policy:{enabled:true,max_retries:1,interval_seconds:300}})});
if(!r.ok)return out({error:"Veriko rechazó la solicitud",provider_status:r.status},502);
const j=await r.json();vid=j.data?.id||j.validation_id||j.data?.validation_id;if(!/^[a-f0-9-]{36}$/i.test(vid||""))return out({error:"Identificador de validación no reconocido"},502);
await db.prepare("UPDATE gx_orders SET validation_id=? WHERE id=? AND validation_id IS NULL").bind(vid,o.id).run();
}
const r=await fetch("https://api.veriko.mx/v1/validations/"+encodeURIComponent(vid),{headers,redirect:"error"});if(!r.ok)return out({error:"Consulta pendiente",provider_status:r.status},502);
const j=await r.json(),a=j.data?.attributes,b=a?.banxico_result,q=a?.request_data;
if(a?.status==="valid"&&a.banxico_status==="valid"){
if(j.data.id!==vid||a.is_playground!==false||a.account_cross_checked!==true||q?.client_ref!==o.id||String(q.numeric_reference)!==String(o.reference)||String(b?.beneficiaryAccount)!==o.recipient_account||Number(b?.amount)!==1||!b?.trackingKey||!b?.senderBank||!b?.operationDate||!b?.digitalSignature||!String(b.paymentConcept||"").includes("GX"+o.reference))return out({status:"review",reason:"CEP no cumple todos los controles; no se entrega código"});
const identity=String(b.trackingKey).trim().toUpperCase();
await db.prepare("UPDATE gx_orders SET status='delivered',transfer_identity=?,verified_at=unixepoch() WHERE id=? AND status='pending' AND validation_id=?").bind(identity,o.id,vid).run();
const done=await db.prepare("SELECT status FROM gx_orders WHERE id=?").bind(o.id).first();if(done.status==="delivered")return out({status:"delivered",code:"GX-DEMO-"+o.id.slice(0,8).toUpperCase()});
}
return out({status:a?.status||"pending"});
}catch{return out({error:"No se pudo completar la operación; conserva tu pedido"},503);}
}
