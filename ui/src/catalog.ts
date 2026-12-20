export const modules=[
 {
  "name": "Supplier",
  "path": "suppliers",
  "fields": [
   "supplierCode",
   "companyName",
   "contactPerson",
   "email",
   "phone",
   "address",
   "city",
   "status"
  ],
  "states": [
   "Active",
   "Inactive",
   "Test"
  ]
 },
 {
  "name": "Product",
  "path": "products",
  "fields": [
   "sku",
   "productName",
   "description",
   "unit",
   "standardPrice",
   "status"
  ],
  "states": [
   "Active",
   "Inactive",
   "Test"
  ]
 },
 {
  "name": "Requisition",
  "path": "requisitions",
  "fields": [
   "requestNumber",
   "productId",
   "quantity",
   "estimatedPrice",
   "requestDate",
   "department",
   "requestedBy",
   "requiredDate",
   "remarks",
   "status"
  ],
  "states": [
   "Draft",
   "Open",
   "Approved",
   "Closed"
  ]
 },
 {
  "name": "Quotation",
  "path": "quotations",
  "fields": [
   "quotationNumber",
   "requisitionId",
   "supplierId",
   "quotationDate",
   "validityDate",
   "quotedAmount",
   "deliveryDays",
   "status"
  ],
  "states": [
   "Draft",
   "Pending",
   "Accepted",
   "Rejected"
  ]
 },
 {
  "name": "Purchase order",
  "path": "purchase-orders",
  "fields": [
   "poNumber",
   "requisitionId",
   "supplierId",
   "quantity",
   "orderDate",
   "expectedDeliveryDate",
   "totalAmount",
   "status"
  ],
  "states": [
   "Draft",
   "Open",
   "Shipped",
   "Delivered",
   "Cancelled"
  ]
 }
];
export function label(f:string){return f.replace(/Id$/,'').replace(/[A-Z]/g,c=>' '+c.toLowerCase()).replace(/^./,c=>c.toUpperCase())}
