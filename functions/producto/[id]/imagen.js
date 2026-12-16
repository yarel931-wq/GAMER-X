export async function onRequestGet({params,env,request}){
if(!/^\d{1,15}$/.test(String(params.id)))return new Response(null,{status:404});
const p=await env.DB.prepare('SELECT image_url FROM products WHERE id=?').bind(Number(params.id)).first();
const src=p?.image_url||'';
const m=/^data:image\/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(src);
if(m){try{return new Response(Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/'+m[1].toLowerCase(),'Cache-Control':'public,max-age=300','X-Content-Type-Options':'nosniff'}})}catch{return new Response(null,{status:404})}}
try{const u=new URL(src,request.url);if(u.protocol!=='https:'||u.username||u.password||u.href===request.url|| (u.origin===new URL(request.url).origin&&u.pathname.startsWith('/producto/')))return new Response(null,{status:404});return new Response(null,{status:302,headers:{Location:u.href,'Cache-Control':'no-store'}})}catch{return new Response(null,{status:404})}
}