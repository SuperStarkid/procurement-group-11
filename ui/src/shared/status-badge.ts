import {Component,Input,Output,EventEmitter} from '@angular/core';
@Component({selector:'state-tag',standalone:true,template:'<span class="badge rounded-pill" [class.warn]="[\'Pending\',\'Draft\',\'Inactive\',\'Cancelled\'].includes(value)">{{value}}</span>'})
export class State {@Input() value=''}
