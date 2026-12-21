export async function onRequestPost({request,env}) {
 const out=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
 try {
 const token=env.CATALOG_TOKEN;
 if(typeof token!=='string'||token.length<32)return out({error:'Automation disabled'},503);
 const auth=request.headers.get('Authorization')||'';
 const enc=new TextEncoder(), msg=enc.encode('gamer-x-catalog-v1');
 const key=await crypto.subtle.importKey('raw',enc.encode(token),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const candidate=await crypto.subtle.importKey('raw',enc.encode(auth.startsWith('Bearer ')?auth.slice(7)||' ':' '),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 if(!await crypto.subtle.verify('HMAC',key,await crypto.subtle.sign('HMAC',candidate,msg),msg))return out({error:'Unauthorized'},401);
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||''))return out({error:'Unsupported content type'},415);
const reader=request.body?.getReader();if(!reader)return out({error:'Missing body'},400);
let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>200000){await reader.cancel();return out({error:'Request too large'},413);}chunks.push(value);}
const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
let p;try{p=JSON.parse(new TextDecoder().decode(bytes));}catch{return out({error:'Invalid JSON'},400);}
if(!p||typeof p!=='object'||Array.isArray(p))return out({error:'Invalid body'},400);
 if(p.action==='test')return out({ok:true});
 if(!['add','edit'].includes(p.action))return out({error:'Unsupported action'},400);
 const fields={name:v=>typeof v==='string'&&v.trim().length>0&&v.length<=200,description:v=>typeof v==='string'&&v.length<=4000,category:v=>['Videojuegos','Monedas virtuales','Suscripciones','Tarjetas de regalo'].includes(v),platform:v=>['Xbox','PlayStation','Nintendo','PC','Multiplataforma'].includes(v),price_cents:v=>v===null||Number.isSafeInteger(v)&&v>=0,original_price_cents:v=>v===null||Number.isSafeInteger(v)&&v>=0,image_url:v=>typeof v==='string'&&(v===''||v.length<=2000&&/^https:\/\//i.test(v)||v.length<=160000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)),available:v=>typeof v==='boolean',featured:v=>typeof v==='boolean'};
 const data=p.product;
 if(!data||typeof data!=='object'||Array.isArray(data))return out({error:'Invalid product'},400);
 const keys=Object.keys(data);
 if(!keys.length||keys.some(k=>!Object.hasOwn(fields,k)||!fields[k](data[k])))return out({error:'Invalid fields'},400);
 const val=k=>typeof data[k]==='boolean'?Number(data[k]):data[k];
 if(p.action==='edit'){
 if(!Number.isSafeInteger(p.id)||p.id<1)return out({error:'Invalid ID'},400);
 const r=await env.DB.prepare('UPDATE products SET '+keys.map(k=>k+'=?').join(',')+' WHERE id=?').bind(...keys.map(val),p.id).run();
 return out({ok:true,changes:r.meta.changes});
 }
 if(!data.name||!data.category||!data.platform)return out({error:'Required fields missing'},400);
 const r=await env.DB.prepare('INSERT INTO products(name,description,category,platform,price_cents,original_price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM products WHERE name=? AND platform=?)').bind(data.name,data.description??'',data.category,data.platform,data.price_cents??null,data.original_price_cents??null,data.image_url??'',Number(data.available??true),Number(data.featured??false),data.name,data.platform).run();
 return out({ok:true,changes:r.meta.changes});
 }catch{return out({error:'Operation failed'},500);}
}
