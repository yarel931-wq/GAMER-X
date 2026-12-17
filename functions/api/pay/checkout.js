
const enc = new TextEncoder();

const out = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });

async function hash(value) {
  const bytes = await crypto.subtle.digest(
    "SHA-256", enc.encode(value)
  );
  return Array.from(new Uint8Array(bytes),
    b => b.toString(16).padStart(2, "0")
  ).join("");
}

function paymentDate(timestamp) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date(timestamp * 1000));
}

async function decryptCode(env, row) {
  const base = await crypto.subtle.importKey(
    "raw",
    enc.encode(env.CATALOG_TOKEN),
    "HKDF",
    false,
    ["deriveKey"]
  );

  const aes = await crypto.subtle.deriveKey({
    name: "HKDF",
    hash: "SHA-256",
    salt: enc.encode("GAMER-X-inventory-v1"),
    info: enc.encode("encryption")
  }, base, {
    name: "AES-GCM",
    length: 256
  }, false, ["decrypt"]);

  const [version, iv, cipher] =
    row.encrypted_code.split(":");

  if (version !== "v1") {
    throw new Error("Código incompatible");
  }

  const bytes = x =>
    Uint8Array.from(atob(x), c => c.charCodeAt(0));

  const plain = await crypto.subtle.decrypt({
    name: "AES-GCM",
    iv: bytes(iv),
    additionalData: enc.encode(
      row.product_id + ":" + row.code_id
    )
  }, aes, bytes(cipher));

  return new TextDecoder().decode(plain);
}

async function receipt(env, order) {
  const db = env.DB;
  const delivery = await db.prepare("SELECT MAX(r.delivered_at) AS delivered_at FROM gx_code_reservations r JOIN gx_checkout_items i ON i.id=r.item_id WHERE i.checkout_id=?").bind(order.id).first();
  const deliveredAt=Number(delivery?.delivered_at);
  if(!Number.isSafeInteger(deliveredAt)||deliveredAt<=0)return out({status:"review",error:"Entrega pendiente de revisión"},409);
  const receiptExpires=deliveredAt+3600;
  if(Date.now()/1000>=receiptExpires)return out({status:"receipt_expired",receipt_expires_at:receiptExpires,reference:order.reference,error:"El plazo de una hora para consultar tus códigos y comprobante terminó."},410);

  const items = await db.prepare(`
    SELECT *
    FROM gx_checkout_items
    WHERE checkout_id = ?
  `).bind(order.id).all();

  const products = [];

  for (const item of items.results) {
    const codes = await db.prepare(`
      SELECT c.id AS code_id,
             c.product_id,
             c.encrypted_code
      FROM gx_code_reservations r
      JOIN gx_codes c ON c.id = r.code_id
      WHERE r.item_id = ?
        AND r.delivered_at IS NOT NULL
        AND c.product_id = ?
    `).bind(item.id, item.product_id).all();

    if (codes.results.length !== item.quantity) {
      return out({
        status: "review",
        error: "Entrega pendiente de revisión"
      }, 409);
    }

    const delivered = [];

    for (const code of codes.results) {
      delivered.push(await decryptCode(env, code));
    }

    products.push({
      product_id: item.product_id,
      name: item.product_name,
      image_url: item.image_url || "",
      image: item.image_url || "/producto/" + item.product_id + "/imagen",
      region: item.region,
      quantity: item.quantity,
      price_cents: item.price_cents,
      subtotal_cents:
        item.price_cents * item.quantity,
      codes: delivered
    });
  }

  return out({
    status: "delivered",
    receipt_expires_at: receiptExpires,
    order_id: order.id,
    reference: order.reference,
    total_cents: order.total_cents,
    products
  });
}

async function quotaAvailable(env) {
  try {
    const r = await fetch("https://api.veriko.mx/v1/usage/summary", {
      headers: {Authorization:"Bearer "+env.VERIKO_API_KEY, Accept:"application/json"},
      redirect:"manual"
    });
    if (!r.ok) return null;
    const body = await r.json();
    const q = body.data?.attributes ?? body.data ?? body;
    if (!Number.isSafeInteger(q.remaining) || q.remaining < 0 ||
        !Number.isSafeInteger(q.limit) || !Number.isSafeInteger(q.used) ||
        q.remaining !== Math.max(0,q.limit-q.used)) return null;
    return q.remaining;
  } catch { return null; }
}

