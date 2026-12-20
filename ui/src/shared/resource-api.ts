import {inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable,expand,reduce,EMPTY} from 'rxjs';
import {Item} from '../models';

export abstract class ResourceApi<T extends Item> {
 protected abstract readonly url:string;
 private http=inject(HttpClient);
 list():Observable<T[]> {
  const page=(n:number)=>this.http.get<T[]>(this.url+'?page='+n);
  return page(0).pipe(
   expand((rows,i)=>rows.length===100?page(i+1):EMPTY),
   reduce((all:T[],rows)=>all.concat(rows),[])
  );
 }
 read(id:number){return this.http.get<T>(this.url+'/'+id)}
 create(data:T){return this.http.post<T>(this.url,data)}
 update(data:T){
  const {id,...body}=data;
  return this.http.put<T>(this.url+'/'+id,body);
 }
 remove(id:number,version:number){
  return this.http.delete<void>(this.url+'/'+id+'?version='+version);
 }
}
