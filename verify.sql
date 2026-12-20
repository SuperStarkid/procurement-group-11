-- Select the migrated schema first.
SHOW TABLES;
DESCRIBE suppliers;
SELECT * FROM suppliers ORDER BY id;
DESCRIBE products;
SELECT * FROM products ORDER BY id;
DESCRIBE requisitions;
SELECT * FROM requisitions ORDER BY id;
DESCRIBE quotations;
SELECT * FROM quotations ORDER BY id;
DESCRIBE purchase_orders;
SELECT * FROM purchase_orders ORDER BY id;

-- Inspect foreign key relationships
SELECT table_name, column_name,
       referenced_table_name, referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = DATABASE()
  AND referenced_table_name IS NOT NULL
ORDER BY table_name, column_name;

-- Trace each purchase order to the product, supplier and quotation
SELECT p.po_number, r.request_number, i.sku,
       s.supplier_code, q.quotation_number, p.quantity,
       p.total_amount, p.expected_delivery_date, p.status
FROM purchase_orders p
JOIN requisitions r ON r.id = p.requisition_id
JOIN products i ON i.id = r.product_id
JOIN suppliers s ON s.id = p.supplier_id
JOIN quotations q ON q.requisition_id = r.id
                 AND q.supplier_id = s.id;
