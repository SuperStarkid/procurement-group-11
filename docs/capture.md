# Group 11 capture checklist

## Keep the runs separate

Use synthetic data only. Start the app with the README instructions. Use a fresh migrated schema for the Postman sequence and a different freshly migrated schema for the UI sequence. Load sample.sql only in the UI schema. Port 8080 is the default for either run. If running simultaneously, set SERVER_PORT to 8081 in the API terminal and change the Postman origin to http://127.0.0.1:8081. Do not reuse an old collection environment with conflicting variables. Do not show passwords, tabs with personal data or connection prompts.

## Browser evidence

1. Capture the IDE project tree with pom.xml, ui/package.json, Java packages, ui/src/features and migrations expanded. Open the dashboard and capture counts, delivery date and outstanding value.
2. TC08 and TC02. On Suppliers → New supplier enter SUP-201, Apex Safety Equipment, Sales Team, not-valid, --------, 12 Industrial Estate, Chennai, Active. Tab into Address. Capture both red messages and disabled Save. Correct the phone to 9000000001, show email still blocks Save, then enter sales@apex.example. Capture the valid form and save. Add SUP-202, Prime Industrial Supplies, Procurement Desk, sales@prime.example, 9000000002, 45 Manufacturing Park, Bengaluru, Active. Search SUP-20, capture both rows and open the detail view. Repeat SUP-201 to capture TC03.
3. TC04–06. Create PPE-101, Industrial Safety Helmet, Piece, 500, Active. Capture details. Edit the price to 550 and capture before Save. Save, refresh Products, reopen PPE-101 and capture 550. Create PPE-NEG with the same fields but price -500. Tab out. Capture the message and disabled Save alongside the Postman response from step 19 of the independent API run.
4. TC07, TC09 and TC10. Enter PR-501 for 50 PPE-101 at 550, Manufacturing, Production Supervisor, 2026-12-20 through 2027-01-19, Open. Record QT-501 from SUP-201 for 25000 over 7 days and QT-502 from SUP-202 for 23500 over 10 days. Both quotes start Pending, dated 2026-12-20, valid to 2027-01-04. Capture the filtered list for PR-501 sorted by quoted amount. Reject the first quote and accept the second.
5. TC19 and TC11. Enter PO-501, PR-501, SUP-202, quantity 50, amount 23500, Open, order date 2026-12-20. Choose 2026-12-10 as delivery and tab out. Capture both dates, validation text and disabled Save. Correct to 2026-12-30. Try saving before approval and capture the refusal.
6. TC12–15. Edit PR-501 to Approved. Save and reload. Re-enter PO-501 with the corrected dates, save and capture the dashboard. Try PO-502 for another 10 units at 4700 and capture the refusal. Edit PO-501 to Shipped with delivery 2027-01-01. Capture both fields before saving. Save, refresh Purchase orders, reopen PO-501 and capture both persisted fields.
7. TC16–18. Change PO-501 to Delivered. Capture the new outstanding amount. Try changing the amount to 25000, capture the refusal, then close PR-501. TC20. Add TEST-001 as a Test product at 100 per piece, capture the deletion confirmation and the empty search after deleting.
8. TC21. In the UI database, GET /api/suppliers and locate SUP-202. With the default UI server and a clean run, send DELETE http://127.0.0.1:8080/api/suppliers/3?version=0 with no body. Verify the ID and version first. Capture the 400 message advising deactivation. Open SUP-202 in the browser, capture the Deactivate button, click it and capture Inactive. Reopen the supplier to confirm. The separate Postman collection uses SUP-104 instead.
9. TC22. Find PO-501 in GET /api/purchase-orders. Request GET http://127.0.0.1:8080/api/purchase-orders/2 using the actual ID. Save the first 200 JSON in its own tab. Stop only Spring Boot, restart the same JAR with the same database variables and no reseeding, then repeat in a second tab. Tile both responses. Capture ID, version, PO number, references, quantity, amount, dates and status. TC23. Repeat list versus detail for every resource. TC24. Capture the SQL results below.
10. For each list, search a disposable business key, click its column twice and capture opposite orders. Open Edit, save a valid change and reload. For suppliers and products create Test records. For requests, quotes and orders create Draft records with valid references. Confirm Keep first, then Delete and capture the missing record. Use Chrome device emulation at 390 × 844 for the dashboard, lists and forms.

