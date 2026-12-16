-- Apply after 001_pay.sql. Availability is derived from unassigned inventory.
ALTER TABLE gx_customers ADD COLUMN display_name TEXT NOT NULL DEFAULT '';
ALTER TABLE gx_customers ADD COLUMN password_hash TEXT;
CREATE INDEX IF NOT EXISTS gx_codes_available ON gx_codes(product_id,order_id);
CREATE INDEX IF NOT EXISTS gx_orders_customer ON gx_orders(customer_id,created_at);
CREATE VIEW IF NOT EXISTS gx_product_stock AS
SELECT p.id AS product_id, COUNT(c.id) AS available_codes
FROM products p LEFT JOIN gx_codes c ON c.product_id=p.id AND c.order_id IS NULL
GROUP BY p.id;
