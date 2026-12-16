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
 try{JSON.parse(new TextDecoder().decode(raw));}catch{return reply({error:"invalid_json"},400);}
 return reply({ok:true,signature_verified:true,diagnostic_only:true,fulfillment:false});
}
