import {securityHit,securityProbeLimited,securityBlocked} from "../lib/security.js";
export async function onRequest(context) {
 const path=new URL(context.request.url).pathname;
 const privatePath=path.replace(/%2e/ig,".").replace(/%2f/ig,"/").replace(/%5c/ig,"/");
 if(/(?:^|\/)(?:\.env(?:\.[^/]+)?|\.git|wp-admin|wp-login\.php|phpmyadmin|\.github|\.svn|\.hg|database|lib)(?:\/|$)/i.test(privatePath)){
   context.waitUntil(securityHit(context.request,context.env,"private_probe").catch(()=>{}));
   return new Response("Not found",{status:404,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }
 if(/^\/api\/admin(?:\/|$)/i.test(path)&&await securityBlocked(context.request,context.env).catch(()=>false)){return new Response("Forbidden",{status:403,headers:{"Cache-Control":"no-store"}})}
 const sensitiveWrite=/^\/api\/admin(?:\/|$)/i.test(path)&&!["GET","HEAD","OPTIONS"].includes(context.request.method);
 // Never deny ordinary browsing or customer purchases based on shared IP reputation.
 if(sensitiveWrite){
   const origin=context.request.headers.get("Origin");
   if(origin&&origin!==new URL(context.request.url).origin){
     context.waitUntil(securityHit(context.request,context.env,"unauthorized_write").catch(()=>{}));
     return new Response("Forbidden",{status:403,headers:{"Cache-Control":"no-store"}});
   }
   // Preserve valid admin sessions even when a VPN exit is shared with an abusive client.
   if(!context.request.headers.get("Cookie")?.includes("__Host-gxadmin=")&&await securityProbeLimited(context.request,context.env).catch(()=>false)){
     return new Response("Too many requests",{status:429,headers:{"Retry-After":"900","Cache-Control":"no-store"}});
   }
 }
 const response=await context.next();
 if(sensitiveWrite&&[401,403].includes(response.status)){
   context.waitUntil(securityHit(context.request,context.env,"unauthorized_write").catch(()=>{}));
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
