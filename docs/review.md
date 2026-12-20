# Review and verification

| Fix | Original state and change | Verification |
|---|---|---|
| 1. Source | Existing Maven, Angular, environment-based credentials, migrations, sample and ignore file retained. Added HTTP reference, setup, development proxy, publication commands and an archive fallback. | Angular production build, Maven package and Chrome at 4200 with API proxy to 8080. Local commits scanned for common secrets. The source was subsequently published to the private repository linked in Section 8. |
| 2. Tool evidence | Extended 18 requests to 21 and added five DESCRIBE and five sample-row queries. | Newman passed 21 requests against the packaged application. MySQL CLI returned the tables, rows, keys and join. Follow capture.md for native desktop screenshots. |
| 3. Structure | Split three combined Java files and one Angular entry point. Each feature has a typed service and page with shared list, detail and form modes. | Both builds succeeded. Each feature opened through Angular Router and read a record by ID. |
| 4. Tests | Added invalid contact and date captures, pre-save edits, negative price response, deactivation and JSON before and after restart. | tests/workflow.cjs, evidence/cases.csv and observations.json in the submission package. |
| 5. CRUD | Confirmation, editing, search, sorting, responsive layout and Inactive status were present. Added a direct supplier button and specific product and requisition reference messages. | All five resources passed filter, sort, PUT, Keep, confirmed DELETE, GET 404 and protected DELETE 400. Eleven views measured 390 CSS pixels wide at 390 × 844. |
| 6. Report sections | Added the server description and evidence map. | See section-6.md and section-10.md. |
| 7. Schema | Documented existing status, quantity and version choices. Added the migration text and editable ER source. | Five foreign keys and two joined orders in mysql.txt. Instructor approval is outstanding. |

The list tests sort the first column both ways and search by a unique code. CRUD fixtures are created by API, edited and deleted through the UI. The main scenario creates all five business records through forms. Deletion is available only on Draft or Test details. Keep cancels the inline confirmation. The application intentionally hides Delete on active linked suppliers. Test that refusal through the API. Mobile checks cover width and wrapping, not every device or touch gesture.
