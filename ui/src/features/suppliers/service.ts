import { Injectable } from '@angular/core';
import { ResourceApi } from '../../shared/resource-api';
import { Supplier } from '../../models';
@Injectable({providedIn:'root'})
export class SupplierService extends ResourceApi<Supplier> {
  protected readonly url = '/api/suppliers';
}
