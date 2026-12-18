import {securityHit} from "../lib/security.js";
export async function onRequest(context) {
 const path=new URL(context.request.url).pathname;
 if(/(?:^|\/)(?:\.env(?:\.[^/]+)?|\.git|wp-admin|wp-login\.php|phpmyadmin)(?:\/|$)/i.test(path)){
   context.waitUntil(securityHit(context.request,context.env,"private_probe").catch(()=>{}));
   return new Response("Not found",{status:404,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }
 const response=await context.next();
 const headers=new Headers(response.headers);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('X-Frame-Options','DENY');
 headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 headers.set('Content-Security-Policy',"frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me");
 if(new URL(context.request.url).pathname.startsWith('/admin')){headers.set('Cache-Control','no-store');headers.set('X-Robots-Tag','noindex, nofollow');}
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
