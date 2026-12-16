export async function onRequestGet({env}) {
 const checks={};
 for(const name of ['gx_customers','gx_sessions','gx_orders','gx_codes','gx_mail_outbox','gx_product_stock']){
 try{await env.DB.prepare('SELECT 1 FROM '+name+' LIMIT 1').first();checks[name]=true;}catch{checks[name]=false;}
 }
 try{await env.DB.prepare('SELECT display_name,password_hash FROM gx_customers LIMIT 1').first();checks.profile=true;}catch{checks.profile=false;}
 return Response.json({database_ready:Object.values(checks).every(Boolean),checks,configuration:{veriko_api:!!env.VERIKO_API_KEY,webhook_secret:!!env.VERIKO_WEBHOOK_SECRET,recipient:!!env.SPEI_RECIPIENT_CLABE},live_payments:false},{headers:{'Cache-Control':'no-store'}});
}
