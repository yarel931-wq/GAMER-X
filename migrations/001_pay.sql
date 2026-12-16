-- Apply to D1 only after review. No live payments enabled by this migration.
CREATE TABLE IF NOT EXISTS gx_customers (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 email_verified_at INTEGER, created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS gx_sessions (
 token_hash TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES gx_customers(id),
 expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS gx_orders (
 id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES gx_customers(id),
 product_id INTEGER, product_name TEXT NOT NULL, amount_cents INTEGER NOT NULL CHECK(amount_cents>0),
 reference INTEGER NOT NULL UNIQUE CHECK(reference BETWEEN 1000000 AND 9999999),
 sender_bank TEXT, recipient_account TEXT, validation_id TEXT UNIQUE,
 transfer_identity TEXT UNIQUE, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','delivered','review','returned','expired')),
 created_at INTEGER NOT NULL DEFAULT (unixepoch()), verified_at INTEGER
);
CREATE TABLE IF NOT EXISTS gx_codes (
 id TEXT PRIMARY KEY, product_id INTEGER, encrypted_code TEXT NOT NULL,
 code_fingerprint TEXT NOT NULL UNIQUE, order_id TEXT UNIQUE REFERENCES gx_orders(id),
 created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS gx_mail_outbox (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES gx_orders(id),
 kind TEXT NOT NULL CHECK(kind IN ('customer_receipt','owner_notice')),
 status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
 created_at INTEGER NOT NULL DEFAULT (unixepoch()), UNIQUE(order_id,kind)
);
