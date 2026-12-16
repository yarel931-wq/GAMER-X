export async function onRequest({request,env}) {
const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
const out=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
try {
if(request.method==='GET') {
await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_product_offers (product_id INTEGER PRIMARY KEY, original_price_cents INTEGER NOT NULL)").run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS gx_archived_products (product_id INTEGER PRIMARY KEY)').run();
await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_catalog_migrations (id TEXT PRIMARY KEY)").run();
const migration="essential-mx-1m-20261216";
if(!await env.DB.prepare("SELECT id FROM gx_catalog_migrations WHERE id=?").bind(migration).first()){
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Xbox Game Pass Essential – 1 mes","Código región México.","Suscripciones","Xbox",12000,"",1,0,migration,"Xbox Game Pass Essential – 1 mes"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(migration)
]);}

await env.DB.prepare(`DELETE FROM gx_code_reservations WHERE expires_at <= unixepoch() AND delivered_at IS NULL AND item_id IN (SELECT i.id FROM gx_checkout_items i JOIN gx_checkouts o ON o.id=i.checkout_id WHERE o.status='pending' AND o.expires_at<=unixepoch() AND o.validation_id IS NULL)`).run();
await env.DB.batch([env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,17000 FROM products WHERE name=? AND price_cents=12000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Xbox Game Pass Essential – 1 mes","essential-offer-v1"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("essential-offer-v1")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET image_url=?,price_cents=12000 WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/file_00000000d26c81f5a3f6cb8e6bc7d4db.png","Xbox Game Pass Essential – 1 mes","essential-image-price-v2"),env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,17000 FROM products WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind("Xbox Game Pass Essential – 1 mes","essential-image-price-v2"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("essential-image-price-v2")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/313df18dd930e5872f6dd44143fe969959cf1d028bfd455aaa7efc06d851a89f.png","Xbox Game Pass Essential – 1 mes","essential-cover-v3"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("essential-cover-v3")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Tarjeta de PlayStation de 100 pesos","Código región México.","Tarjetas de regalo","PlayStation",7500,"",1,0,"ps100-mx-v1","Tarjeta de PlayStation de 100 pesos"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,10000 FROM products WHERE name=? AND price_cents=7500 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Tarjeta de PlayStation de 100 pesos","ps100-mx-v1"),
env.DB.prepare("UPDATE products SET description=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Código región México.","Xbox Game Pass Essential – 1 mes","ps100-mx-v1"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("ps100-mx-v1")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/file_00000000a9b081f598f0b0ef86a4fca9.png","Tarjeta de PlayStation de 100 pesos","ps100-cover-v1"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("ps100-cover-v1")]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/file_00000000017081f5beeb65eb61fb3514.png","Xbox Game Pass Essential – 1 mes","covers-3x4-v4"),
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/file_0000000082b881f5aa4930d6cc7bcffa.png","Tarjeta de PlayStation de 100 pesos","covers-3x4-v4"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("covers-3x4-v4")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Membresía de Nintendo – 3 meses","Código región México.","Suscripciones","Nintendo",12000,"",1,0,"nintendo-3m-mx-v1","Membresía de Nintendo – 3 meses"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,17000 FROM products WHERE name=? AND price_cents=12000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Membresía de Nintendo – 3 meses","nintendo-3m-mx-v1"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("nintendo-3m-mx-v1")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/nintendo-switch-online-3-meses-v2-600x750.webp","Membresía de Nintendo – 3 meses","nintendo-3m-cover-v1"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("nintendo-3m-cover-v1")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Tarjeta de regalo de Roblox de 200 pesos","Código región México.","Tarjetas de regalo","Roblox",15000,"",1,0,"roblox-200-mx-v1","Tarjeta de regalo de Roblox de 200 pesos"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,20000 FROM products WHERE name=? AND price_cents=15000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Tarjeta de regalo de Roblox de 200 pesos","roblox-200-mx-v1"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("roblox-200-mx-v1")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/file_000000003d0c81f5989dd0d23672ffd8.png","Tarjeta de regalo de Roblox de 200 pesos","roblox-200-cover-v1"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("roblox-200-cover-v1")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Tarjeta de regalo de Nintendo de 100 pesos","Código región MX.","Tarjetas de regalo","Nintendo",7500,"",1,0,"nintendo-100-mx-v1","Tarjeta de regalo de Nintendo de 100 pesos"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,10000 FROM products WHERE name=? AND price_cents=7500 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Tarjeta de regalo de Nintendo de 100 pesos","nintendo-100-mx-v1"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("nintendo-100-mx-v1")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/D_NQ_NP_865802-MLM51324706258_082022-O.webp","Tarjeta de regalo de Nintendo de 100 pesos","nintendo-100-cover-v1"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("nintendo-100-cover-v1")]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/D_NQ_NP_865802-MLM51324706258_082022-O.webp","Tarjeta de regalo de Nintendo de 100 pesos","nintendo-100-cover-repair-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id))").bind("nintendo-100-cover-repair-v2","Tarjeta de regalo de Nintendo de 100 pesos","https://gamer-x.pages.dev/D_NQ_NP_865802-MLM51324706258_082022-O.webp")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Naruto Boruto Shinobi Striker","Código región Sudáfrica.","Videojuegos","",5000,"https://cdn11.bigcommerce.com/s-xs1cevxe43/images/stencil/1280x1280/products/2105/9412/ECOMM_-_Site_Featured_Image_Graphic_-_Digital_Banner_-_AGNOSTIC_UNRATED_-_EN-US_NBSS__83873.1638431645.jpg?c=2",1,0,"naruto-za-v1","Naruto Boruto Shinobi Striker"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,10000 FROM products WHERE name=? AND price_cents=5000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Naruto Boruto Shinobi Striker","naruto-za-v1"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=?)").bind("naruto-za-v1","Naruto Boruto Shinobi Striker")]);
const r=await env.DB.prepare('SELECT p.*, (SELECT original_price_cents FROM gx_product_offers WHERE product_id=p.id) AS original_price_cents, COALESCE(s.available_codes,0) AS available_codes FROM products p LEFT JOIN gx_public_stock s ON s.product_id=p.id WHERE NOT EXISTS (SELECT 1 FROM gx_archived_products a WHERE a.product_id=p.id) ORDER BY p.featured DESC,p.id DESC').all();
if(env.PUBLIC_CHECKOUT_ENABLED==="true"){
let open=false;
try{const response=await fetch("https://api.veriko.mx/v1/usage/summary",{headers:{Authorization:"Bearer "+env.VERIKO_API_KEY,Accept:"application/json"},redirect:"manual"});if(response.ok){const body=await response.json();const q=body.data?.attributes??body.data??body;open=Number.isSafeInteger(q.remaining)&&Number.isSafeInteger(q.limit)&&Number.isSafeInteger(q.used)&&q.remaining>0&&q.remaining===Math.max(0,q.limit-q.used);}}catch{}
if(!open)return out(r.results.map(p=>({...p,available_codes:0,payments_unavailable:true})));
}
return out(r.results);
}
if(request.method!=='POST')return out({error:'Método no permitido'},405);
if(request.headers.get('Origin')!==new URL(request.url).origin)return out({error:'Origen inválido'},403);
if(!env.ADMIN_PASSWORD||env.ADMIN_PASSWORD.length<20)return out({error:'Configuración pendiente'},503);
if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||''))return out({error:'Unsupported content type'},415);
const reader=request.body?.getReader();if(!reader)return out({error:'Missing body'},400);
let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>200000){await reader.cancel();return out({error:'Request too large'},413);}chunks.push(value);}
const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
let p;try{p=JSON.parse(new TextDecoder().decode(bytes));}catch{return out({error:'Invalid JSON'},400);}
if(!p||typeof p!=='object'||Array.isArray(p))return out({error:'Invalid body'},400);
const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const candidate=await crypto.subtle.importKey('raw',enc.encode(String(p.password||' ')),{name:'HMAC',hash:'SHA-256'},false,['sign']);
const msg=enc.encode('gamer-x-admin');const sig=await crypto.subtle.sign('HMAC',candidate,msg);
if(!await crypto.subtle.verify('HMAC',key,sig,msg))return out({error:'Contraseña incorrecta'},401);
if(p.action==='login')return out({ok:true});
if(p.action==='delete'){const id=Number(p.id);if(!Number.isSafeInteger(id)||id<1)return out({error:'Producto inválido'},400);await env.DB.prepare('CREATE TABLE IF NOT EXISTS gx_archived_products (product_id INTEGER PRIMARY KEY)').run();const existing=await env.DB.prepare('SELECT id FROM products WHERE id=?').bind(id).first();if(!existing)return out({error:'Producto no encontrado'},404);await env.DB.batch([env.DB.prepare('UPDATE products SET available=0,featured=0 WHERE id=?').bind(id),env.DB.prepare('INSERT OR IGNORE INTO gx_archived_products(product_id) VALUES (?)').bind(id)]);return out({ok:true});}
if(p.action!=='save')return out({error:'Acción inválida'},400);
const name=String(p.name||'').trim(),price=p.price_cents===null?null:Number(p.price_cents),img=String(p.image_url||'');
if(!name||name.length>200||price!==null&&(!Number.isSafeInteger(price)||price<0)||img&&!(/^https:\/\//i.test(img)&&img.length<=2000||/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(img)&&img.length<=160000))return out({error:'Datos inválidos'},400);
const original=p.original_price_cents==null?null:Number(p.original_price_cents);
if(original!==null&&(!Number.isSafeInteger(original)||price===null||original<=price))return out({error:'El precio normal debe ser mayor al precio de oferta'},400);
await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_product_offers (product_id INTEGER PRIMARY KEY, original_price_cents INTEGER NOT NULL)").run();
const vals=[name,String(p.description||'').slice(0,4000),String(p.category||''),String(p.platform||''),price,img,p.available?1:0,p.featured?1:0];
let savedId; if(p.id){const id=Number(p.id);if(!Number.isSafeInteger(id)||id<1)return out({error:'Producto inválido'},400);await env.DB.prepare('CREATE TABLE IF NOT EXISTS gx_archived_products (product_id INTEGER PRIMARY KEY)').run();const result=await env.DB.prepare('UPDATE products SET name=?,description=?,category=?,platform=?,price_cents=?,image_url=?,available=?,featured=? WHERE id=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=?)').bind(...vals,id,id).run();if(!result.meta?.changes)return out({error:'Producto no encontrado o retirado'},404);savedId=id;}
else {const result=await env.DB.prepare('INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) VALUES(?,?,?,?,?,?,?,?)').bind(...vals).run();savedId=result.meta.last_row_id;}
if(original===null)await env.DB.prepare("DELETE FROM gx_product_offers WHERE product_id=?").bind(savedId).run();else await env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) VALUES (?,?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind(savedId,original).run();
return out({ok:true});
}catch(e){return out({error:'No se pudo completar la operación'},500);}
}