## Postman Desktop

1. Import workflow.postman_collection.json into a local workspace. Use no auth. Set collection variable origin to http://127.0.0.1:8080 and base to {{origin}}/api. No session, cookies or tokens are required.
2. Open each saved request and click Send once in the exact order below. The saved post-response scripts store v0 through v4 and temp. Keep numeric ID variables unquoted in JSON. For hand entry replace variables with the IDs returned by the earlier create calls. Do not run the runner first on the same schema.
3. Keep method, visible URL, Body → raw → JSON, response status and Pretty JSON in view. For GET and DELETE choose Body → none. Capture 09 POST 201, 14 PUT 200, 15 GET 200, 17 DELETE 204 and 18 GET 404. A 204 has no JSON. Leave the empty body visible.
4. Also capture 11 duplicate 409, 12 negative quotation 400, 13 protected supplier 400, 19 negative product 400, 20 supplier deactivation 200 and 21 confirmation 200. Capture actual outcomes even if unexpected. Use consecutive screenshots for long bodies. Record the failed step if an assertion fails.

## Requests in execution order

Use the variables defined above. Requests without a body below have Body set to none.


### 01. Create Supplier · expected HTTP 201

~~~http
POST {{base}}/suppliers
Content-Type: application/json

{
  "supplierCode": "SUP-104",
  "companyName": "Atlas Metals",
  "contactPerson": "Sales desk",
  "email": "sales@example.org",
  "phone": "5551234567",
  "address": "12 Mill Road",
  "city": "Pune",
  "status": "Active"
}
~~~

### 02. List suppliers · expected HTTP 200

~~~http
GET {{base}}/suppliers
~~~

### 03. Create Product · expected HTTP 201

~~~http
POST {{base}}/products
Content-Type: application/json

{
  "sku": "ST-08",
  "productName": "Steel sheet",
  "description": "8 mm",
  "unit": "sheet",
  "standardPrice": 1250,
  "status": "Active"
}
~~~

### 04. List products · expected HTTP 200

~~~http
GET {{base}}/products
~~~

### 05. Create Requisition · expected HTTP 201

~~~http
POST {{base}}/requisitions
Content-Type: application/json

{
  "requestNumber": "PR-301",
  "productId": {{v1}},
  "quantity": 20,
  "estimatedPrice": 1250,
  "requestDate": "2026-12-10",
  "department": "Fabrication",
  "requestedBy": "Shift lead",
  "requiredDate": "2027-01-12",
  "remarks": "Line 2",
  "status": "Approved"
}
~~~

### 06. List requisitions · expected HTTP 200

~~~http
GET {{base}}/requisitions
~~~

### 07. Create Quotation · expected HTTP 201

~~~http
POST {{base}}/quotations
Content-Type: application/json

{
  "quotationNumber": "QT-460",
  "requisitionId": {{v2}},
  "supplierId": {{v0}},
  "quotationDate": "2026-12-12",
  "validityDate": "2027-01-01",
  "quotedAmount": 24000,
  "deliveryDays": 10,
  "status": "Pending"
}
~~~

### 08. List quotations · expected HTTP 200

~~~http
GET {{base}}/quotations
~~~

### 09. Create PurchaseOrder · expected HTTP 201

~~~http
POST {{base}}/purchase-orders
Content-Type: application/json

