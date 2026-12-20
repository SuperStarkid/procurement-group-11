import {Component,Input} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {PageState} from './page-state';
import {Grid} from './data-table';
import {Confirm} from './confirm-dialog';

@Component({
 selector:'resource-view', standalone:true,
 imports:[CommonModule,FormsModule,Grid,Confirm],
 templateUrl:'./resource-view.html'
})
export class ResourceView {
 @Input({required:true}) page!:PageState;
}
