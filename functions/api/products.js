import {securityLimited,securityHit,securityBlocked} from "../../lib/security.js";
import {sessionValid,sessionLogin,sessionLogout} from "../../lib/admin-session.js";
export async function onRequest({request,env}) {
const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
const out=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
try {
if(request.method==='GET') {await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_wallet_delivery(code_id TEXT PRIMARY KEY,purchase_id TEXT NOT NULL,product_id INTEGER NOT NULL,product_name TEXT NOT NULL,unit_price INTEGER NOT NULL,encrypted_code TEXT NOT NULL)").run();
await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_product_offers (product_id INTEGER PRIMARY KEY, original_price_cents INTEGER NOT NULL)").run();
await env.DB.prepare('CREATE TABLE IF NOT EXISTS gx_archived_products (product_id INTEGER PRIMARY KEY)').run();
await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_catalog_migrations (id TEXT PRIMARY KEY)").run();
const pendingFortniteMigration="fortnite-raptor-ned-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Fortnite – Paquete Ave rapaz campal","Código región Sudáfrica.","Complemento Digital","Xbox",13000,"",1,0,pendingFortniteMigration,"Fortnite – Paquete Ave rapaz campal"),
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Fortnite – Paquete Ned el Eterno","Código región Argentina.","Complemento Digital","Xbox",28000,"",1,0,pendingFortniteMigration,"Fortnite – Paquete Ned el Eterno"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,35000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=28000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Ned el Eterno",pendingFortniteMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(pendingFortniteMigration)]);
const fortnitePriceRevision="fortnite-raptor-ned-prices-v2";
await env.DB.batch([
env.DB.prepare("UPDATE products SET price_cents=15000 WHERE name=? AND platform='Xbox' AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Ave rapaz campal",fortnitePriceRevision),
env.DB.prepare("UPDATE products SET price_cents=35000 WHERE name=? AND platform='Xbox' AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Ned el Eterno",fortnitePriceRevision),
env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,45000 FROM products WHERE name=? AND platform='Xbox' AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind("Fortnite – Paquete Ned el Eterno",fortnitePriceRevision),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND platform='Xbox' AND price_cents=35000) AND EXISTS (SELECT 1 FROM products WHERE name=? AND platform='Xbox' AND price_cents=15000)").bind(fortnitePriceRevision,"Fortnite – Paquete Ned el Eterno","Fortnite – Paquete Ave rapaz campal")]);
const batmanMigration="fortnite-batman-za-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Fortnite – Paquete Caballero Encapuchado de Batman","Código región Sudáfrica.","Complemento Digital","Xbox",28000,"",1,0,batmanMigration,"Fortnite – Paquete Caballero Encapuchado de Batman"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,35000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=28000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Caballero Encapuchado de Batman",batmanMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(batmanMigration)]);
const darkReflectionsMigration="fortnite-dark-reflections-za-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Fortnite – Paquete Reflejos oscuros","Código región Sudáfrica.","Complemento Digital","Xbox",28000,"",1,0,darkReflectionsMigration,"Fortnite – Paquete Reflejos oscuros"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,35000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=28000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Reflejos oscuros",darkReflectionsMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(darkReflectionsMigration)]);
const clipMigration="fortnite-full-clip-ar-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Fortnite – Paquete Clip al completo","Código región Argentina.","Complemento Digital","Xbox",35000,"",1,0,clipMigration,"Fortnite – Paquete Clip al completo"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,45000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=35000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Clip al completo",clipMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(clipMigration)]);
const aliasMigration="fortnite-rogue-alias-ar-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Fortnite – Paquete Alias rebelde","Código región Argentina.","Complemento Digital","Xbox",18000,"",1,0,aliasMigration,"Fortnite – Paquete Alias rebelde"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,25000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=18000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Alias rebelde",aliasMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(aliasMigration)]);
const fridayMigration="friday-13th-ar-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Friday the 13th: The Game","Código región Argentina. Los servicios oficiales en línea finalizaron en 2024.","Videojuegos","Xbox",18000,"https://cdn.cloudflare.steamstatic.com/steam/apps/438740/library_600x900_2x.jpg",1,0,fridayMigration,"Friday the 13th: The Game"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,25000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=18000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Friday the 13th: The Game",fridayMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(fridayMigration)]);
const kartMigration="nickelodeon-kart-racers-ar-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Nickelodeon Kart Racers","Código región Argentina.","Videojuegos","Xbox",5000,"",1,0,kartMigration,"Nickelodeon Kart Racers"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,8000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=5000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Nickelodeon Kart Racers",kartMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(kartMigration)]);
const skateMigration="fortnite-skate-park-royalty-ar-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind("Fortnite – Paquete Amos del skatepark","Código región Argentina.","Complemento Digital","Xbox",35000,"",1,0,skateMigration,"Fortnite – Paquete Amos del skatepark"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,45000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=35000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Amos del skatepark",skateMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(skateMigration)]);
const waveMigration="wavebreaker-za-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox' AND description=?)").bind("Fortnite: Paquete Rompeolas","Código región Sudáfrica.","Videojuegos","Xbox",13000,"https://gocdkeys.com/assets/thumbnails/fortnite-the-wavebreaker-pack-600-v-bucks-xbox-one-2.webp",1,0,waveMigration,"Fortnite: Paquete Rompeolas","Código región Sudáfrica."),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(waveMigration)]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? COLLATE NOCASE AND platform='Xbox' AND description=? AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/1000084873.jpg","Fortnite: Paquete Rompeolas","Código región Sudáfrica.","wavebreaker-upload-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("wavebreaker-upload-v2")]);


