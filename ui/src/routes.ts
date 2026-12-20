import {Routes} from '@angular/router';
import {Dashboard} from './dashboard';
import {SupplierPage} from './features/suppliers/page';
import {ProductPage} from './features/products/page';
import {PurchaseRequisitionPage} from './features/requisitions/page';
import {QuotationPage} from './features/quotations/page';
import {PurchaseOrderPage} from './features/purchase-orders/page';
export const routes:Routes=[
  {path:'',component:Dashboard},
  {path:'suppliers',component:SupplierPage,data:{index:0}},
  {path:'products',component:ProductPage,data:{index:1}},
  {path:'requisitions',component:PurchaseRequisitionPage,data:{index:2}},
  {path:'quotations',component:QuotationPage,data:{index:3}},
  {path:'purchase-orders',component:PurchaseOrderPage,data:{index:4}}
];