async function createOrder(env, p) {
  const db = env.DB;

  if (!Array.isArray(p.items) ||
      p.items.length < 1 ||
      p.items.length > 20) {
    return out({ error: "Carrito inválido" }, 400);
  }

  // Release only expired, undelivered reservations without an active validation.
  // Orders with a submitted validation remain reserved for reconciliation.
  await db.prepare(`
    DELETE FROM gx_code_reservations
    WHERE expires_at <= unixepoch()
      AND delivered_at IS NULL
      AND item_id IN (
        SELECT i.id FROM gx_checkout_items i
        JOIN gx_checkouts o ON o.id = i.checkout_id
        WHERE o.status = 'pending'
          AND o.expires_at <= unixepoch()
          AND o.validation_id IS NULL
      )
  `).run();

  const quantities = new Map();

  for (const value of p.items) {
    const id = Number(value);

    if (!Number.isSafeInteger(id) || id < 1) {
      return out({ error: "Producto inválido" }, 400);
    }

    quantities.set(
      id, (quantities.get(id) || 0) + 1
    );
  }

  const remaining = await quotaAvailable(env);
  if (remaining === null || remaining === 0) return out({
    error:"Pagos temporalmente no disponibles. No realices transferencias."
  },503);

  const orderId = crypto.randomUUID();
  const token =
    crypto.randomUUID() + crypto.randomUUID();

  const tokenHash = await hash(token);

  const reference = 1000000 +
    crypto.getRandomValues(
      new Uint32Array(1)
    )[0] % 9000000;

  const expires =
    Math.floor(Date.now() / 1000) + 300;

  let total = 0;
  const items = [];

  for (const [id, quantity] of quantities) {
    const product = await db.prepare(`
      SELECT p.*, s.available_codes
      FROM products p
      JOIN gx_public_stock s
        ON s.product_id = p.id
      WHERE p.id = ?
    `).bind(id).first();

    if (!product ||
        !product.available ||
        product.available_codes < quantity ||
        !Number.isSafeInteger(product.price_cents) ||
        product.price_cents <= 0) {
      return out({
        error: "Producto agotado o no disponible",
        product_id: id
      }, 409);
    }

    total += product.price_cents * quantity;

    items.push({
      id: crypto.randomUUID(),
      product_id: id,
      name: product.name,
      image_url: product.image_url || "",
      region: product.platform || "",
      price_cents: product.price_cents,
      quantity
    });
  }

  const statements = [
    db.prepare(`
      INSERT INTO gx_checkouts
      (id, token_hash, reference, total_cents,
       status, expires_at)
      SELECT ?, ?, ?, ?, 'pending', ? WHERE (SELECT COUNT(*) FROM gx_checkouts WHERE status='pending' AND validation_id IS NULL AND expires_at > unixepoch() AND total_cents > 0) < ? AND NOT EXISTS (SELECT 1 FROM gx_checkouts WHERE reference = ?)
    `).bind(
      orderId, tokenHash, reference, total, expires, remaining, reference
    )
  ];

  for (const item of items) {
    statements.push(
      db.prepare(`
        INSERT INTO gx_checkout_items
        (id, checkout_id, product_id, product_name,
         image_url, region, price_cents, quantity)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        item.id, orderId, item.product_id,
        item.name, item.image_url, item.region,
        item.price_cents, item.quantity
      )
    );

    for (let n = 0; n < item.quantity; n++) {
      statements.push(
        db.prepare(`
          INSERT INTO gx_code_reservations
          (code_id, item_id, expires_at)
          SELECT c.id, ?, ?
          FROM gx_codes c
          WHERE c.product_id = ?
            AND c.order_id IS NULL
            AND NOT EXISTS (
              SELECT 1
              FROM gx_code_reservations r
              WHERE r.code_id = c.id
            )
          ORDER BY c.created_at, c.id
          LIMIT 1
        `).bind(item.id, expires, item.product_id)
      );
    }
  }

  statements.push(
    db.prepare(`
      UPDATE gx_checkouts
      SET total_cents = CASE
        WHEN (
          SELECT COUNT(*)
          FROM gx_code_reservations r
          JOIN gx_checkout_items i
            ON i.id = r.item_id
          WHERE i.checkout_id = ?
        ) = ?
        THEN total_cents
        ELSE 0
      END
      WHERE id = ?
    `).bind(orderId, p.items.length, orderId)
  );

  statements.push(
    db.prepare(`
      DELETE FROM gx_code_reservations
      WHERE delivered_at IS NULL
        AND item_id IN (
          SELECT i.id FROM gx_checkout_items i
          JOIN gx_checkouts o ON o.id = i.checkout_id
          WHERE o.id = ? AND o.total_cents = 0
        )
    `).bind(orderId)
  );

  try {
    await db.batch(statements);
  } catch (error) {
    return out({error:"No se pudo reservar el pedido. Actualiza el carrito e inténtalo nuevamente. No realices transferencias."},409);
  }

  const saved = await db.prepare(`
    SELECT total_cents FROM gx_checkouts WHERE id = ?
  `).bind(orderId).first();

  if (!saved || saved.total_cents !== total) {
    return out({ error: "Inventario insuficiente. No transfieras." }, 409);
  }

  return out({
    status: "reserved",
    order_id: orderId,
    token,
    reference,
    total_cents: total,
    expires_at: expires,
    clabe: env.SPEI_RECIPIENT_CLABE,
    bank: "Spin by OXXO",
    beneficiary: "GAMER X Pay",
    items
  });
}

async function validatePayment(env, order, p) {
  const db = env.DB;

  const headers = {
    Authorization: "Bearer " + env.VERIKO_API_KEY,
    Accept: "application/json",
    "Content-Type": "application/json"
  };

  let vid = order.validation_id;

  if (!vid) {
    if (p.action !== "validate") {
      return out({ status: order.expires_at <= Date.now()/1000 ? "expired" : "pending" });
    }

    if (order.expires_at <= Date.now() / 1000) {
      return out({
        status: "review",
        error: "Reserva vencida. No transfieras."
      }, 409);
    }

    const bank = String(p.bank || "").trim();

    if (!/^[\p{L}\d .&-]{2,80}$/u.test(bank)) {
      return out({ error: "Selecciona tu banco" }, 400);
    }

    const tracking = String(p.tracking_key || "").trim().toUpperCase();
    if (p.method === "tracking" && !/^[A-Z0-9 ._/-]{1,30}$/.test(tracking)) return out({error:"Clave de rastreo inválida"},400);
    if (!["reference","tracking"].includes(p.method)) return out({error:"Selecciona el método de validación"},400);
    if (p.method === "tracking") {
      const used = await db.prepare(`SELECT 1 FROM gx_checkouts WHERE UPPER(TRIM(transfer_identity)) = ? UNION ALL SELECT 1 FROM gx_orders WHERE UPPER(TRIM(transfer_identity)) = ? LIMIT 1`).bind(tracking, tracking).first();
      if (used) return out({status:"review",error:"Esta transferencia ya fue utilizada. No se entregarán códigos adicionales."},409);
    }
    // Persist the submitted tracking key before contacting the payment provider.
    // The primary key makes concurrent claims by different orders impossible.
    if (p.method === "tracking") {
      await db.prepare("CREATE TABLE IF NOT EXISTS gx_tracking_claims (tracking_key TEXT PRIMARY KEY, checkout_id TEXT NOT NULL, created_at INTEGER NOT NULL DEFAULT (unixepoch()))").run();
      await db.prepare("INSERT INTO gx_tracking_claims (tracking_key, checkout_id) VALUES (?, ?) ON CONFLICT(tracking_key) DO NOTHING").bind(tracking, order.id).run();
      const claim = await db.prepare("SELECT checkout_id FROM gx_tracking_claims WHERE tracking_key = ?").bind(tracking).first();
      if (claim?.checkout_id !== order.id) return out({status:"review",error:"Clave de rastreo vinculada a otro pedido. Contacta a soporte."},409);
    }
    const body = JSON.stringify({
      send_date: paymentDate(order.created_at),
      amount: order.total_cents / 100,
      ...(p.method === "tracking" ? {tracking_key: tracking} : {numeric_reference: String(order.reference)}),
      sender_bank: bank,
      beneficiary_account: env.SPEI_RECIPIENT_CLABE,
      client_ref: order.id
    });

    const response = await fetch(
      "https://api.veriko.mx/v1/validate?async=1",
      {
        method: "POST",
        headers: {
          ...headers,
          "Idempotency-Key": order.id
        },
        redirect: "manual",
        body
      }
    );

    if (!response.ok) {
      return out({
        error: "No se pudo iniciar la validación"
      }, 502);
    }

    const data = await response.json();

    vid = data.data?.id ||
          data.validation_id ||
          data.data?.validation_id;

    if (!/^[a-f0-9-]{36}$/i.test(vid || "")) {
      return out({
        error: "Validación no reconocida"
      }, 502);
    }

    await db.prepare(`
      UPDATE gx_checkouts
      SET validation_id = ?
      WHERE id = ?
        AND validation_id IS NULL
    `).bind(vid, order.id).run();

    const current = await db.prepare(`
      SELECT validation_id
      FROM gx_checkouts
      WHERE id = ?
    `).bind(order.id).first();

    vid = current.validation_id;
  }

  const response = await fetch(
    "https://api.veriko.mx/v1/validations/" +
    encodeURIComponent(vid),
    { headers, redirect: "manual" }
  );

  if (!response.ok) {
    return out({ status: "pending" }, 502);
  }

  const data = await response.json();
  const a = data.data?.attributes;
  const b = a?.banxico_result;
  const q = a?.request_data;

  if (a?.status !== "valid" ||
      a?.banxico_status !== "valid") {
    return out({
      status: a?.status || "pending"
    });
  }

  if (data.data.id !== vid ||
      a.is_playground !== false ||
      a.account_cross_checked !== true ||
      q?.client_ref !== order.id ||
      (!q?.tracking_key && String(q?.numeric_reference) !== String(order.reference)) ||
      String(b?.beneficiaryAccount) !==
        env.SPEI_RECIPIENT_CLABE ||
      Number(b?.amount) !==
        order.total_cents / 100 ||
      !b?.trackingKey ||
      !b?.senderBank ||
      !b?.operationDate ||
      !b?.digitalSignature) {
    return out({
      status: "review",
      error: "El pago requiere revisión"
    }, 409);
  }

  // No entregar si la referencia y fecha del CEP
  // no se pueden comprobar inequívocamente.
  const cepReference =
    b.numericReference ?? b.reference;

  const cepDate = String(b.operationDate)
    .replace(/-/g, "");

  if ((q?.tracking_key ? String(q.tracking_key).trim().toUpperCase() !== String(b.trackingKey).trim().toUpperCase() : String(cepReference) !== String(order.reference)) ||
      cepDate !== paymentDate(order.created_at)
        .replace(/-/g, "")) {
    return out({
      status: "review",
      error: "Referencia o fecha del CEP pendiente de revisión"
    }, 409);
  }

  // CEP processingTime is Mexico City local time (UTC-06 for current orders).
  // Fail closed when the bank cannot establish the payment time.
  const time = String(b.processingTime || "");
  const date = String(b.operationDate || "");
  const paidAt = /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(time)
    ? Date.parse(date + "T" + time + "-06:00") / 1000 : NaN;
  if (!Number.isFinite(paidAt) || paidAt < Number(order.created_at) ||
      paidAt > Number(order.expires_at) || paidAt > Date.now()/1000 ||
      a.normalized_data?.duplicate_of) {
    return out({status:"review",error:"Hora del CEP o pago previo requiere revisión"},409);
  }

  const identity = String(b.trackingKey)
    .trim().toUpperCase();

  await db.prepare("CREATE TABLE IF NOT EXISTS gx_tracking_claims (tracking_key TEXT PRIMARY KEY, checkout_id TEXT NOT NULL, created_at INTEGER NOT NULL DEFAULT (unixepoch()))").run();
  await db.prepare("INSERT INTO gx_tracking_claims (tracking_key, checkout_id) VALUES (?, ?) ON CONFLICT(tracking_key) DO NOTHING").bind(identity, order.id).run();
  const confirmedClaim = await db.prepare("SELECT checkout_id FROM gx_tracking_claims WHERE tracking_key = ?").bind(identity).first();
  if (confirmedClaim?.checkout_id !== order.id) return out({status:"review",error:"Transferencia vinculada a otro pedido. Contacta a soporte."},409);

  await db.batch([
    db.prepare(`
      UPDATE gx_checkouts
      SET status = 'verified',
          transfer_identity = ?,
          verified_at = unixepoch()
      WHERE id = ?
        AND status = 'pending'
        AND validation_id = ?
        AND NOT EXISTS (
          SELECT 1 FROM gx_orders
          WHERE UPPER(TRIM(transfer_identity)) = ?
        )
        AND NOT EXISTS (
          SELECT 1 FROM gx_checkouts other
          WHERE other.id <> gx_checkouts.id
            AND UPPER(TRIM(other.transfer_identity)) = ?
        )
        AND NOT EXISTS (
          SELECT 1
          FROM gx_checkout_items i
          WHERE i.checkout_id = gx_checkouts.id
            AND i.quantity != (
              SELECT COUNT(*)
              FROM gx_code_reservations r
              JOIN gx_codes c ON c.id = r.code_id
              WHERE r.item_id = i.id
                AND c.product_id = i.product_id
                AND c.order_id IS NULL
            )
        )
    `).bind(identity, order.id, vid, identity, identity),

    db.prepare(`
      UPDATE gx_code_reservations
      SET delivered_at = unixepoch()
      WHERE delivered_at IS NULL
        AND item_id IN (
          SELECT i.id
          FROM gx_checkout_items i
          JOIN gx_checkouts o
            ON o.id = i.checkout_id
          WHERE o.id = ?
            AND o.status = 'verified'
        )
    `).bind(order.id),

    db.prepare(`
      UPDATE gx_checkouts
      SET status = 'delivered'
      WHERE id = ?
        AND status = 'verified'
        AND NOT EXISTS (
          SELECT 1
          FROM gx_checkout_items i
          WHERE i.checkout_id = gx_checkouts.id
            AND i.quantity != (
              SELECT COUNT(*)
              FROM gx_code_reservations r
              WHERE r.item_id = i.id
                AND r.delivered_at IS NOT NULL
            )
        )
    `).bind(order.id)
  ]);

  const done = await db.prepare(`
    SELECT *
    FROM gx_checkouts
    WHERE id = ?
  `).bind(order.id).first();

  if (done.status === "delivered") {
    return await receipt(env, done);
  }

  return out({
    status: "review",
    error: "Pago pendiente de entrega"
  }, 409);
}

export async function onRequestPost({ request, env }) {
  try {
    if (request.headers.get("Origin") !==
        new URL(request.url).origin) {
      return out({ error: "Origen inválido" }, 403);
    }

    if (!env.DB ||
        !env.VERIKO_API_KEY ||
        !env.CATALOG_TOKEN ||
        !/^\d{18}$/.test(
          env.SPEI_RECIPIENT_CLABE || ""
        )) {
      return out({
        error: "Configuración incompleta"
      }, 503);
    }

    const p = await request.json();
    // Catalog-only mode: preserve existing orders, but reject new purchases.
    if (p.action === "create") return out({error:"Compras en línea suspendidas. Consulta por WhatsApp."},503);

    // Bloqueo de seguridad hasta completar
    // las pruebas y controles de producción.
    if (env.PUBLIC_CHECKOUT_ENABLED !== "true") {
      const secret = env.CHECKOUT_TEST_KEY;
      const supplied = request.headers.get("X-Checkout-Test-Key") || "";
      if (typeof secret !== "string" || secret.length < 32 ||
          supplied.length > 256 || !supplied ||
          !crypto.subtle.timingSafeEqual(
            enc.encode(await hash(secret)), enc.encode(await hash(supplied))
          )) {
        return out({ error: "Checkout en preparación" }, 503);
      }
      if (p.action === "create") {
        if (!Array.isArray(p.items) || p.items.length < 1 || p.items.length > 2 || !p.items.every(id => Number(id) === Number(p.items[0]))) {
          return out({ error: "Prueba limitada a dos unidades del mismo producto" }, 400);
        }
        const test = await env.DB.prepare(
          "SELECT id FROM products WHERE id = ? AND name = 'Prueba' AND price_cents = 100 AND available = 1"
        ).bind(Number(p.items[0])).first();
        if (!test) return out({ error: "Producto de prueba inválido" }, 400);
      }
    }

    if (p.action === "quota") {
      const secret = env.CHECKOUT_TEST_KEY;
      const supplied = request.headers.get("X-Checkout-Test-Key") || "";
      if (typeof secret !== "string" || secret.length < 32 || !supplied || supplied.length > 256 ||
          !crypto.subtle.timingSafeEqual(enc.encode(await hash(secret)), enc.encode(await hash(supplied)))) {
        return out({error:"No autorizado"},403);
      }
      const remaining = await quotaAvailable(env);
      return out({status:remaining === null ? "unavailable" : "ok", remaining}, remaining === null ? 503 : 200);
    }

    if (p.action === "create") {
      return await createOrder(env, p);
    }

    if (!["validate", "status"].includes(p.action)) {
      return out({ error: "Acción inválida" }, 400);
    }

    if (typeof p.token !== "string" ||
        p.token.length !== 72) {
      return out({ error: "Pedido inválido" }, 401);
    }

    const tokenHash = await hash(p.token);

    const order = await env.DB.prepare(`
      SELECT *
      FROM gx_checkouts
      WHERE id = ?
        AND token_hash = ?
    `).bind(
      String(p.order_id || ""),
      tokenHash
    ).first();

    if (!order) {
      return out({ error: "Pedido no encontrado" }, 404);
    }

    if (order.status === "delivered") {
      return await receipt(env, order);
    }

    if (order.status !== "pending") {
      return out({ status: order.status });
    }

    return await validatePayment(env, order, p);

  } catch (error) {
    console.warn("GX checkout:", error.name);

    return out({
      error: "No se pudo completar la operación. Conserva tu pedido."
    }, 503);
  }
}
