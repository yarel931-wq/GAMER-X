import {sessionValid} from "../../../lib/admin-session.js";
const enc=new TextEncoder();
const out=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
export async function onRequestPost({request,env}){
try{
if(request.headers.get("Origin")!==new URL(request.url).origin)return out({error:"Origen inválido"},403);
if(!env.ADMIN_PASSWORD||env.ADMIN_PASSWORD.length<20||!env.CATALOG_TOKEN||env.CATALOG_TOKEN.length<32)return out({error:"Configuración incompleta"},503);
if(!/^application\/json(?:;|$)/i.test(request.headers.get("Content-Type")||""))return out({error:"Formato inválido"},415);
const raw=await request.text();if(raw.length>40000)return out({error:"Solicitud demasiado grande"},413);
const p=JSON.parse(raw);if(!await sessionValid(request,env)){if(typeof p.password!=="string"||p.password.length>512)return out({error:"Acceso denegado"},401);
const key=await crypto.subtle.importKey("raw",enc.encode(env.ADMIN_PASSWORD),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
const candidate=await crypto.subtle.importKey("raw",enc.encode(p.password||" "),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
const msg=enc.encode("gx-inventory-admin");
if(!await crypto.subtle.verify("HMAC",key,await crypto.subtle.sign("HMAC",candidate,msg),msg))return out({error:"Acceso denegado"},401);}
const id=Number(p.product_id);if(!Number.isSafeInteger(id)||id<1)return out({error:"Producto inválido"},400);
if(!await env.DB.prepare("SELECT id FROM products WHERE id=?").bind(id).first())return out({error:"Producto inexistente"},404);
// Release expired unpaid reservations before inventory reads or changes.
await env.DB.prepare(`DELETE FROM gx_code_reservations
WHERE expires_at <= unixepoch() AND delivered_at IS NULL
AND code_id IN (SELECT id FROM gx_codes WHERE order_id IS NULL)
AND item_id IN (SELECT i.id FROM gx_checkout_items i JOIN gx_checkouts o ON o.id=i.checkout_id
WHERE o.status='pending' AND o.expires_at<=unixepoch() AND o.validation_id IS NULL)`).run();
await env.DB.batch([env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_code_history (fingerprint TEXT PRIMARY KEY, product_id INTEGER NOT NULL, first_seen INTEGER NOT NULL)"),env.DB.prepare("INSERT OR IGNORE INTO gx_code_history(fingerprint,product_id,first_seen) SELECT code_fingerprint,product_id,created_at FROM gx_codes"),env.DB.prepare("CREATE TRIGGER IF NOT EXISTS gx_code_history_insert AFTER INSERT ON gx_codes BEGIN INSERT OR IGNORE INTO gx_code_history(fingerprint,product_id,first_seen) VALUES(NEW.code_fingerprint,NEW.product_id,unixepoch()); END")]);await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_delivery(code_id TEXT PRIMARY KEY,purchase_id TEXT NOT NULL,product_id INTEGER NOT NULL,product_name TEXT NOT NULL,unit_price INTEGER NOT NULL,encrypted_code TEXT NOT NULL)").run();let added=0;
if(p.action==="add"){
if(!Array.isArray(p.codes)||p.codes.length<1||p.codes.length>100||p.codes.some(c=>typeof c!=="string"||!c.trim()||c.trim().length>256||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(c.trim())))return out({error:"Introduce entre 1 y 100 códigos válidos"},400);
const base=await crypto.subtle.importKey("raw",enc.encode(env.CATALOG_TOKEN),"HKDF",false,["deriveKey"]);
const derive=(info,algorithm,uses)=>crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:enc.encode("GAMER-X-inventory-v1"),info:enc.encode(info)},base,algorithm,false,uses);
const aes=await derive("encryption",{name:"AES-GCM",length:256},["encrypt"]);
const mac=await derive("fingerprint",{name:"HMAC",hash:"SHA-256",length:256},["sign"]);
const statements=[];
for(const c of p.codes){const code=c.trim(),uid=crypto.randomUUID(),iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(id+":"+uid)},aes,enc.encode(code));const fingerprint=b64(await crypto.subtle.sign("HMAC",mac,enc.encode(code.toUpperCase())));statements.push(env.DB.prepare("INSERT INTO gx_codes(id,product_id,encrypted_code,code_fingerprint) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_code_history WHERE fingerprint=?) ON CONFLICT(code_fingerprint) DO NOTHING RETURNING id").bind(uid,id,"v1:"+b64(iv)+":"+b64(cipher),fingerprint,fingerprint));}
const results=await env.DB.batch(statements);added=results.reduce((n,r)=>n+(Array.isArray(r.results)?r.results.length:0),0);if(!added)return out({error:"Este código ya fue registrado en GAMER-X, en esta u otra publicación, o en el historial. No se agregó nuevamente.",duplicates:p.codes.length},409);
}else if(p.action==="delete"){
if(typeof p.code_id!=="string"||!p.code_id)return out({error:"Código inválido"},400);
const removed=await env.DB.prepare("DELETE FROM gx_codes WHERE id=? AND product_id=? AND order_id IS NULL AND NOT EXISTS (SELECT 1 FROM gx_code_reservations WHERE code_id=gx_codes.id) AND NOT EXISTS (SELECT 1 FROM gx_wallet_delivery WHERE code_id=gx_codes.id)").bind(p.code_id,id).run();
if(!removed.meta?.changes)return out({error:"No se puede eliminar un código reservado o entregado"},409);
}else if(p.action!=="stock")return out({error:"Acción inválida"},400);
const stock=await env.DB.prepare(`
SELECT COUNT(*) AS total,
COUNT(CASE WHEN c.order_id IS NULL AND r.code_id IS NULL AND NOT EXISTS(SELECT 1 FROM gx_wallet_delivery d WHERE d.code_id=c.id) THEN 1 END) AS available,
COUNT(CASE WHEN c.order_id IS NOT NULL OR r.delivered_at IS NOT NULL OR EXISTS(SELECT 1 FROM gx_wallet_delivery d WHERE d.code_id=c.id) THEN 1 END) AS sold,
COUNT(CASE WHEN c.order_id IS NULL AND r.code_id IS NOT NULL AND r.delivered_at IS NULL AND NOT EXISTS(SELECT 1 FROM gx_wallet_delivery d WHERE d.code_id=c.id) THEN 1 END) AS reserved
FROM gx_codes c LEFT JOIN gx_code_reservations r ON r.code_id=c.id
WHERE c.product_id=?
`).bind(id).first();
const result={added,available:stock.available,sold:stock.sold,reserved:stock.reserved,duplicates:p.action==="add"?p.codes.length-added:0};
if(["stock","add","delete"].includes(p.action)){
const base=await crypto.subtle.importKey("raw",enc.encode(env.CATALOG_TOKEN),"HKDF",false,["deriveKey"]);
const aes=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:enc.encode("GAMER-X-inventory-v1"),info:enc.encode("encryption")},base,{name:"AES-GCM",length:256},false,["decrypt"]);
const rows=await env.DB.prepare("SELECT c.id,c.encrypted_code,CASE WHEN c.order_id IS NOT NULL OR r.delivered_at IS NOT NULL OR EXISTS(SELECT 1 FROM gx_wallet_delivery d WHERE d.code_id=c.id) THEN 'Entregado' WHEN r.code_id IS NOT NULL THEN 'Reservado' ELSE 'Disponible' END AS state FROM gx_codes c LEFT JOIN gx_code_reservations r ON r.code_id=c.id WHERE c.product_id=? ORDER BY c.created_at,c.id").bind(id).all();
const decode=v=>Uint8Array.from(atob(v),x=>x.charCodeAt(0));
result.codes=await Promise.all(rows.results.map(async row=>{try{const [version,iv,cipher]=row.encrypted_code.split(":");if(version!=="v1")throw Error();const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:decode(iv),additionalData:enc.encode(id+":"+row.id)},aes,decode(cipher));return {id:row.id,code:new TextDecoder().decode(plain),state:row.state}}catch{return {id:row.id,code:null,state:row.state}}}));
}
return out(result);
}catch{return out({error:"No se pudo gestionar el inventario"},500);}
}