{
  "poNumber": "PO-920",
  "requisitionId": {{v2}},
  "supplierId": {{v0}},
  "quantity": 12,
  "orderDate": "2026-12-14",
  "expectedDeliveryDate": "2026-12-24",
  "totalAmount": 14400,
  "status": "Open"
}
~~~

### 10. List purchase-orders · expected HTTP 200

~~~http
GET {{base}}/purchase-orders
~~~

### 11. Duplicate supplier · expected HTTP 409

~~~http
POST {{base}}/suppliers
Content-Type: application/json

{
  "supplierCode": "SUP-104",
  "companyName": "Atlas Metals",
  "contactPerson": "Sales desk",
  "email": "sales@example.org",
  "phone": "5551234567",
  "address": "12 Mill Road",
  "city": "Pune",
  "status": "Active"
}
~~~

### 12. Reject negative amount · expected HTTP 400

~~~http
POST {{base}}/quotations
Content-Type: application/json

{
  "quotationNumber": "BAD",
  "requisitionId": {{v2}},
  "supplierId": {{v0}},
  "quotationDate": "2026-12-12",
  "validityDate": "2027-01-01",
  "quotedAmount": -1,
  "deliveryDays": 10,
  "status": "Pending"
}
~~~

### 13. Protect supplier · expected HTTP 400

~~~http
DELETE {{base}}/suppliers/{{v0}}?version=0
~~~

### 14. Ship · expected HTTP 200

~~~http
PUT {{base}}/purchase-orders/{{v4}}
Content-Type: application/json

{
  "version": 0,
  "poNumber": "PO-920",
  "requisitionId": {{v2}},
  "supplierId": {{v0}},
  "quantity": 12,
  "orderDate": "2026-12-14",
  "expectedDeliveryDate": "2027-01-02",
  "totalAmount": 14400,
  "status": "Shipped"
}
~~~

### 15. Read shipment · expected HTTP 200

~~~http
GET {{base}}/purchase-orders/{{v4}}
~~~

### 16. Test product · expected HTTP 201

~~~http
POST {{base}}/products
Content-Type: application/json

{
  "sku": "TEMP",
  "productName": "Steel sheet",
  "description": "8 mm",
  "unit": "sheet",
  "standardPrice": 1250,
  "status": "Test"
}
~~~

### 17. Delete test · expected HTTP 204

~~~http
DELETE {{base}}/products/{{temp}}?version=0
~~~

### 18. Verify deletion · expected HTTP 404

~~~http
GET {{base}}/products/{{temp}}
~~~

### 19. Negative product price · expected HTTP 400

~~~http
POST {{base}}/products
Content-Type: application/json

{
  "sku": "PPE-NEG",
  "productName": "Steel sheet",
  "description": "8 mm",
  "unit": "sheet",
  "standardPrice": -500,
  "status": "Active"
}
~~~

### 20. Deactivate supplier · expected HTTP 200

~~~http
PUT {{base}}/suppliers/{{v0}}
Content-Type: application/json

{
  "supplierCode": "SUP-104",
  "companyName": "Atlas Metals",
  "contactPerson": "Sales desk",
  "email": "sales@example.org",
  "phone": "5551234567",
  "address": "12 Mill Road",
  "city": "Pune",
  "status": "Inactive",
  "version": 0
}
~~~

### 21. Read inactive supplier · expected HTTP 200

~~~http
GET {{base}}/suppliers/{{v0}}
~~~

## MySQL Workbench

Connect to the same instance as the running application, select the desired migrated schema and verify its name. Open verify.sql. Highlight and execute one statement at a time with Ctrl+Enter. Keep the active schema, SQL, result headings and values visible. Take one image for SHOW TABLES, a DESCRIBE and SELECT image for each table, one for all five FK rows and one for the joined order output. Scroll or resize wide grids to show the business keys, amounts and dates. Use the UI database after TC22 to capture PO-501. Avoid exposing credentials or connection dialogs.

~~~sql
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

~~~
