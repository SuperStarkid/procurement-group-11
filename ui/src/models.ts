export interface Item {
 id?: number;
 version?: number;
 status: string;
 [key:string]: string | number | undefined;
}

export interface Supplier extends Item {
  supplierCode: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  status: 'Active' | 'Inactive' | 'Test';
}

export interface Product extends Item {
  sku: string;
  productName: string;
  description?: string;
  unit: string;
  standardPrice: number;
  status: 'Active' | 'Inactive' | 'Test';
}

export interface PurchaseRequisition extends Item {
  requestNumber: string;
  productId: number;
  quantity: number;
  estimatedPrice: number;
  requestDate: string;
  department: string;
  requestedBy: string;
  requiredDate: string;
  remarks?: string;
  status: 'Draft' | 'Open' | 'Approved' | 'Closed';
}

export interface Quotation extends Item {
  quotationNumber: string;
  requisitionId: number;
  supplierId: number;
  quotationDate: string;
  validityDate: string;
  quotedAmount: number;
  deliveryDays: number;
  status: 'Draft' | 'Pending' | 'Accepted' | 'Rejected';
}

export interface PurchaseOrder extends Item {
  poNumber: string;
  requisitionId: number;
  supplierId: number;
  quantity: number;
  orderDate: string;
  expectedDeliveryDate: string;
  totalAmount: number;
  status: 'Draft' | 'Open' | 'Shipped' | 'Delivered' | 'Cancelled';
}
