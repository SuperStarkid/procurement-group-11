# Procurement and Purchase Order Management System

Group 11 · BMS College of Engineering · Java Full Stack

Submission date: 23-12-2026

[GitHub repository](https://github.com/SuperStarkid/procurement-group-11) · Public source

## Scope

This manufacturing demo replaces disconnected supplier spreadsheets and email approvals with a shared record of demand, competing prices, orders and expected deliveries. Requesters enter one product per requisition. Procurement staff compare quotations and place orders. Managers review open work and administrators maintain master data. All users have the same controls. Approval is a requisition status. Inventory accounting, payments and external ERP integration are outside scope.

This unauthenticated academic edition binds to 127.0.0.1. Use synthetic data on a local computer. No application account, MFA, TLS certificate or role setup is needed. MySQL still needs database credentials.

## Prerequisites and ports

Use JDK 17, Maven 3.9.9, Node.js 24 with npm, Angular 21 (local CLI), MySQL 8.4 and Git. The application uses Spring Boot 3.5.16. MySQL uses 3306 by default. The packaged UI and API share http://127.0.0.1:8080. Development mode serves Angular at http://127.0.0.1:4200 with /api proxied to port 8080. No global Angular installation is needed.

For a Git checkout, build the source first using the build section below. The submission ZIP also provides the prebuilt procurement-1.0.jar.

## Start the included application

Use Java 17 and MySQL 8.4. Extract the ZIP and open PowerShell in the extracted folder containing this README. Use an empty, dedicated schema so other projects are unaffected.

1. In a MySQL administrative console create the database and two local users. Replace the two example values below with distinct private values before running the SQL. The schema name below is specific to this edition.

~~~sql
CREATE DATABASE procurement_academic CHARACTER SET utf8mb4;
CREATE USER 'academic_app'@'localhost' IDENTIFIED BY '<runtime password>';
CREATE USER 'academic_migrate'@'localhost' IDENTIFIED BY '<migration password>';
GRANT SELECT, INSERT, UPDATE, DELETE ON procurement_academic.* TO 'academic_app'@'localhost';
GRANT ALL ON procurement_academic.* TO 'academic_migrate'@'localhost';
~~~

2. Start the server in PowerShell. Enter each database password at its prompt. Flyway creates the five business tables and its technical history table automatically. The JAR includes the Angular build.

~~~powershell
$env:DB_URL='jdbc:mysql://127.0.0.1:3306/procurement_academic'
$env:DB_USER='academic_app'
$env:MIGRATION_USER='academic_migrate'
$env:DB_PASSWORD=[System.Net.NetworkCredential]::new('',(Read-Host 'Runtime database password' -AsSecureString)).Password
$env:MIGRATION_PASSWORD=[System.Net.NetworkCredential]::new('',(Read-Host 'Migration database password' -AsSecureString)).Password
if (Test-Path ./target/procurement-1.0.jar) { java -jar target/procurement-1.0.jar } else { java -jar procurement-1.0.jar }
~~~

3. Open http://127.0.0.1:8080/ after the server starts. The dashboard opens directly. For the browser demo, select procurement_academic in MySQL Workbench, run sample.sql once on the empty migrated tables and refresh. The initial outstanding amount is 14,400. Stop with Ctrl+C. Close the PowerShell window to discard the temporary environment variables.

4. Run verify.sql with the same schema selected to see tables, keys and joined order details.

## Build from source

Install Node.js 24, npm, Maven 3.9 and JDK 17. From the extracted folder run the commands below in order. The Maven build packages ui/dist/browser into the JAR. Keep the database settings from step 2.

~~~powershell
Set-Location ui
npm ci
npm run build
Set-Location ..
mvn clean package
~~~

Start the JAR as described in step 2. For live frontend development, keep the backend running on 8080 and open a second PowerShell window in the project folder.

~~~powershell
Set-Location ui
npm start
~~~

Open http://127.0.0.1:4200. Changes to ui/src reload here. Rebuild Angular and repackage with Maven to update the bundled UI. To run the backend from Maven instead of the JAR, use `mvn spring-boot:run` in the project root with the same environment and no other server on 8080.

Spring Boot sources are under src/main/java/desk. Application.java starts the server. The controller, service, repository, dto, entity and exception packages handle routing, business rules, persistence, validated inputs, records and JSON errors. The schema is in src/main/resources/db/migration/V1__schema.sql and V2__versions.sql. See docs/schema-excerpt.md for both scripts.

The Angular client uses routes.ts, dashboard.ts, catalog.ts and models.ts. Each resource has a standalone page and typed API service in ui/src/features. The shared resource view switches between list, detail and form modes. Navigation, sortable tables, badges, form validation and confirmation controls are in ui/src/shared.

## Demonstration and REST API

Open Suppliers and Products to register an active supplier and product. Open Requisitions and create an Open request. Add quotations, filter by request and sort by price or delivery days. Edit the request to Approved, create an order, change the delivery date and move through Shipped to Delivered. Close the request once all orders are final. Click a table heading to sort and a row to open its details.

| Resource | Business key | Status options |
|---|---|---|
| /api/suppliers | supplierCode | Active, Inactive, Test |
| /api/products | sku | Active, Inactive, Test |
| /api/requisitions | requestNumber | Draft, Open, Approved, Closed |
| /api/quotations | quotationNumber | Draft, Pending, Accepted, Rejected |
| /api/purchase-orders | poNumber | Draft, Open, Shipped, Delivered, Cancelled |

### HTTP contract

In the paths below, replace {resource} with suppliers, products, requisitions, quotations or purchase-orders. Replace {id} and N with the numeric ID and current version. Responses are JSON unless the status is 204.

| Method | Path | Purpose | Success | Expected errors |
|---|---|---|---|---|
| GET | /api/{resource}?page=0 | List up to 100 records in ID order | 200 | 400 invalid page |
| GET | /api/{resource}/{id} | Read details | 200 | 400 invalid ID format, 404 missing |
| POST | /api/{resource} | Create from validated JSON without ID or version | 201 | 400 invalid, 404 missing reference, 409 duplicate |
| PUT | /api/{resource}/{id} | Replace editable fields with current version | 200 | 400 rule, 404 missing, 409 stale or duplicate |
| PUT | /api/suppliers/{id} | Send full supplier with status Inactive and version | 200 | 400 invalid, 404 missing, 409 stale or duplicate |
| DELETE | /api/{resource}/{id}?version=N | Remove an eligible Test or Draft | 204 | 400 linked, invalid or disallowed, 404 missing, 409 stale |

Each resource supports GET collection with ?page=0 (100 rows per page), GET /{id}, POST, PUT /{id} and DELETE /{id}?version=N. Send JSON with the current version and omit id for PUT. POST returns 201, reads and updates 200, deletion 204, invalid input or business rules 400, absent records 404 and duplicate or stale data 409. Errors include a message. Only unreferenced Test or Draft records can be deleted after confirmation. Deactivate a referenced supplier instead. Final orders cannot be edited.

## Repeat the tests

For the Postman collection use a separate empty migrated schema without sample.sql. The collection creates its own records and reuses generated IDs. Import workflow.postman_collection.json and run all 21 requests in order. The default origin is http://127.0.0.1:8080. For a CLI run with Newman installed use `newman run workflow.postman_collection.json`. The recorded independent API run used port 8081. Never repeat the collection on a populated database.

See the PDF and evidence/cases.csv for inputs, expected outcomes and observations. The evidence folder contains browser captures, formatted views of recorded output, raw Newman results, query output and browser observations. The SQL and API output images were rendered from these results, not captured in Workbench or Postman Desktop.



## Windows integration tests

Use a local MySQL 8.4 distribution with mysql.exe and mysqld.exe, JDK 17, Chrome and Node 24. Build the project first. Stop any app occupying 8080 or 8081. The harness starts separate temporary MySQL instances on ports 33822 and 33821, generates disposable credentials and checks the data directory before creating any rows. It does not use your configured database. Run from the project root.

~~~powershell
$env:JAVA_HOME='C:\path\to\jdk-17'
$env:MYSQL_BIN='C:\path\to\mysql-8.4\bin'
npm install --prefix tests --no-save --package-lock=false playwright-core@1.66.1 newman@6.2.3
node tests/workflow.cjs post
node tests/workflow.cjs
~~~

Use the local versions available to your installation if a pinned package is unavailable. The first command after installation runs Newman. The second drives Chrome, restarts Spring Boot, checks saved records, exercises each editable resource and measures the layout at 390 pixels. Each run logs its own test-results subfolder. Keep those temporary databases private. The submission ZIP carries selected test evidence only.

See docs/capture.md for the exact Postman requests, SQL and screenshot steps. See docs/section-8.md for the report text and docs/section-10.md for the evidence map.

## Reproduce the publication from a source archive

The Group 11 repository already exists. Only use the following example for a new copy under a different name or account. Use an empty repository and your own Git author settings. Check the staged list before committing. Publish source only. Never add personal reports, local settings, test databases or passwords. The commands below start from the extracted project root. They also work in the prepared repository by skipping initialization and committing only if changes exist. GitHub CLI needs access to your account.

~~~powershell
if (-not (Test-Path .git)) { git init -b main }
git add .gitignore README.md pom.xml src ui docs tests sample.sql verify.sql workflow.postman_collection.json
git diff --cached --stat
git diff --cached --check
git diff --cached --quiet
if ($LASTEXITCODE -eq 1) { git commit -m "Submit Group 11 procurement application" }
gh auth login
gh repo create procurement-group-11 --private --source=. --remote=origin --push
gh repo view --json url --jq .url
~~~

If using an empty repository already created on GitHub instead of gh repo create, run the following commands once after committing.

~~~powershell
$owner = Read-Host 'GitHub account'
git remote add origin "https://github.com/$owner/procurement-group-11.git"
git push -u origin main
~~~

Give the evaluator read access and verify the URL before placing it in Section 8. A source-only ZIP fallback from the last commit is available with the following command.

~~~powershell
git archive --format=zip --output=../Procurement-Group-11-Source.zip HEAD
~~~
