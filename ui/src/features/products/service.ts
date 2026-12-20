import { Injectable } from '@angular/core';
import { ResourceApi } from '../../shared/resource-api';
import { Product } from '../../models';
@Injectable({providedIn:'root'})
export class ProductService extends ResourceApi<Product> {
  protected readonly url = '/api/products';
}
