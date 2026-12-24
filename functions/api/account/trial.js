import {sessionValid} from "../../../lib/admin-session.js";
const enc=new TextEncoder(),hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join(""),random=n=>hex(crypto.getRandomValues(new Uint8Array(n))),hash=async s=>hex(await crypto.subtle.digest("SHA-256",enc.encode(s)));
async function derive(p,s){const k=await crypto.subtle.importKey("raw",enc.encode(p),"PBKDF2",false,["deriveBits"]);return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(s),iterations:100000,hash:"SHA-256"},k,256))}
const reply=(data,status=200,cookie)=>Response.json(data,{status,headers:{"Cache-Control":"no-store",...(cookie?{"Set-Cookie":cookie}:{})}});
const token=r=>r.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-gxtrial=([a-f0-9]{64})(?:;|$)/)?.[1];

const valid=p=>typeof p==="string"&&p.length>=8&&p.length<=128;
const norm=v=>String(v||"").trim().toUpperCase();
export async function onRequest({request,env}){try{
const db=env.DB,post=request.method==="POST";
if(!post&&request.method!=="GET")return reply({error:"Método inválido"},405);
if(post&&request.headers.get("Origin")!==new URL(request.url).origin)return reply({error:"Origen inválido"},403);
await db.batch([
db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_clients (id TEXT PRIMARY KEY,salt TEXT NOT NULL,password_hash TEXT NOT NULL,recovery_hash TEXT NOT NULL,created INTEGER NOT NULL DEFAULT (unixepoch()))"),
db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_sessions (token TEXT PRIMARY KEY,client_id TEXT NOT NULL,expires INTEGER NOT NULL)"),
db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_moves (seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT UNIQUE NOT NULL,client_id TEXT NOT NULL,kind TEXT NOT NULL,amount INTEGER NOT NULL,bonus INTEGER NOT NULL,created INTEGER NOT NULL DEFAULT (unixepoch()))"),
db.prepare("CREATE INDEX IF NOT EXISTS gx_wallet_moves_client ON gx_wallet_moves(client_id,seq)"),
db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS gx_wallet_recovery_unique ON gx_wallet_clients(recovery_hash)"),
db.prepare("CREATE TRIGGER IF NOT EXISTS gx_wallet_credit_client_guard BEFORE INSERT ON gx_wallet_moves WHEN NOT EXISTS (SELECT 1 FROM gx_wallet_clients WHERE id=NEW.client_id) BEGIN SELECT RAISE(ABORT,\'Cliente inexistente\'); END"),
db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_names (username TEXT PRIMARY KEY COLLATE NOCASE,client_id TEXT UNIQUE NOT NULL)"),
db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_attempts (key TEXT PRIMARY KEY,n INTEGER NOT NULL,until INTEGER NOT NULL)")]);
await db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_settings (id INTEGER PRIMARY KEY CHECK(id=1),registration INTEGER NOT NULL DEFAULT 1,credit INTEGER NOT NULL DEFAULT 1,transfer INTEGER NOT NULL DEFAULT 1,purchase INTEGER NOT NULL DEFAULT 1)").run();
const settings=await db.prepare("SELECT registration,credit,transfer,purchase FROM gx_wallet_settings WHERE id=1").first()||{registration:1,credit:1,transfer:1,purchase:1};
const admin=await sessionValid(request,env),t=token(request),th=t?await hash(t):null;
const a=th?await db.prepare("SELECT c.id,c.created,n.username FROM gx_wallet_clients c LEFT JOIN gx_wallet_names n ON n.client_id=c.id JOIN gx_wallet_sessions s ON s.client_id=c.id WHERE s.token=? AND s.expires>?").bind(th,Date.now()).first():null;
const balance=async id=>(await db.prepare("SELECT COALESCE(SUM(amount+bonus),0) AS b FROM gx_wallet_moves WHERE client_id=?").bind(id).first()).b;
const moves=async id=>(await db.prepare("SELECT * FROM gx_wallet_moves WHERE client_id=? ORDER BY seq DESC").bind(id).all()).results;
if(admin && !post)await ensureAdjustments(db);
if(!post){const clients=admin?(await db.prepare("SELECT c.id,c.created,n.username,COALESCE(SUM(m.amount+m.bonus),0) balance_cents,COUNT(CASE WHEN m.kind='credit' THEN 1 END) credits FROM gx_wallet_clients c LEFT JOIN gx_wallet_names n ON n.client_id=c.id LEFT JOIN gx_wallet_moves m ON m.client_id=c.id GROUP BY c.id ORDER BY c.created DESC,c.id").all()).results:[];return reply({canCreate:!!settings.registration,...(admin?{settings}:{}),account:a?{...a,balance_cents:await balance(a.id)}:null,moves:a?await moves(a.id):[],clients,adminMoves:admin?(await db.prepare("SELECT m.*,a.reason FROM gx_wallet_moves m LEFT JOIN gx_wallet_adjustments a ON m.id=a.id ORDER BY m.seq DESC").all()).results:[]})}
const raw=await request.text();if(raw.length>8192)return reply({error:"Solicitud demasiado grande"},413);const b=JSON.parse(raw),id=norm(b.id);
if(b.action==="saveSettings"){if(!admin)return reply({error:"No autorizado"},403);const v=b.settings;if(!v||!["registration","credit","transfer","purchase"].every(k=>typeof v[k]==="boolean"))return reply({error:"Configuración inválida"},400);await db.prepare("INSERT INTO gx_wallet_settings(id,registration,credit,transfer,purchase) VALUES(1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET registration=excluded.registration,credit=excluded.credit,transfer=excluded.transfer,purchase=excluded.purchase").bind(+v.registration,+v.credit,+v.transfer,+v.purchase).run();return reply({ok:true,settings:v})}
if(b.action==="create"&&!settings.registration)return reply({error:"Registro temporalmente desactivado"},403);
if(b.action==="credit"&&!settings.credit)return reply({error:"Recargas temporalmente desactivadas"},403);
if(b.action==="transfer"&&!settings.transfer)return reply({error:"Transferencias temporalmente desactivadas"},403);
if(["create","login","recover"].includes(b.action)){
const key=await hash((request.headers.get("CF-Connecting-IP")||"unknown")+":"+b.action),now=Date.now();
const lim=await db.prepare("INSERT INTO gx_wallet_attempts(key,n,until) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=CASE WHEN until<? THEN 1 ELSE n+1 END,until=CASE WHEN until<? THEN excluded.until ELSE until END RETURNING n").bind(key,now+900000,now,now).first();if(lim.n>20)return reply({error:"Demasiados intentos. Espera 15 minutos."},429);
}
if(b.action==="create"){const username=String(b.username||"").trim();if(!/^[a-zA-Z0-9_.]{3,24}$/.test(username)||/^GX-/i.test(username))return reply({error:"Usuario: 3 a 24 letras, números, puntos o guiones bajos"},400);if(await db.prepare("SELECT 1 FROM gx_wallet_names WHERE username=?").bind(username).first())return reply({error:"Nombre de usuario ocupado"},409);if(!valid(b.password))return reply({error:"Usa entre 8 y 128 caracteres"},400);const id="GX-"+random(8).toUpperCase(),salt=random(16),recovery=random(24);await db.batch([db.prepare("INSERT INTO gx_wallet_clients(id,salt,password_hash,recovery_hash) VALUES(?,?,?,?)").bind(id,salt,await derive(b.password,salt),await hash(recovery)),db.prepare("INSERT INTO gx_wallet_names(username,client_id) VALUES(?,?)").bind(username,id)]);return reply({id,username,recovery})}
if(b.action==="login"){const c=await db.prepare("SELECT c.* FROM gx_wallet_clients c LEFT JOIN gx_wallet_names n ON n.client_id=c.id WHERE c.id=? OR n.username=? COLLATE NOCASE").bind(id,id).first();if(!c||!valid(b.password)||await derive(b.password,c.salt)!==c.password_hash)return reply({error:"Credenciales incorrectas"},401);const t=random(32);await db.prepare("INSERT INTO gx_wallet_sessions VALUES(?,?,?)").bind(await hash(t),c.id,Date.now()+28800000).run();return reply({ok:true},200,"__Host-gxtrial="+t+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800")}
if(b.action==="logout"){if(th)await db.prepare("DELETE FROM gx_wallet_sessions WHERE token=?").bind(th).run();return reply({ok:true},200,"__Host-gxtrial=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0")}
if(b.action==="deduct"){
 if(!admin)return reply({error:"No autorizado"},403);
 const {amount,expected,reference}=b,reason=typeof b.reason==="string"?b.reason.trim():"";
 if(!id||!Number.isSafeInteger(amount)||amount<1||!Number.isSafeInteger(expected)||expected<0||
    !reason||reason.length>500||typeof reference!=="string"||!/^[a-z0-9_-]{8,80}$/i.test(reference))
   return reply({error:"Verifica el cliente, el monto y el motivo."},400);
 if(amount>expected)return reply({error:"Saldo insuficiente."},409);
 await ensureAdjustments(db);
 const ref="DEDUCT-"+reference.toUpperCase();
 // The balance check, debit and private note share one D1 transaction.
 const [,,receipt]=await db.batch([
   db.prepare(`INSERT INTO gx_wallet_moves(id,client_id,kind,amount,bonus)
     SELECT ?,id,'deduction',?,0 FROM gx_wallet_clients
     WHERE id=? AND (SELECT COALESCE(SUM(amount+bonus),0) FROM gx_wallet_moves WHERE client_id=?)=?
     ON CONFLICT(id) DO NOTHING`).bind(ref,-amount,id,id,expected),
   db.prepare(`INSERT INTO gx_wallet_adjustments(id,reason,previous_balance)
     SELECT id,?,? FROM gx_wallet_moves WHERE id=? AND kind='deduction'
     ON CONFLICT(id) DO NOTHING`).bind(reason,expected,ref),
   db.prepare(`SELECT m.client_id,m.amount,a.reason,a.previous_balance
     FROM gx_wallet_moves m JOIN gx_wallet_adjustments a ON a.id=m.id WHERE m.id=?`).bind(ref)
 ]);
 const row=receipt.results[0];
 if(!row)return reply({error:"El saldo cambió o el cliente ya no existe. Actualiza y verifica el saldo."},409);
 if(row.client_id!==id||row.amount!==-amount||row.reason!==reason||row.previous_balance!==expected)
   return reply({error:"Referencia ya registrada con otros datos."},409);
 return reply({ok:true,id,reference:ref,amount,before:expected,after:expected-amount});
}
if(b.action==="transfer"){
if(!admin)return reply({error:"No autorizado"},403);
const dest=norm(b.destination),amount=b.amount,reason=typeof b.reason==="string"?b.reason.trim():"";
if(!id||!dest||id===dest||!Number.isSafeInteger(amount)||amount<1||amount>10000000||!reason||reason.length>500||typeof b.reference!=="string"||!/^[A-Za-z0-9_-]{8,80}$/.test(b.reference))return reply({error:"Datos de transferencia inválidos"},400);
const ref="TRANSFER-"+b.reference.toUpperCase(),out=ref+"-OUT",inc=ref+"-IN";
await db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_transfers (id TEXT PRIMARY KEY,origin TEXT NOT NULL,destination TEXT NOT NULL,amount INTEGER NOT NULL,reason TEXT NOT NULL,created INTEGER NOT NULL DEFAULT (unixepoch()))").run();
const prior=async()=>await db.prepare("SELECT * FROM gx_wallet_transfers WHERE id=?").bind(ref).first();
let existing=await prior();
if(!existing){
try{await db.batch([
db.prepare("INSERT INTO gx_wallet_transfers(id,origin,destination,amount,reason) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM gx_wallet_clients WHERE id=?) AND EXISTS(SELECT 1 FROM gx_wallet_clients WHERE id=?) AND (SELECT COALESCE(SUM(amount+bonus),0) FROM gx_wallet_moves WHERE client_id=?)>=?").bind(ref,id,dest,amount,reason,id,dest,id,amount),
db.prepare("INSERT INTO gx_wallet_moves(id,client_id,kind,amount,bonus) SELECT ?,origin,'transfer_out',-amount,0 FROM gx_wallet_transfers WHERE id=?").bind(out,ref),
db.prepare("INSERT INTO gx_wallet_moves(id,client_id,kind,amount,bonus) SELECT ?,destination,'transfer_in',amount,0 FROM gx_wallet_transfers WHERE id=?").bind(inc,ref)
]);}catch(e){if(!await prior())throw e;}
existing=await prior();
}
if(!existing)return reply({error:"Cuenta inexistente o saldo insuficiente"},409);
if(existing.origin!==id||existing.destination!==dest||existing.amount!==amount||existing.reason!==reason)return reply({error:"Referencia ya utilizada con otros datos"},409);
return reply({ok:true,reference:ref,origin:id,destination:dest,amount,origin_balance:await balance(id),destination_balance:await balance(dest)});
}
if(b.action==="credit"){if(!admin)return reply({error:"No autorizado"},403);if(!Number.isSafeInteger(b.amount)||b.amount<5000||b.amount>10000000||typeof b.reference!=="string"||!/^[A-Za-z0-9_-]{8,80}$/.test(b.reference))return reply({error:"Datos inválidos"},400);const ref="MANUAL-"+b.reference.toUpperCase();const result=await db.prepare("INSERT OR IGNORE INTO gx_wallet_moves(id,client_id,kind,amount,bonus) SELECT ?,id,'credit',?,CASE WHEN ?<10000 THEN 0 WHEN ?>100000 OR EXISTS(SELECT 1 FROM gx_wallet_moves WHERE client_id=gx_wallet_clients.id AND kind='credit') THEN CAST(round(?*0.05) AS INTEGER) ELSE CAST(round(?*0.15) AS INTEGER) END FROM gx_wallet_clients WHERE id=?").bind(ref,b.amount,b.amount,b.amount,b.amount,b.amount,id).run();if(!result.meta.changes)return reply({error:"ID inexistente o referencia duplicada"},409);return reply({ok:true,id,reference:ref,balance_cents:await balance(id)})}
if(["recover","changePassword","resetPassword","rotateRecovery"].includes(b.action)){
const target=b.action==="recover"||b.action==="resetPassword"?id:a?.id;if(!target||b.action==="resetPassword"&&!admin)return reply({error:"No autorizado"},403);
const c=await db.prepare("SELECT * FROM gx_wallet_clients WHERE id=?").bind(target).first();if(!c)return reply({error:"Datos incorrectos"},400);
if(b.action==="recover"&&(typeof b.recovery!=="string"||b.recovery.length!==48||await hash(b.recovery.trim().toLowerCase())!==c.recovery_hash))return reply({error:"Datos incorrectos"},401);
if(["changePassword","rotateRecovery"].includes(b.action)&&(!valid(b.current)||await derive(b.current,c.salt)!==c.password_hash))return reply({error:"Contraseña incorrecta"},401);
if(b.action==="rotateRecovery"){const recovery=random(24);await db.prepare("UPDATE gx_wallet_clients SET recovery_hash=? WHERE id=? AND password_hash=?").bind(await hash(recovery),target,c.password_hash).run();return reply({recovery})}
if(!valid(b.password))return reply({error:"Usa entre 8 y 128 caracteres"},400);
const salt=random(16),ph=await derive(b.password,salt),recovery=b.action==="recover"?random(24):null;
const result=await db.batch([db.prepare("UPDATE gx_wallet_clients SET salt=?,password_hash=?,recovery_hash=? WHERE id=? AND password_hash=? AND recovery_hash=?").bind(salt,ph,recovery?await hash(recovery):c.recovery_hash,target,c.password_hash,c.recovery_hash),db.prepare("DELETE FROM gx_wallet_sessions WHERE client_id=?").bind(target)]);if(!result[0].meta.changes)return reply({error:"La cuenta cambió; intenta nuevamente"},409);return reply({ok:true,...(recovery?{recovery}:{})})}
return reply({error:"Acción no disponible"},400);
}catch{return reply({error:"No se pudo completar la operación"},500)}}

function ensureAdjustments(db){
 return db.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_adjustments (id TEXT PRIMARY KEY, reason TEXT NOT NULL, previous_balance INTEGER NOT NULL)").run();
}
