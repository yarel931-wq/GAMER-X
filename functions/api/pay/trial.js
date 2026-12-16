const out=(v,s=200)=>Response.json(v,{status:s,headers:{"Cache-Control":"no-store"}});
const enc=new TextEncoder();
const date=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Mexico_City",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
async function auth(secret,p){if(!secret||secret.length<20||typeof p!=="string"||p.length>512)return false;const k=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);const c=await crypto.subtle.importKey("raw",enc.encode(p||" "),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return crypto.subtle.verify("HMAC",k,await crypto.subtle.sign("HMAC",c,enc.encode("gx-trial")),enc.encode("gx-trial"));}
export async function onRequestPost({request,env}){
let stage="auth";try{
if(request.headers.get("Origin")!==new URL(request.url).origin)return out({error:"Origen inválido"},403);
const p=await request.json();if(!await auth(env.ADMIN_PASSWORD,p.password))return out({error:"Acceso denegado"},401);
const clabe=env.SPEI_RECIPIENT_CLABE;if(!/^\d{18}$/.test(clabe||"")||!env.VERIKO_API_KEY)return out({error:"Configuración incompleta"},503);
stage="database";const db=env.DB;
const product=await db.prepare("SELECT id,name FROM products WHERE name='Prueba' AND price_cents=100 AND platform='Xbox'").first();if(!product)return out({error:'Producto Prueba no encontrado'},503);
async function deliver(o){const c=await db.prepare('SELECT * FROM gx_codes WHERE order_id=? AND product_id=?').bind(o.id,product.id).first();if(!c)return out({status:'review',reason:'Pago registrado; inventario pendiente'});const base=await crypto.subtle.importKey('raw',enc.encode(env.CATALOG_TOKEN),'HKDF',false,['deriveKey']);const aes=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode('GAMER-X-inventory-v1'),info:enc.encode('encryption')},base,{name:'AES-GCM',length:256},false,['decrypt']);const [v,iv,cipher]=c.encrypted_code.split(':');if(v!=='v1')throw Error();const bytes=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));const code=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(iv),additionalData:enc.encode(product.id+':'+c.id)},aes,bytes(cipher)));return out({status:'delivered',code});}
if(p.action==="create")return out({error:"Nuevos pagos suspendidos"},503);
if(p.action==="recover"){
const old=await db.prepare("SELECT id,reference,status FROM gx_orders WHERE customer_id='gx-private-trial' AND product_id=? AND reference=?").bind(product.id,Number(p.reference)).first();
return old?out(old):out({error:"Pedido no encontrado"},404);
}
const o=await db.prepare("SELECT * FROM gx_orders WHERE id=? AND customer_id='gx-private-trial' AND product_id=?").bind(String(p.id||""),product.id).first();if(!o)return out({error:"Pedido inexistente"},404);
if(o.status==="delivered")return await deliver(o);
if(o.status!=="pending")return out({status:o.status});
const headers={Authorization:"Bearer "+env.VERIKO_API_KEY,Accept:"application/json","Content-Type":"application/json"};
let vid=o.validation_id;
if(!vid){
if(p.action!=="validate")return out({status:"pending"});
const tracking=String(p.tracking||"").trim();
const bank=String(p.bank||"").trim();if(!tracking&&!/^[\p{L}\d .&-]{2,80}$/u.test(bank))return out({error:"Banco inválido"},400);if(tracking&&!/^[A-Za-z0-9-]{6,80}$/.test(tracking))return out({error:"Clave de rastreo inválida"},400);
stage="date";const d=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Mexico_City",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(o.created_at*1000));
stage="bank_lock";await db.prepare("UPDATE gx_orders SET sender_bank=? WHERE id=? AND validation_id IS NULL").bind(bank,o.id).run();
const locked=await db.prepare("SELECT sender_bank FROM gx_orders WHERE id=?").bind(o.id).first();if(locked.sender_bank!==bank)return out({error:"Banco ya fijado para este pedido"},409);
const body=JSON.stringify({send_date:d,amount:1,...(tracking?{tracking_key:tracking}:{numeric_reference:String(o.reference)}),...(bank?{sender_bank:bank}:{}),beneficiary_account:o.recipient_account,client_ref:o.id});const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(body))),b=>b.toString(16).padStart(2,"0")).join("");stage="validation_request";const r=await fetch("https://api.veriko.mx/v1/validate?async=1",{method:"POST",headers:{...headers,"Idempotency-Key":o.id+"-"+digest},redirect:"manual",body});
if(!r.ok){let codes=[];try{const e=await r.json();codes=(Array.isArray(e.errors)?e.errors:[]).map(x=>String(x.code||"")).filter(x=>/^[a-z0-9_]{1,80}$/.test(x));}catch{}return out({error:"Veriko rechazó la solicitud"+(codes.length?" — "+codes.join(", "):""),provider_status:r.status},502);}
stage="validation_response";const j=await r.json();vid=j.data?.id||j.validation_id||j.data?.validation_id;if(!/^[a-f0-9-]{36}$/i.test(vid||""))return out({error:"Identificador de validación no reconocido"},502);
await db.prepare("UPDATE gx_orders SET validation_id=? WHERE id=? AND validation_id IS NULL").bind(vid,o.id).run();
}
stage="status_request";const r=await fetch("https://api.veriko.mx/v1/validations/"+encodeURIComponent(vid),{headers,redirect:"manual"});if(!r.ok)return out({error:"Consulta pendiente",provider_status:r.status},502);
stage="status_response";const j=await r.json(),a=j.data?.attributes,b=a?.banxico_result,q=a?.request_data;
if(a?.status==="valid"&&a.banxico_status==="valid"){
if(j.data.id!==vid||a.is_playground!==false||a.account_cross_checked!==true||q?.client_ref!==o.id||(q.tracking_key?String(q.tracking_key).toUpperCase()!==String(b?.trackingKey).toUpperCase():String(q.numeric_reference)!==String(o.reference))||String(b?.beneficiaryAccount)!==o.recipient_account||Number(b?.amount)!==1||!b?.trackingKey||!b?.senderBank||!b?.operationDate||!b?.digitalSignature)return out({status:"review",reason:"CEP no cumple todos los controles; no se entrega código"});
const identity=String(b.trackingKey).trim().toUpperCase();
stage="fulfillment";await db.batch([db.prepare("UPDATE gx_orders SET status='verified',transfer_identity=?,verified_at=unixepoch() WHERE id=? AND status='pending' AND validation_id=?").bind(identity,o.id,vid),db.prepare("UPDATE gx_codes SET order_id=? WHERE id=(SELECT id FROM gx_codes WHERE product_id=? AND order_id IS NULL ORDER BY created_at,id LIMIT 1) AND EXISTS(SELECT 1 FROM gx_orders WHERE id=? AND status='verified') AND NOT EXISTS(SELECT 1 FROM gx_codes WHERE order_id=?)").bind(o.id,product.id,o.id,o.id),db.prepare("UPDATE gx_orders SET status='delivered' WHERE id=? AND status='verified' AND EXISTS(SELECT 1 FROM gx_codes WHERE order_id=? AND product_id=?)").bind(o.id,o.id,product.id)]);
const done=await db.prepare("SELECT status FROM gx_orders WHERE id=?").bind(o.id).first();if(done.status==="delivered")return deliver(o);return out({status:"review",reason:"Pago confirmado; entrega pendiente"});
}
return out({status:a?.status||"pending"});
}catch(e){console.warn("GX trial failure",stage,e?.name||"Error");return out({error:"No se pudo completar la operación ("+stage+"); conserva tu pedido"},503);}
}
