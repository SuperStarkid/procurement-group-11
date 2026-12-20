import { Injectable } from '@angular/core';
import { ResourceApi } from '../../shared/resource-api';
import { PurchaseOrder } from '../../models';
@Injectable({providedIn:'root'})
export class PurchaseOrderService extends ResourceApi<PurchaseOrder> {
  protected readonly url = '/api/purchase-orders';
}
