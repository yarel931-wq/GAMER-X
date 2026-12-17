export async function onRequest(context) {
 const path=new URL(context.request.url).pathname;
 const logo="/file_00000000159881f59969b23d18020dc9.png";
 if(path!==logo || !['GET','HEAD'].includes(context.request.method)) {
 const headers={'Cache-Control':'no-store','Retry-After':'3600','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"};
 const api=path==='/api'||path.startsWith('/api/');
 return new Response(context.request.method==='HEAD'?null:api?JSON.stringify({error:'maintenance'}):"<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>GAMER X | Mantenimiento</title><meta name=\"robots\" content=\"noindex\"><style>*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 15%,#400e19,transparent 65%),#09090c;color:#fafafa;font:16px system-ui,sans-serif;padding:24px}main{text-align:center;max-width:560px;width:100%;padding:40px 24px;border:1px solid #54232e;border-radius:24px;background:#111115;box-shadow:0 20px 80px #0008}img{width:220px;max-width:80%;height:auto}small{color:#ff6375;letter-spacing:3px;font-weight:800}h1{font-size:clamp(30px,7vw,48px);line-height:1.1}p{color:#bdbdc6;line-height:1.7}.line{height:3px;background:linear-gradient(90deg,transparent,#ff3045,transparent);margin:28px 0}footer{color:#aaa;font-size:13px}</style></head><body><main><img src=\"/file_00000000159881f59969b23d18020dc9.png\" alt=\"GAMER X\"><div class=\"line\"></div><small>MANTENIMIENTO PROGRAMADO</small><h1>¡Regresamos en un momento!</h1><p>Estamos trabajando para mejorar tu experiencia y preparar nuevas funciones para ti.</p><div class=\"line\"></div><footer>Gracias por tu paciencia y por formar parte de GAMER X.</footer></main></body></html>",{status:503,headers:{...headers,'Content-Type':api?'application/json; charset=utf-8':'text/html; charset=utf-8'}});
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
