package desk.service;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import desk.entity.*;
import desk.repository.*;
import java.util.List;
import java.util.Set;
import java.util.Objects;
import java.util.NoSuchElementException;

@Service
public class Workflow {
 @Autowired SupplierRepo suppliers;
 @Autowired ProductRepo products;
 @Autowired RequisitionRepo requests;
 @Autowired PurchaseOrderRepo orders;
 @Autowired QuotationRepo quotes;
 public <T extends Row> List<T> list(JpaRepository<T,Long> repo,int page){
  require(page>=0 && page<=1000000,"Invalid page");
  return repo.findAll(PageRequest.of(page,100,Sort.by("id"))).getContent();
 }
 public <T extends Row> T get(JpaRepository<T,Long> repo,Long id){
  return repo.findById(id).orElseThrow(()->new NoSuchElementException("Record "+id+" does not exist"));
 }
 void checkVersion(Row previous,Long version){
  if(!Objects.equals(previous==null?null:previous.version,version))
   throw new org.springframework.dao.OptimisticLockingFailureException("Stale record");
 }
 void require(boolean ok,String message){if(!ok) throw new IllegalArgumentException(message);}
 @Transactional
 public <T extends Row> void delete(JpaRepository<T,Long> repo,Long id,long version){
  T row=get(repo,id);
  checkVersion(row,version);
  if(row instanceof Product)
   require(requests.findAll().stream().noneMatch(r->id.equals(r.productId)),
     "Product is referenced by a requisition. Deactivate it instead.");
  if(row instanceof Requisition)
   require(quotes.findAll().stream().noneMatch(q->id.equals(q.requisitionId))
     && orders.findAll().stream().noneMatch(o->id.equals(o.requisitionId)),
     "Requisition is referenced by a quotation or order. Finish outstanding orders and close it instead.");
  if(row instanceof Supplier) require(quotes.findAll().stream().noneMatch(q->id.equals(q.supplierId))
    && orders.findAll().stream().noneMatch(o->id.equals(o.supplierId)),"Supplier is referenced by a quotation or order. Deactivate it instead.");
  require(Set.of("Draft","Test").contains(row.status),"Only drafts and test records can be deleted");
  repo.delete(row);
  repo.flush();
 }
 @Transactional(isolation=org.springframework.transaction.annotation.Isolation.SERIALIZABLE)
 public <T extends Row> T save(JpaRepository<T,Long> repo,Long id,T row,Long version){
  require(row.id==null || row.id.equals(id),"Invalid record ID");
  T previous=id==null?null:get(repo,id);
  checkVersion(previous,version);
  row.version=version;row.id=id;
  if(row instanceof Supplier) require(Set.of("Active","Inactive","Test").contains(row.status),"Invalid status");
  if(row instanceof Product) require(Set.of("Active","Inactive","Test").contains(row.status),"Invalid status");
  if(row instanceof Requisition) require(Set.of("Draft","Open","Approved","Closed").contains(row.status),"Invalid status");
  if(row instanceof Quotation) require(Set.of("Draft","Pending","Accepted","Rejected").contains(row.status),"Invalid status");
  if(row instanceof PurchaseOrder) require(Set.of("Draft","Open","Shipped","Delivered","Cancelled").contains(row.status),"Invalid status");
  if(previous!=null && row.status.equals("Test")) require(previous.status.equals("Test"),"Cannot convert a live record to test");
  if(previous!=null && row.status.equals("Draft")) require(previous.status.equals("Draft"),"Cannot revert to draft");
  if(row instanceof Requisition r){
   require(!r.requiredDate.isBefore(r.requestDate),"Required date precedes request");
   if(!(previous instanceof Requisition old && old.productId.equals(r.productId)))
    require(get(products,r.productId).status.equals("Active"),"Choose an active product");
   if(previous instanceof Requisition old){
    require(!old.status.equals("Closed"),"Requisition is closed");
    if(quotes.findAll().stream().anyMatch(q->id.equals(q.requisitionId)) || orders.findAll().stream().anyMatch(o->id.equals(o.requisitionId))){
     require(old.productId.equals(r.productId)&&old.quantity.equals(r.quantity)&&old.requestDate.equals(r.requestDate),"Referenced product, date and quantity are fixed");
     require(!old.status.equals("Approved") || !r.status.equals("Open"),"Cannot reopen a referenced approval");
    }
    if(r.status.equals("Closed")) require(orders.findAll().stream().noneMatch(o->id.equals(o.requisitionId)&&!Set.of("Delivered","Cancelled").contains(o.status)),"Finish outstanding orders before closure");
   }
  }
  if(row instanceof Quotation q){
   Requisition r=get(requests,q.requisitionId);
   require(Set.of("Open","Approved").contains(r.status),"Open the requisition first");
   require(get(suppliers,q.supplierId).status.equals("Active"),"Choose an active supplier");
   require(!q.quotationDate.isBefore(r.requestDate)&&!q.validityDate.isBefore(q.quotationDate),"Check quotation and validity dates");
  }
  if(row instanceof PurchaseOrder o){
   Requisition r=get(requests,o.requisitionId);
   require(r.status.equals("Approved"),"Approve the requisition before ordering");
   if(previous instanceof PurchaseOrder old){
    require(!Set.of("Delivered","Cancelled").contains(old.status),"Order is final");
    require(old.requisitionId.equals(o.requisitionId)&&old.supplierId.equals(o.supplierId),"Order references are fixed");
   } else require(get(suppliers,o.supplierId).status.equals("Active"),"Choose an active supplier");
   require(!o.orderDate.isBefore(r.requestDate)&&!o.expectedDeliveryDate.isBefore(o.orderDate),"Check order and delivery dates");
   long used=orders.findAll().stream().filter(x->!x.id.equals(id)&&x.requisitionId.equals(r.id)&&!x.status.equals("Cancelled")).mapToLong(x->x.quantity).sum();
   require(o.status.equals("Cancelled")||used+o.quantity<=r.quantity,"Remaining quantity is "+(r.quantity-used));
  }
  return repo.saveAndFlush(row);
 }
}
