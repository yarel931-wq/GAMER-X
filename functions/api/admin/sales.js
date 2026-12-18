import {sessionValid} from "../../../lib/admin-session.js";
const out=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
export async function onRequestGet({request,env}){try{
if(!await sessionValid(request,env))return out({error:"No autorizado"},403);
const db=env.DB,q=new URL(request.url).searchParams,client=q.get("client")||"",offset=Number(q.get("offset")||0);
if(!Number.isSafeInteger(offset)||offset<0||offset>1000000||client&&!/^GX-[A-F0-9]{16}$/.test(client))return out({error:"Consulta inválida"},400);
const tables=(await db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()).results.map(x=>x.name);
const has=n=>tables.includes(n);
let sales=[],stock=[];
if(has("gx_wallet_delivery")&&has("gx_wallet_purchases")){
const rows=(await db.prepare("SELECT d.code_id,d.product_id,d.product_name,d.unit_price,d.encrypted_code,p.id AS purchase_id,p.client_id,p.created FROM gx_wallet_delivery d JOIN gx_wallet_purchases p ON p.id=d.purchase_id WHERE (?='' OR p.client_id=?) ORDER BY p.created DESC,p.id,d.code_id LIMIT 51 OFFSET ?").bind(client,client,offset).all()).results;
const enc=new TextEncoder(),decode=v=>Uint8Array.from(atob(v),x=>x.charCodeAt(0));
const base=await crypto.subtle.importKey("raw",enc.encode(env.CATALOG_TOKEN),"HKDF",false,["deriveKey"]);
const aes=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:enc.encode("GAMER-X-inventory-v1"),info:enc.encode("encryption")},base,{name:"AES-GCM",length:256},false,["decrypt"]);
sales=await Promise.all(rows.map(async ({encrypted_code,...row})=>{try{const [v,iv,c]=encrypted_code.split(":");if(v!=="v1")throw Error();return {...row,code:new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:decode(iv),additionalData:enc.encode(row.product_id+":"+row.code_id)},aes,decode(c)))}}catch{return {...row,code:null}}}));
}
if(!client&&has("products")&&has("gx_codes")&&has("gx_code_reservations")){
const delivery=has("gx_wallet_delivery")?" AND NOT EXISTS(SELECT 1 FROM gx_wallet_delivery d WHERE d.code_id=c.id)":"";
const archived=has("gx_archived_products")?" WHERE NOT EXISTS(SELECT 1 FROM gx_archived_products a WHERE a.product_id=p.id)":"";
stock=(await db.prepare("SELECT p.id,p.name,p.available,(SELECT COUNT(*) FROM gx_codes c WHERE c.product_id=p.id AND c.order_id IS NULL AND NOT EXISTS(SELECT 1 FROM gx_code_reservations r WHERE r.code_id=c.id)"+delivery+") AS remaining FROM products p"+archived+" ORDER BY p.name").all()).results.filter(p=>!p.available||!p.remaining);
}
return out({sales:sales.slice(0,50),more:sales.length>50,stock});
}catch{return out({error:"No se pudo consultar el historial"},500)}}
