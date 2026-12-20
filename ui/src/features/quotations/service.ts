import { Injectable } from '@angular/core';
import { ResourceApi } from '../../shared/resource-api';
import { Quotation } from '../../models';
@Injectable({providedIn:'root'})
export class QuotationService extends ResourceApi<Quotation> {
  protected readonly url = '/api/quotations';
}
