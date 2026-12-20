import { Injectable } from '@angular/core';
import { ResourceApi } from '../../shared/resource-api';
import { PurchaseRequisition } from '../../models';
@Injectable({providedIn:'root'})
export class PurchaseRequisitionService extends ResourceApi<PurchaseRequisition> {
  protected readonly url = '/api/requisitions';
}
