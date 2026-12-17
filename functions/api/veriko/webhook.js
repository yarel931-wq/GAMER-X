import { validatePayment } from "../pay/checkout.js";
const reply=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function onRequestGet(){return reply({status:"signature_test_ready",fulfillment:false});}
export async function onRequestPost({request,env}){
 const secret=env.VERIKO_WEBHOOK_SECRET;
 if(!secret)return reply({error:"configuration_missing"},503);
 const sig=request.headers.get("X-Webhook-Signature")||"";
 if(!/^sha256=[a-fA-F0-9]{64}$/.test(sig))return reply({error:"signature_missing_or_invalid"},401);
 const raw=await request.arrayBuffer();
 if(raw.byteLength>262144)return reply({error:"payload_too_large"},413);
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
 const bytes=Uint8Array.from(sig.slice(7).match(/../g),x=>parseInt(x,16));
 if(!await crypto.subtle.verify("HMAC",key,bytes,raw))return reply({error:"signature_invalid"},401);
 let event;
 try{event=JSON.parse(new TextDecoder().decode(raw));}catch{return reply({error:"invalid_json"},400);}
 if(!env.DB || !env.VERIKO_API_KEY || !env.CATALOG_TOKEN || !/^\d{18}$/.test(env.SPEI_RECIPIENT_CLABE || "")) return reply({error:"configuration_missing"},503);
 // Never trust payment attributes in the notification: fetch the stored validation from Veriko.
 const candidates=[event?.data?.id,event?.data?.validation_id,event?.data?.attributes?.validation_id,event?.validation_id,event?.data?.validation?.id];
 const ids=[...new Set(candidates.filter(v=>typeof v==="string" && /^[a-f0-9-]{36}$/i.test(v)))];
 if(!ids.length)return reply({error:"validation_id_missing"},422);
 try {
 for(const id of ids){
 const order=await env.DB.prepare("SELECT * FROM gx_checkouts WHERE validation_id=?").bind(id).first();
 if(!order)continue;
 if(order.status==="delivered")return reply({ok:true,fulfillment:true});
 if(order.status!=="pending")return reply({error:"order_requires_review"},409);
 const result=await validatePayment(env,order,{action:"status"});
 const state=await env.DB.prepare("SELECT status FROM gx_checkouts WHERE id=?").bind(order.id).first();
 // Do not return receipt or digital codes to the webhook caller.
 if(state?.status==="delivered")return reply({ok:true,fulfillment:true});
 return reply({ok:false,fulfillment:false,error:"payment_not_delivered"},503);
 }
 return reply({error:"checkout_not_found"},503);
 }catch{return reply({error:"fulfillment_retry_required"},503);}
}
