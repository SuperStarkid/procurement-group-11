-- Empty schema only
INSERT INTO suppliers VALUES (1, 'Active', 'SUP-104', 'Atlas Metals', 'Sales desk', 'sales@example.org', '5551234567', '12 Mill Road', 'Pune', 0);
INSERT INTO products VALUES (1, 'Active', 'ST-08', 'Steel sheet', '8 mm', 'sheet', 1250, 0);
INSERT INTO requisitions VALUES (1, 'Approved', 'PR-301', 1, 20, 1250, '2026-12-10', 'Fabrication', 'Shift lead', '2027-01-12', 'Line 2', 0);
INSERT INTO quotations VALUES (1, 'Pending', 'QT-460', 1, 1, '2026-12-12', '2027-01-01', 24000, 10, 0);
INSERT INTO purchase_orders VALUES (1, 'Open', 'PO-920', 1, 1, 12, '2026-12-14', '2026-12-24', 14400, 0);

