import {Component} from '@angular/core';
import {PageState} from '../../shared/page-state';
import {ResourceView} from '../../shared/resource-view';

@Component({
 standalone:true,
 imports:[ResourceView],
 template:'<resource-view [page]="this"/>'
})
export class PurchaseRequisitionPage extends PageState {}