const ridersMigration="riders-republic-ar-v1";
const ridersName="Riders Republic™";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(ridersName,"Código región Argentina.","Videojuegos","Xbox",12000,"https://cdn.cloudflare.steamstatic.com/steam/apps/2290180/library_600x900.jpg",1,0,ridersMigration,ridersName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,25000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=12000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(ridersName,ridersMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(ridersMigration)]);

const mw2019Migration="mw2019-standard-ar-v1";
const mw2019Name="Call of Duty®: Modern Warfare® (2019) - Edición Estándar";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(mw2019Name,"Código región Argentina.","Videojuegos","Xbox",25000,"https://store-images.s-microsoft.com/image/apps.52064.14393996338935986.84c4ee65-c726-49ae-925f-3dca581be2df.3e540e94-9e5a-41f5-9b00-c8f5190819f7?format=jpg&w=800",1,0,mw2019Migration,mw2019Name),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,35000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=25000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(mw2019Name,mw2019Migration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(mw2019Migration)]);

const forza4Migration="forza4-standard-ar-v1";
const forza4Name="Forza Horizon 4: Edición Estándar";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(forza4Name,"Código región Argentina.","Videojuegos","Xbox",38000,"https://cdn.cloudflare.steamstatic.com/steam/apps/1293830/library_600x900.jpg",1,0,forza4Migration,forza4Name),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,50000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=38000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(forza4Name,forza4Migration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(forza4Migration)]);

const cupheadStandardMigration="cuphead-standard-ar-v1";
const cupheadStandardName="Cuphead";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(cupheadStandardName,"Código región Argentina.","Videojuegos","Xbox",8000,"https://cdn.cloudflare.steamstatic.com/steam/apps/268910/library_600x900.jpg",1,0,cupheadStandardMigration,cupheadStandardName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=8000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(cupheadStandardName,cupheadStandardMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(cupheadStandardMigration)]);

const cookieMigration="cookie-cutter-ar-v1";
const cookieName="Cookie Cutter";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(cookieName,"Código región Argentina.","Videojuegos","Xbox",8000,"https://m.media-amazon.com/images/M/MV5BMWQ2ODY4NTQtN2Y1OS00ZjQ3LWFiMDctOWE5OWY1OWYwMGUzXkEyXkFqcGc%40._V1_.jpg",1,0,cookieMigration,cookieName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=8000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(cookieName,cookieMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(cookieMigration)]);

