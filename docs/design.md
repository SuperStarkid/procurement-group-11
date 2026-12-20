# Design decisions for instructor confirmation

The brief limits the model to five business entities and asks for approval of additional audit fields. Please confirm the following choices before submission. No approval is assumed.

| Choice | Reason and consequence |
|---|---|
| Product.status replaces Product.active | Active products can enter new requisitions. Inactive products preserve historical references. Test marks disposable records. |
| PurchaseOrder.quantity | The service sums quantities from other non-cancelled orders on the same requisition. A new or edited order cannot exceed the remaining units. |
| version on each business table | JPA optimistic locking protects against overwriting newer edits. PUT and DELETE carry the current version. This is a concurrency field, and adds no user or time tracking. |

A purchase requisition maps to the Java class Requisition and the table requisitions. One requisition covers one product. Suppliers and requisitions may each have many quotes and orders. There is no direct quotation key on an order. The evidence join matches on both supplier and requisition. Multiple matching quotes can produce multiple rows. Flyway maintains migration history separately from the five business entities.
