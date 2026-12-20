import {Component,Input,Output,EventEmitter} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Item} from '../models';
import {label} from '../catalog';
import {State} from './status-badge';
@Component({selector:'desk-table',standalone:true,imports:[CommonModule,State,FormsModule],template:`
<input class="form-control my-3" placeholder="Search all fields" [(ngModel)]="query">
<div class="table-responsive"><table class="table table-hover"><thead><tr><th *ngFor="let f of fields" (click)="sort(f)">{{label(f)}} {{key===f?(asc?'↑':'↓'):''}}</th></tr></thead>
<tbody><tr *ngFor="let r of results" (click)="pick.emit(r)"><td *ngFor="let f of fields"><state-tag *ngIf="f==='status';else cell" [value]="r.status"/><ng-template #cell>{{display(r,f)}}</ng-template></td></tr></tbody></table></div>
<p *ngIf="!results.length">No matching records</p>`})
export class Grid {
 @Input() rows:Item[]=[]; @Input() fields:string[]=[]; @Input() display:any;
 @Output() pick=new EventEmitter<Item>();
 label=label;query='';key='';asc=true;
 sort(f:string){this.asc=this.key!==f||!this.asc;this.key=f}
 get results(){
  const search=this.query.trim().toLowerCase();
  return this.rows.filter(r=>this.fields.some(f=>String(this.display(r,f)??'').toLowerCase().includes(search))).sort((a,b)=>{
   if(!this.key)return 0;
   const x=this.display(a,this.key),y=this.display(b,this.key);
   const cmp=typeof x==='number' && typeof y==='number'?x-y:String(x??'').localeCompare(String(y??''),undefined,{numeric:true});
   return this.asc?cmp:-cmp;
  })
 }
}