const demonMigration="demon-slayer-ar-v1";
const demonName="Demon Slayer -Kimetsu no Yaiba- The Hinokami Chronicles";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(demonName,"Código región Argentina.","Videojuegos","Xbox",15000,"https://cdn.cloudflare.steamstatic.com/steam/apps/1490890/library_600x900.jpg",1,0,demonMigration,demonName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,35000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=15000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(demonName,demonMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(demonMigration)]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? COLLATE NOCASE AND platform='Xbox' AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://cdn.mobygames.com/covers/10269773-demon-slayer-kimetsu-no-yaiba-the-hinokami-chronicles-xbox-one-f.jpg",demonName,"demon-cover-fix-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("demon-cover-fix-v2")]);


const witcherMigration="witcher3-ar-v1";
const witcherName="The Witcher 3: Wild Hunt";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(witcherName,"Código región Argentina.","Videojuegos","Xbox",12000,"https://cdn.cloudflare.steamstatic.com/steam/apps/292030/library_600x900.jpg",1,0,witcherMigration,witcherName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,25000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=12000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(witcherName,witcherMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(witcherMigration)]);

const avengersMigration="avengers-definitive-ar-v1";
const avengersName="Marvel's Avengers: Edición Definitiva";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(avengersName,"Código región Argentina.","Videojuegos","Xbox",25000,"https://store-images.s-microsoft.com/image/apps.14537.69399725068812250.1d94e8f9-dca3-45cb-ae76-cf49666fc4f0.c6617db0-de74-4fc0-a5dd-9824ce2338d6",1,0,avengersMigration,avengersName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,45000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=25000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(avengersName,avengersMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(avengersMigration)]);
const avengersMxMigration="avengers-definitive-mx-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT name,?,category,platform,?,image_url,1,0 FROM products WHERE name=? AND platform='Xbox' AND description='Código región Argentina.' AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? AND platform='Xbox' AND description=?) LIMIT 1").bind("Código región México.",35000,avengersName,avengersMxMigration,avengersName,"Código región México."),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,50000 FROM products WHERE name=? AND platform='Xbox' AND description=? AND price_cents=35000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(avengersName,"Código región México.",avengersMxMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(avengersMxMigration)]);


const ghostsMigration="cod-ghosts-ar-v1";
const ghostsName="Call of Duty®: Ghosts";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(ghostsName,"Código región Argentina.","Videojuegos","Xbox",8500,"https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/209160/library_600x900.jpg",1,0,ghostsMigration,ghostsName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=8500 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(ghostsName,ghostsMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(ghostsMigration)]);

const cupheadMigration="cuphead-dlc-ar-v1";
const cupheadName="Cuphead & The Delicious Last Course";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(cupheadName,"Código región Argentina.","Videojuegos","Xbox",18000,"https://cdn.mobygames.com/covers/10963086-cuphead-cuphead-the-delicious-last-course-windows-apps-front-cov.jpg",1,0,cupheadMigration,cupheadName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,25000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=18000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(cupheadName,cupheadMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(cupheadMigration)]);

const callistoMigration="callisto-one-ar-v1";
const callistoName="The Callisto Protocol (Xbox One)";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(callistoName,"Código región Argentina.","Videojuegos","Xbox",15000,"https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/1544020/library_600x900.jpg",1,0,callistoMigration,callistoName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,25000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=15000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(callistoName,callistoMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(callistoMigration)]);

const injusticeMigration="injustice2-ar-v1";
const injusticeName="Injustice 2";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(injusticeName,"Código región Argentina.","Videojuegos","Xbox",5000,"https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/627270/library_600x900.jpg",1,0,injusticeMigration,injusticeName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,10000 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox' AND price_cents=5000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(injusticeName,injusticeMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(injusticeMigration)]);

const xenoverseMigration="xenoverse-ar-v1";
const xenoverseName="DRAGON BALL XENOVERSE";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=? COLLATE NOCASE AND platform='Xbox')").bind(xenoverseName,"Código región Argentina.","Videojuegos","Xbox",7000,"https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/323470/library_600x900.jpg",1,0,xenoverseMigration,xenoverseName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=7000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(xenoverseName,xenoverseMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(xenoverseMigration)]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? COLLATE NOCASE AND platform='Xbox' AND image_url=? AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://cdn.cloudflare.steamstatic.com/steam/apps/323470/header.jpg",xenoverseName,"https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/323470/library_600x900.jpg","xenoverse-image-fix-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("xenoverse-image-fix-v2")]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? COLLATE NOCASE AND platform='Xbox' AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/apps.37967.68292053622539968.8ab068ca-8912-4f3d-98de-e2a724080d13.df562106-3fb3-48c8-9b76-3377b30bbb13.jpg",xenoverseName,"xenoverse-upload-image-v3"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("xenoverse-upload-image-v3")]);



