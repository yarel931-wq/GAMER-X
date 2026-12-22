import {securityHit,securityProbeLimited,securityBlocked} from "../lib/security.js";
export async function onRequest(context) {
 const path=new URL(context.request.url).pathname;
 const privatePath=path.replace(/%2e/ig,".").replace(/%2f/ig,"/").replace(/%5c/ig,"/");
 const privateProbe=/(?:^|\/)(?:\.env(?:\.[^/]+)?|\.git|wp-admin|wp-login\.php|phpmyadmin|\.github|\.svn|\.hg|database|lib)(?:\/|$)/i.test(privatePath);
 const sensitive=/^\/api\/admin(?:\/|$)/i.test(path);
 const sensitiveWrite=sensitive&&!["GET","HEAD","OPTIONS"].includes(context.request.method);
 const deny=(status)=>new Response(status===404?"Not found":status===429?"Too many requests":"Forbidden",{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...(status===429?{"Retry-After":"900"}:{})}});
 if(privateProbe||sensitive){
   const blocked=await securityBlocked(context.request,context.env).catch(()=>false);
   if(blocked){
     await securityHit(context.request,context.env,privateProbe?"private_probe":"unauthorized_write").catch(()=>{});
     return deny(privateProbe?404:403);
   }
 }
 if(privateProbe){await securityHit(context.request,context.env,"private_probe").catch(()=>{});return deny(404);}
 if(sensitiveWrite){
   const origin=context.request.headers.get("Origin");
   if(origin&&origin!==new URL(context.request.url).origin){await securityHit(context.request,context.env,"unauthorized_write").catch(()=>{});return deny(403);}
   if(!context.request.headers.get("Cookie")?.includes("__Host-gxadmin=")&&await securityProbeLimited(context.request,context.env).catch(()=>false)){
     await securityHit(context.request,context.env,"unauthorized_write").catch(()=>{});return deny(429);
   }
 }
 const response=await context.next();
 if(sensitive&&[401,403].includes(response.status)){
   await securityHit(context.request,context.env,"unauthorized_write").catch(()=>{});
 }
 const headers=new Headers(response.headers);
 if((headers.get('Content-Type')||'').includes('text/html'))headers.set('Cache-Control','no-cache, must-revalidate');
 headers.set('Strict-Transport-Security','max-age=31536000');
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('X-Frame-Options','DENY');
 headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 headers.set('Content-Security-Policy',"frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me");
 if(/^\/api\/admin(?:\/|$)/i.test(path)||new URL(context.request.url).pathname.startsWith('/admin')){headers.set('Cache-Control','no-store');headers.set('X-Robots-Tag','noindex, nofollow');}
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
