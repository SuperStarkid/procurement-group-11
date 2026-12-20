# MySQL schema excerpt

These are the two migrations in execution order. The first defines five InnoDB tables and the second adds the version fields. Flyway applies both automatically. Do not load them a second time. The ER source is in relationships.mmd. Each child has exactly one parent per foreign key. A parent may have zero or many children.

~~~sql
CREATE TABLE IF NOT EXISTS suppliers (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 status VARCHAR(30) NOT NULL CHECK(status IN ('Active','Inactive','Test')),
 supplier_code VARCHAR(150) NOT NULL UNIQUE,
 company_name VARCHAR(150) NOT NULL,
 contact_person VARCHAR(150) NOT NULL,
 email VARCHAR(150) NOT NULL,
 phone VARCHAR(150) NOT NULL,
 address VARCHAR(150) NOT NULL,
 city VARCHAR(150) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 status VARCHAR(30) NOT NULL CHECK(status IN ('Active','Inactive','Test')),
 sku VARCHAR(150) NOT NULL UNIQUE,
 product_name VARCHAR(150) NOT NULL,
 description VARCHAR(150),
 unit VARCHAR(150) NOT NULL,
 standard_price DECIMAL(14,2) NOT NULL CHECK (standard_price>0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS requisitions (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 status VARCHAR(30) NOT NULL CHECK(status IN ('Draft','Open','Approved','Closed')),
 request_number VARCHAR(150) NOT NULL UNIQUE,
 product_id BIGINT NOT NULL CHECK (product_id>0),
 FOREIGN KEY (product_id) REFERENCES products(id),
 quantity INT NOT NULL CHECK (quantity>0),
 estimated_price DECIMAL(14,2) NOT NULL CHECK (estimated_price>0),
 request_date DATE NOT NULL,
 department VARCHAR(150) NOT NULL,
 requested_by VARCHAR(150) NOT NULL,
 required_date DATE NOT NULL,
 remarks VARCHAR(150)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quotations (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 status VARCHAR(30) NOT NULL CHECK(status IN ('Draft','Pending','Accepted','Rejected')),
 quotation_number VARCHAR(150) NOT NULL UNIQUE,
 requisition_id BIGINT NOT NULL CHECK (requisition_id>0),
 FOREIGN KEY (requisition_id) REFERENCES requisitions(id),
 supplier_id BIGINT NOT NULL CHECK (supplier_id>0),
 FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
 quotation_date DATE NOT NULL,
 validity_date DATE NOT NULL,
 quoted_amount DECIMAL(14,2) NOT NULL CHECK (quoted_amount>0),
 delivery_days INT NOT NULL CHECK (delivery_days>0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS purchase_orders (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 status VARCHAR(30) NOT NULL CHECK(status IN ('Draft','Open','Shipped','Delivered','Cancelled')),
 po_number VARCHAR(150) NOT NULL UNIQUE,
 requisition_id BIGINT NOT NULL CHECK (requisition_id>0),
 FOREIGN KEY (requisition_id) REFERENCES requisitions(id),
 supplier_id BIGINT NOT NULL CHECK (supplier_id>0),
 FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
 quantity INT NOT NULL CHECK (quantity>0),
 order_date DATE NOT NULL,
 expected_delivery_date DATE NOT NULL,
 total_amount DECIMAL(14,2) NOT NULL CHECK (total_amount>0)
) ENGINE=InnoDB;

ALTER TABLE suppliers ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE requisitions ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE quotations ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE purchase_orders ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
UPDATE suppliers SET email=LOWER(TRIM(email));
~~~
