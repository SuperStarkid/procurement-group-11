import {Directive, inject} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {forkJoin} from 'rxjs';
import {Item} from '../models';
import {label,modules} from '../catalog';
import {ResourceApi} from './resource-api';
import {SupplierService} from '../features/suppliers/service';
import {ProductService} from '../features/products/service';
import {PurchaseRequisitionService} from '../features/requisitions/service';
import {QuotationService} from '../features/quotations/service';
import {PurchaseOrderService} from '../features/purchase-orders/service';
@Directive()
export abstract class PageState {
 displayRef(x:Item,f:string){const m=modules[this.refs[f]];return x[m.fields[0]]+' · '+(f==='requisitionId'?x['department']:x[m.fields[1]])}
 step(f:string){return /Price|Amount/.test(f)?0.01:1}
 minimum(f:string){return this.type(f)==='number'?this.step(f):null}
 pattern(f:string){
  if(f==='phone')return '(?=(?:[^0-9]*[0-9]){7})(?=.{7,20}$)[+]?(?:[0-9 ]|\\(|\\)|\\-)+';
  if(this.type(f)==='number')return this.step(f)===1?'[0-9]+':'[0-9]+([.][0-9]{1,2})?';
  return null;
 }
 dateFloor(f:string){
  const r=this.record;
  if(f==='requiredDate')return r['requestDate'];
  if(f==='validityDate')return r['quotationDate'];
  if(f==='expectedDeliveryDate')return r['orderDate'];
  if(f==='orderDate'||f==='quotationDate')return this.data[2]?.find(x=>x.id===r['requisitionId'])?.['requestDate'];
  return null;
 }
 early(f:string){const min=this.dateFloor(f);return !!(min&&this.record[f]&&this.record[f]<min)}
 get invalidDates(){return this.mod.fields.some(f=>this.early(f))}
 apis:ResourceApi<Item>[]=[
  inject(SupplierService),
  inject(ProductService),
  inject(PurchaseRequisitionService),
  inject(QuotationService),
  inject(PurchaseOrderService)
 ];
 get api(){return this.apis[this.index]}
 index=inject(ActivatedRoute).snapshot.data['index'];
 all=modules; mod=modules[this.index]; data:Item[][]=[];label=label;
 busy=false;error='';notice='';record:Item;editing=false;confirm=false;filter=0;
 refs={productId:1,supplierId:0,requisitionId:2};
 today=new Date().toLocaleDateString('sv-SE');
 ngOnInit(){this.load()}
 load(){
  this.busy=true;
  forkJoin(this.apis.map(service=>service.list())).subscribe({next:d=>{this.data=d;this.busy=false},error:this.fail})
 }
 fail=(e:any)=>{this.busy=false;this.error=e.error?.message||'Request failed. Check the API and field formats.'}
 display=(r:Item,f:string)=>{
  const i=this.refs[f],v=r[f];
  if(i==null)return v;
  const x=this.data[i]?.find(y=>y.id===v);
  return x?x[modules[i].fields[0]]+' · '+x[modules[i].fields[1]]:v
 }
 get rows(){return (this.data[this.index]||[]).filter(x=>!this.filter||x['requisitionId']===this.filter)}
 get open(){return (this.data[4]||[]).filter(x=>['Open','Shipped'].includes(x.status))}
 get total(){return this.open.reduce((s,r)=>s+Number(r['totalAmount']),0)}
 get cards(){return [['Open requisitions',this.data[2]?.filter(r=>['Open','Approved'].includes(r.status)).length,2],['Awaiting review',this.data[3]?.filter(r=>r.status==='Pending').length,3],['Open orders',this.open.length,4]]}
 type(f:string){return f.endsWith('Date')?'date':/quantity|Days|Amount|Price/.test(f)?'number':f==='email'?'email':'text'}
 start(r?:Item){this.error=this.notice='';this.confirm=false;this.editing=true;this.record=r?{...r}:{status:this.mod.states[0]};if(!r&&this.filter)this.record['requisitionId']=this.filter}
 close(){this.record=null;this.confirm=this.editing=false;this.error=this.notice=''}
 view(r:Item){this.close();this.busy=true;this.api.read(r.id).subscribe({next:x=>{this.record=x;this.busy=false},error:this.fail})}
 deactivate(){
  if(this.index!==0 || this.record?.status!=='Active' || this.busy)return;
  this.busy=true;
  this.error=this.notice='';
  this.api.update({...this.record,status:'Inactive'}).subscribe({
   next:row=>{this.record=row;this.notice='Supplier deactivated';this.load()},
   error:this.fail
  });
 }
 save(){
  if(this.invalidDates)return;
  this.error='';this.busy=true;const r=this.record;
  (r.id?this.api.update(r):this.api.create(r)).subscribe({next:x=>{this.record=x;this.editing=false;this.notice='Saved';this.load()},error:this.fail})
 }
 remove(ok:boolean){this.confirm=false;if(ok){this.busy=true;this.api.remove(this.record.id,this.record.version).subscribe({next:()=>{this.close();this.notice='Deleted';this.load()},error:this.fail})}}
}