const outlast2Migration="outlast2-ar-v1";
const outlast2Name="Outlast 2";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind(outlast2Name,"Código región Argentina.","Videojuegos","Xbox",6000,"https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/414700/library_600x900.jpg",1,0,outlast2Migration,outlast2Name),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=6000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(outlast2Name,outlast2Migration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(outlast2Migration)]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET price_cents=4000 WHERE name=? AND platform='Xbox' AND price_cents=6000 AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(outlast2Name,"outlast2-price-40-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("outlast2-price-40-v2")]);


const outlastMigration="outlast-bundle-ar-v1";
const outlastName="Outlast: Bundle of Terror";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind(outlastName,"Código región Argentina.","Videojuegos","Xbox",2500,"https://cdn.mobygames.com/covers/1782043-outlast-bundle-of-terror-playstation-4-front-cover.jpg",1,0,outlastMigration,outlastName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,8000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=2500 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(outlastName,outlastMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(outlastMigration)]);

const gearsHaloMigration="gears-halo-pack-ar-v1";
const gearsHaloName="Gears of War + Gears of War 4 + Halo 5";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind(gearsHaloName,"Código región Argentina.","Videojuegos","Xbox",9000,"https://gamer-x.pages.dev/gears-halo-pack.jpg",1,0,gearsHaloMigration,gearsHaloName),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=9000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(gearsHaloName,gearsHaloMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(gearsHaloMigration)]);
const gearsHaloPriceMigration="gears-halo-pack-ar-price-v2";
await env.DB.batch([
env.DB.prepare("UPDATE products SET price_cents=18000 WHERE name=? AND platform='Xbox' AND price_cents=9000 AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind(gearsHaloName,gearsHaloPriceMigration),
env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,35000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=18000 AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind(gearsHaloName,gearsHaloPriceMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(gearsHaloPriceMigration)]);


const vixMigration="vix-premium-year-20261217-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("ViX Premium, 1 perfil, 1 dispositivo","Plan de un año con garantía de un mes.","Suscripciones","ViX",5000,"https://images.rappi.com/products/1709517607109_1709517605701_1709517605084.png",1,0,vixMigration,"ViX Premium, 1 perfil, 1 dispositivo"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(vixMigration)]);
const ps200Migration="ps200-mx-20261217-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Tarjeta de regalo PlayStation 200 pesos","Código región MX.","Tarjetas de regalo","PlayStation",15000,"https://gamer-x.pages.dev/file_0000000097c081f59ef6d2d75cae86b4.png",1,0,ps200Migration,"Tarjeta de regalo PlayStation 200 pesos"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,20000 FROM products WHERE name=? AND price_cents=15000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Tarjeta de regalo PlayStation 200 pesos",ps200Migration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(ps200Migration)]);
const polarMigration="polar-legends-mx-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Fortnite – Paquete de leyendas polares","Código región MX.","Complemento Digital","Xbox",20000,"https://gamer-x.pages.dev/ES-MX_FNECO38-11_RMT_PolarLegends_EGS_Portrait_1200x1600_1200x1600-a303ebefcc5cafb6ab8abfbeb69358aa%20(1).jpeg",1,0,polarMigration,"Fortnite – Paquete de leyendas polares"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,30000 FROM products WHERE name=? AND price_cents=20000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete de leyendas polares",polarMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(polarMigration)]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/ES-MX_FNECO38-11_RMT_PolarLegends_EGS_Portrait_1200x1600_1200x1600-a303ebefcc5cafb6ab8abfbeb69358aa%20(1).jpeg","Fortnite – Paquete de leyendas polares","polar-cover-upload-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=?)").bind("polar-cover-upload-v2","Fortnite – Paquete de leyendas polares","https://gamer-x.pages.dev/ES-MX_FNECO38-11_RMT_PolarLegends_EGS_Portrait_1200x1600_1200x1600-a303ebefcc5cafb6ab8abfbeb69358aa%20(1).jpeg")]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET price_cents=23000 WHERE name=? AND platform='Xbox' AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete de leyendas polares","polar-price-230-v3"),
env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,30000 FROM products WHERE name=? AND platform='Xbox' AND price_cents=23000 AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind("Fortnite – Paquete de leyendas polares","polar-price-230-v3"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND platform='Xbox' AND price_cents=23000)").bind("polar-price-230-v3","Fortnite – Paquete de leyendas polares")]);
const agencyMigration="agency-renegades-mx-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Fortnite – Paquete Renegados de la agencia","Código región MX.","Complemento Digital","Xbox",28000,"https://image.api.playstation.com/vulcan/ap/rnd/202209/2921/9zW0p4ErrjBorkQCoZxs8Iai.png",1,0,agencyMigration,"Fortnite – Paquete Renegados de la agencia"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,35000 FROM products WHERE name=? AND price_cents=28000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Renegados de la agencia",agencyMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(agencyMigration)]);
const summerMigration="summer-legends-tr-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Fortnite – Paquete de leyendas de verano","Código región Turquía.","Complemento Digital","Xbox",20000,"https://gamer-x.pages.dev/images%20-%202026-12-17T172703.173.jpeg",1,0,summerMigration,"Fortnite – Paquete de leyendas de verano"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,30000 FROM products WHERE name=? AND price_cents=20000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete de leyendas de verano",summerMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(summerMigration)]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/images%20-%202026-12-17T172703.173.jpeg","Fortnite – Paquete de leyendas de verano","summer-cover-upload-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=?)").bind("summer-cover-upload-v2","Fortnite – Paquete de leyendas de verano","https://gamer-x.pages.dev/images%20-%202026-12-17T172703.173.jpeg")]);
const enginesMigration="intrepid-engines-tr-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Fortnite – Paquete Motores intrépidos","Código región Turquía.","Complemento Digital","Xbox",12000,"https://gamer-x.pages.dev/ES-MX_24BR_IntrepidEnginesPack_StoreArt_EGS_1200x1600_1200x1600-3192d9b1d95bc2a4a922ef5fdc655765.jpeg",1,0,enginesMigration,"Fortnite – Paquete Motores intrépidos"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND price_cents=12000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Motores intrépidos",enginesMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(enginesMigration)]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/ES-MX_24BR_IntrepidEnginesPack_StoreArt_EGS_1200x1600_1200x1600-3192d9b1d95bc2a4a922ef5fdc655765.jpeg","Fortnite – Paquete Motores intrépidos","engines-cover-upload-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=?)").bind("engines-cover-upload-v2","Fortnite – Paquete Motores intrépidos","https://gamer-x.pages.dev/ES-MX_24BR_IntrepidEnginesPack_StoreArt_EGS_1200x1600_1200x1600-3192d9b1d95bc2a4a922ef5fdc655765.jpeg")]);
const reTripleMigration="resident-evil-triple-mx-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Resident Evil Pack Triple","Código región MX.","Videojuegos","Xbox",18000,"https://store-images.s-microsoft.com/image/apps.18974.70908669109185541.6abc8ced-1772-4025-845a-9015e3306548.1cf5df6c-ed62-48a5-ac39-9145ac226542?format=jpg&h=720&w=720",1,0,reTripleMigration,"Resident Evil Pack Triple"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,25000 FROM products WHERE name=? AND price_cents=18000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Resident Evil Pack Triple",reTripleMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(reTripleMigration)]);
const lnMigration="little-nightmares-ar-v1";
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Little Nightmares","Código región Argentina.","Videojuegos","Xbox",5000,"https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/424840/library_600x900.jpg",1,0,lnMigration,"Little Nightmares"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,10000 FROM products WHERE name=? AND price_cents=5000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Little Nightmares",lnMigration),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(lnMigration)]);
const magmaMigration="magma-masters-ar-20261217";
if(!await env.DB.prepare("SELECT id FROM gx_catalog_migrations WHERE id=?").bind(magmaMigration).first()){
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Fortnite – Paquete Maestros del magma","Código región Argentina.","Complemento Digital","Xbox",15000,"https://cdn1.epicgames.com/offer/fn/ES-MX_FNECO_30-10_SummerLegendsPack_EGS_1200x1600_1200x1600-2d4751286cac9049df7cf8c1fe7b850e",1,0,magmaMigration,"Fortnite – Paquete Maestros del magma"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,20000 FROM products WHERE name=?").bind("Fortnite – Paquete Maestros del magma"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind(magmaMigration)
]);}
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
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Fortnite – Paquete Diva de Diamantes","Código región Sudáfrica.","Complemento Digital","Xbox",12000,"https://cdn1.epicgames.com/offer/fn/ES-MX_FNECO_38-00_RMT_DiamondDivaPack_EGS_Portrait_1200x1600_1200x1600-80f1e0baf293312085d909a6608dd597",1,0,"fortnite-diva-za-v1","Fortnite – Paquete Diva de Diamantes"),
env.DB.prepare("INSERT OR IGNORE INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND price_cents=12000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Fortnite – Paquete Diva de Diamantes","fortnite-diva-za-v1"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=?)").bind("fortnite-diva-za-v1","Fortnite – Paquete Diva de Diamantes","https://cdn1.epicgames.com/offer/fn/ES-MX_FNECO_38-00_RMT_DiamondDivaPack_EGS_Portrait_1200x1600_1200x1600-80f1e0baf293312085d909a6608dd597")]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET name=?,description=?,price_cents=?,image_url=? WHERE lower(trim(name))='dead island 2' AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_codes WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=p.id))").bind("Dying Light Essential Edition","Código región México.",8000,"https://images.prom.ua/6765329828_w640_h640_dying-light-essentials.jpg","dying-light-edit-v2","Dying Light Essential Edition"),
env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND price_cents=8000 AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind("Dying Light Essential Edition","dying-light-edit-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND price_cents=8000)").bind("dying-light-edit-v2","Dying Light Essential Edition")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM products WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id)) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Dying Light Essential Edition","Código región México.","Videojuegos","Xbox",8000,"https://cdn.cloudflare.steamstatic.com/steam/apps/239140/library_600x900.jpg",1,0,"Dying Light Essential Edition","dying-light-final-v3"),
env.DB.prepare("UPDATE products SET description=?,price_cents=?,image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Código región México.",8000,"https://cdn.cloudflare.steamstatic.com/steam/apps/239140/library_600x900.jpg","Dying Light Essential Edition","dying-light-final-v3"),
env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,15000 FROM products WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind("Dying Light Essential Edition","dying-light-final-v3"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=?)").bind("dying-light-final-v3","Dying Light Essential Edition","https://cdn.cloudflare.steamstatic.com/steam/apps/239140/library_600x900.jpg")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM products WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id)) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Tarjeta de regalo de Fortnite – $200","Código región MX para canjear en tu cuenta de Epic Games.","Tarjetas de regalo","Epic Games",15000,"",1,0,"Tarjeta de regalo de Fortnite – $200","fortnite-gift-200-mx-v1"),
env.DB.prepare("INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,20000 FROM products WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents").bind("Tarjeta de regalo de Fortnite – $200","fortnite-gift-200-mx-v1"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id))").bind("fortnite-gift-200-mx-v1","Tarjeta de regalo de Fortnite – $200")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/catrin-outfit-mobile-es-mx.webp","Tarjeta de regalo de Fortnite – $200","fortnite-gift-200-cover-v1"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id))").bind("fortnite-gift-200-cover-v1","Tarjeta de regalo de Fortnite – $200","https://gamer-x.pages.dev/catrin-outfit-mobile-es-mx.webp")]);
await env.DB.batch([
env.DB.prepare("INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?) AND NOT EXISTS (SELECT 1 FROM products WHERE name=?)").bind("Tarjeta de regalo de PlayStation de 300 pesos","Código región MX.","Tarjetas de regalo","PlayStation",22000,"https://gamer-x.pages.dev/file_00000000dc4c81f59be3c9467a58efe2.png",1,0,"playstation-gift-300-mx-v1","Tarjeta de regalo de PlayStation de 300 pesos"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=?)").bind("playstation-gift-300-mx-v1","Tarjeta de regalo de PlayStation de 300 pesos")]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET image_url=? WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("https://gamer-x.pages.dev/file_00000000dc4c81f59be3c9467a58efe2.png","Tarjeta de regalo de PlayStation de 300 pesos","playstation-gift-300-cover-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND image_url=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id))").bind("playstation-gift-300-cover-v2","Tarjeta de regalo de PlayStation de 300 pesos","https://gamer-x.pages.dev/file_00000000dc4c81f59be3c9467a58efe2.png")]);
await env.DB.batch([env.DB.prepare("UPDATE products SET available=0 WHERE name=? AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Xbox Game Pass Essential – 1 mes","essential-sold-out-manual-v1"),env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) SELECT ? WHERE EXISTS (SELECT 1 FROM products WHERE name=? AND available=0)").bind("essential-sold-out-manual-v1","Xbox Game Pass Essential – 1 mes")]);
await env.DB.batch([
env.DB.prepare("UPDATE products SET category=? WHERE lower(name) LIKE '%fortnite%' AND lower(name) NOT LIKE '%tarjeta%regalo%' AND lower(name) NOT LIKE '%monedas%' AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=products.id) AND NOT EXISTS (SELECT 1 FROM gx_catalog_migrations WHERE id=?)").bind("Complemento Digital","fortnite-addons-category-v2"),
env.DB.prepare("INSERT OR IGNORE INTO gx_catalog_migrations(id) VALUES (?)").bind("fortnite-addons-category-v2")]);
const r=await env.DB.prepare('SELECT p.*, (SELECT original_price_cents FROM gx_product_offers WHERE product_id=p.id) AS original_price_cents, MAX(0,COALESCE(s.available_codes,0)-(SELECT COUNT(*) FROM gx_wallet_delivery d WHERE d.product_id=p.id)) AS available_codes FROM products p LEFT JOIN gx_public_stock s ON s.product_id=p.id WHERE NOT EXISTS (SELECT 1 FROM gx_archived_products a WHERE a.product_id=p.id) ORDER BY p.featured DESC,p.id DESC').all();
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
if(p.action==='logout')return sessionLogout(request,env);if(p.action==='session')return await sessionValid(request,env)?out({ok:true}):out({error:'Sesión vencida'},401);if(p.action==='login'||!await sessionValid(request,env)){if(await securityBlocked(request,env)){await securityHit(request,env,'admin_failure');return out({error:'Acceso bloqueado'},403);}if(await securityLimited(request,env))return out({error:'Demasiados intentos. Espera 15 minutos.'},429);const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const candidate=await crypto.subtle.importKey('raw',enc.encode(String(p.password||' ')),{name:'HMAC',hash:'SHA-256'},false,['sign']);
const msg=enc.encode('gamer-x-admin');const sig=await crypto.subtle.sign('HMAC',candidate,msg);
if(!await crypto.subtle.verify('HMAC',key,sig,msg)){await securityHit(request,env,'admin_failure');return out({error:'Contraseña incorrecta'},401);}
if(p.action==='login'){await securityHit(request,env,'admin_success').catch(()=>{});return sessionLogin(request,env);}}
if(p.action==='delete'){const id=Number(p.id);if(!Number.isSafeInteger(id)||id<1)return out({error:'Producto inválido'},400);await env.DB.prepare('CREATE TABLE IF NOT EXISTS gx_archived_products (product_id INTEGER PRIMARY KEY)').run();const existing=await env.DB.prepare('SELECT id FROM products WHERE id=?').bind(id).first();if(!existing)return out({error:'Producto no encontrado'},404);await env.DB.batch([env.DB.prepare('UPDATE products SET available=0,featured=0 WHERE id=?').bind(id),env.DB.prepare('INSERT OR IGNORE INTO gx_archived_products(product_id) VALUES (?)').bind(id)]);return out({ok:true});}
if(p.action==='setAvailability'){
const id=Number(p.id);if(!Number.isSafeInteger(id)||id<1||typeof p.available!=='boolean')return out({error:'Datos inválidos'},400);
await env.DB.prepare('CREATE TABLE IF NOT EXISTS gx_archived_products (product_id INTEGER PRIMARY KEY)').run();
const result=await env.DB.prepare('UPDATE products SET available=? WHERE id=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=?)').bind(p.available?1:0,id,id).run();
if(!result.meta?.changes)return out({error:'Producto no encontrado o retirado'},404);
return out({ok:true,available:p.available});
}
if(p.action!=='save')return out({error:'Acción inválida'},400);
const name=String(p.name||'').trim(),price=p.price_cents===null?null:Number(p.price_cents),img=String(p.image_url||'');
if(!name||name.length>200||price!==null&&(!Number.isSafeInteger(price)||price<0)||img&&!(/^https:\/\//i.test(img)&&img.length<=2000||/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(img)&&img.length<=160000))return out({error:'Datos inválidos'},400);
const original=p.original_price_cents==null?null:Number(p.original_price_cents);
if(original!==null&&(!Number.isSafeInteger(original)||price===null||original<=price))return out({error:'El precio normal debe ser mayor al precio de oferta'},400);
await env.DB.prepare("CREATE TABLE IF NOT EXISTS gx_product_offers (product_id INTEGER PRIMARY KEY, original_price_cents INTEGER NOT NULL)").run();
const vals=[name,String(p.description||'').slice(0,4000),String(p.category||''),String(p.platform||''),price,img,p.available?1:0,p.featured?1:0];
let savedId;
if(p.id){
 const id=Number(p.id);if(!Number.isSafeInteger(id)||id<1)return out({error:'Producto inválido'},400);
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS gx_archived_products (product_id INTEGER PRIMARY KEY)').run();
 const exists=await env.DB.prepare('SELECT id FROM products WHERE id=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=?)').bind(id,id).first();
 if(!exists)return out({error:'Producto no encontrado o retirado'},404);
 const offer=original===null?env.DB.prepare('DELETE FROM gx_product_offers WHERE product_id=?').bind(id):env.DB.prepare('INSERT INTO gx_product_offers(product_id,original_price_cents) SELECT id,? FROM products WHERE id=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=?) ON CONFLICT(product_id) DO UPDATE SET original_price_cents=excluded.original_price_cents').bind(original,id,id);
 await env.DB.batch([env.DB.prepare('UPDATE products SET name=?,description=?,category=?,platform=?,price_cents=?,image_url=?,available=?,featured=? WHERE id=? AND NOT EXISTS (SELECT 1 FROM gx_archived_products WHERE product_id=?)').bind(...vals,id,id),offer]);savedId=id;
}else{
 const insert=env.DB.prepare('INSERT INTO products(name,description,category,platform,price_cents,image_url,available,featured) VALUES(?,?,?,?,?,?,?,?)').bind(...vals);
 const results=await env.DB.batch(original===null?[insert]:[insert,env.DB.prepare('INSERT INTO gx_product_offers(product_id,original_price_cents) VALUES(last_insert_rowid(),?)').bind(original)]);
 savedId=results[0].meta.last_row_id;
}
const saved=await env.DB.prepare('SELECT p.price_cents,o.original_price_cents FROM products p LEFT JOIN gx_product_offers o ON o.product_id=p.id WHERE p.id=?').bind(savedId).first();
if(!saved||saved.price_cents!==price||(saved.original_price_cents??null)!==original)return out({error:'No se pudo verificar el precio guardado'},500);
return out({ok:true});
}catch(e){return out({error:'No se pudo completar la operación'},500);}
}