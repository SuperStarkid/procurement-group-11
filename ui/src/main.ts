import 'zone.js';
import {provideZoneChangeDetection,Component,Injectable,Input,Output,EventEmitter,inject} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {HttpClient,provideHttpClient} from '@angular/common/http';
import {ActivatedRoute,RouterLink,RouterLinkActive,RouterOutlet,provideRouter} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {forkJoin,expand,EMPTY,reduce,Observable} from 'rxjs';

const modules=[
 {
  "name": "Supplier",
  "path": "suppliers",
  "fields": [
   "supplierCode",
   "companyName",
   "contactPerson",
   "email",
   "phone",
   "address",
   "city",
   "status"
  ],
  "states": [
   "Active",
   "Inactive",
   "Test"
  ]
 },
 {
  "name": "Product",
  "path": "products",
  "fields": [
   "sku",
   "productName",
   "description",
   "unit",
   "standardPrice",
   "status"
  ],
  "states": [
   "Active",
   "Inactive",
   "Test"
  ]
 },
 {
  "name": "Requisition",
  "path": "requisitions",
  "fields": [
   "requestNumber",
   "productId",
   "quantity",
   "estimatedPrice",
   "requestDate",
   "department",
   "requestedBy",
   "requiredDate",
   "remarks",
   "status"
  ],
  "states": [
   "Draft",
   "Open",
   "Approved",
   "Closed"
  ]
 },
 {
  "name": "Quotation",
  "path": "quotations",
  "fields": [
   "quotationNumber",
   "requisitionId",
   "supplierId",
   "quotationDate",
   "validityDate",
   "quotedAmount",
   "deliveryDays",
   "status"
  ],
  "states": [
   "Draft",
   "Pending",
   "Accepted",
   "Rejected"
  ]
 },
 {
  "name": "Purchase order",
  "path": "purchase-orders",
  "fields": [
   "poNumber",
   "requisitionId",
   "supplierId",
   "quantity",
   "orderDate",
   "expectedDeliveryDate",
   "totalAmount",
   "status"
  ],
  "states": [
   "Draft",
   "Open",
   "Shipped",
   "Delivered",
   "Cancelled"
  ]
 }
];
interface Item {id?:number; status:string; [key:string]:any}
@Injectable({providedIn:'root'})
class Api {
 http=inject(HttpClient);
 list(p:string):Observable<Item[]>{
  const page=(n:number)=>this.http.get<Item[]>('/api/'+p+'?page='+n);
  return page(0).pipe(expand((rows,i)=>rows.length===100?page(i+1):EMPTY),reduce((all:Item[],rows)=>all.concat(rows),[] as Item[]))
 }
 read(p:string,id:number){return this.http.get<Item>('/api/'+p+'/'+id)}
 create(p:string,data:Item){return this.http.post<Item>('/api/'+p,data)}
 update(p:string,data:Item){const {id,...payload}=data;return this.http.put<Item>('/api/'+p+'/'+id,payload)}
 remove(p:string,id:number,version:number){return this.http.delete<void>('/api/'+p+'/'+id+'?version='+version)}
}
function label(f:string){return f.replace(/Id$/,'').replace(/[A-Z]/g,c=>' '+c.toLowerCase()).replace(/^./,c=>c.toUpperCase())}
@Component({selector:'state-tag',standalone:true,template:'<span class="badge rounded-pill" [class.warn]="[\'Pending\',\'Draft\',\'Inactive\',\'Cancelled\'].includes(value)">{{value}}</span>'})
class State {@Input() value=''}
@Component({selector:'desk-table',standalone:true,imports:[CommonModule,State,FormsModule],template:`
<input class="form-control my-3" placeholder="Search all fields" [(ngModel)]="query">
<div class="table-responsive"><table class="table table-hover"><thead><tr><th *ngFor="let f of fields" (click)="sort(f)">{{label(f)}} {{key===f?(asc?'↑':'↓'):''}}</th></tr></thead>
<tbody><tr *ngFor="let r of results" (click)="pick.emit(r)"><td *ngFor="let f of fields"><state-tag *ngIf="f==='status';else cell" [value]="r.status"/><ng-template #cell>{{display(r,f)}}</ng-template></td></tr></tbody></table></div>
<p *ngIf="!results.length">No matching records</p>`})
class Grid {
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
@Component({selector:'confirm-delete',standalone:true,template:`
<div class="alert alert-danger">Delete this record permanently?
<button class="btn btn-danger" (click)="answer.emit(true)">Delete</button>
<button class="btn" (click)="answer.emit(false)">Keep</button></div>`})
class Confirm {@Output() answer=new EventEmitter<boolean>()}

@Component({standalone:true,imports:[CommonModule,FormsModule,Grid,Confirm,RouterLink],templateUrl:'./page.html'})
class Page {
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
 api=inject(Api); index=inject(ActivatedRoute).snapshot.data['index'];
 all=modules; mod=modules[this.index]; data:Item[][]=[];label=label;
 busy=false;error='';notice='';record:Item;editing=false;confirm=false;filter=0;
 refs={productId:1,supplierId:0,requisitionId:2};
 today=new Date().toLocaleDateString('sv-SE');
 ngOnInit(){this.load()}
 load(){
  this.busy=true;
  forkJoin(modules.map(m=>this.api.list(m.path))).subscribe({next:d=>{this.data=d;this.busy=false},error:this.fail})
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
 view(r:Item){this.close();this.busy=true;this.api.read(this.mod.path,r.id).subscribe({next:x=>{this.record=x;this.busy=false},error:this.fail})}
 save(){
  if(this.invalidDates)return;
  this.error='';this.busy=true;const p=this.mod.path,r=this.record;
  (r.id?this.api.update(p,r):this.api.create(p,r)).subscribe({next:x=>{this.record=x;this.editing=false;this.notice='Saved';this.load()},error:this.fail})
 }
 remove(ok:boolean){this.confirm=false;if(ok){this.busy=true;this.api.remove(this.mod.path,this.record.id,this.record['version']).subscribe({next:()=>{this.close();this.notice='Deleted';this.load()},error:this.fail})}}
}
@Component({selector:'desk-root',standalone:true,imports:[CommonModule,RouterLink,RouterLinkActive,RouterOutlet],template:`
<nav><strong>Foundry</strong><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Dashboard</a>
<a *ngFor="let m of modules" [routerLink]="'/'+m.path" routerLinkActive="active">{{m.name}}s</a></nav>
<main><small>OPERATIONS &nbsp; / &nbsp; PROCUREMENT</small><router-outlet/></main>`})
class Shell { modules=modules; }
bootstrapApplication(Shell,{providers:[provideZoneChangeDetection(),provideHttpClient(),provideRouter([{path:'',component:Page},...modules.map((m,index)=>({path:m.path,component:Page,data:{index}}))])]});
