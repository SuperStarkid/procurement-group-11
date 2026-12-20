package desk;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.dao.DataIntegrityViolationException;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

@SpringBootApplication
public class Application {
 public static void main(String[] args){ SpringApplication.run(Application.class,args); }
}

abstract class Resource<T extends Row,D extends Input<T>> {
 @Autowired Workflow service;
 final JpaRepository<T,Long> repo;
 Resource(JpaRepository<T,Long> repo){this.repo=repo;}
 @GetMapping public List<T> list(@RequestParam(defaultValue="0") int page){
  if(page<0||page>1000000)throw new IllegalArgumentException("Invalid page");
  var rows=repo.findAll(PageRequest.of(page,100,Sort.by("id"))).getContent();
  return rows;
 }
 @GetMapping("/{id}") public T read(@PathVariable Long id){return service.get(repo,id);}
 @PostMapping @ResponseStatus(HttpStatus.CREATED)
 public T create(@Valid @RequestBody D row){return service.save(repo,null,row.entity(),row.version);}
 @PutMapping("/{id}") public T update(@PathVariable Long id,@Valid @RequestBody D row){return service.save(repo,id,row.entity(),row.version);}
 @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
 public void delete(@PathVariable Long id,@RequestParam long version){service.delete(repo,id,version);}
}
@RestController @RequestMapping("/api/suppliers")
class SupplierApi extends Resource<Supplier,SupplierInput> {
 SupplierApi(SupplierRepo repo){super(repo);}
}
@RestController @RequestMapping("/api/products")
class ProductApi extends Resource<Product,ProductInput> {
 ProductApi(ProductRepo repo){super(repo);}
}
@RestController @RequestMapping("/api/requisitions")
class RequisitionApi extends Resource<Requisition,RequisitionInput> {
 RequisitionApi(RequisitionRepo repo){super(repo);}
}
@RestController @RequestMapping("/api/quotations")
class QuotationApi extends Resource<Quotation,QuotationInput> {
 QuotationApi(QuotationRepo repo){super(repo);}
}
@RestController @RequestMapping("/api/purchase-orders")
class PurchaseOrderApi extends Resource<PurchaseOrder,PurchaseOrderInput> {
 PurchaseOrderApi(PurchaseOrderRepo repo){super(repo);}
}

@Service
class Workflow {
 @Autowired SupplierRepo suppliers;
 @Autowired ProductRepo products;
 @Autowired RequisitionRepo requests;
 @Autowired PurchaseOrderRepo orders;
 @Autowired QuotationRepo quotes;
 <T extends Row> List<T> list(JpaRepository<T,Long> repo){return repo.findAll();}
 <T extends Row> T get(JpaRepository<T,Long> repo,Long id){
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

@RestControllerAdvice
class Errors {
 @ExceptionHandler(org.springframework.http.converter.HttpMessageNotReadableException.class)
 @ResponseStatus(HttpStatus.BAD_REQUEST)
 Map<String,String> malformed(){return Map.of("message","Invalid JSON fields or value types");}
 @ExceptionHandler(MethodArgumentNotValidException.class)
 @ResponseStatus(HttpStatus.BAD_REQUEST)
 Map<String,String> invalid(MethodArgumentNotValidException e){
  var f=e.getBindingResult().getFieldError();
  return Map.of("message",f.getField()+" "+f.getDefaultMessage());
 }
 @ExceptionHandler(IllegalArgumentException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 Map<String,String> rule(Exception e){return Map.of("message",e.getMessage());}
 @ExceptionHandler(NoSuchElementException.class) @ResponseStatus(HttpStatus.NOT_FOUND)
 Map<String,String> missing(Exception e){return Map.of("message",e.getMessage());}
 @ExceptionHandler(org.springframework.dao.OptimisticLockingFailureException.class) @ResponseStatus(HttpStatus.CONFLICT)
 Map<String,String> stale(){return Map.of("message","Record changed. Reload before editing.");}
 @ExceptionHandler(DataIntegrityViolationException.class) @ResponseStatus(HttpStatus.CONFLICT)
 Map<String,String> conflict(){return Map.of("message","Duplicate business identifier or record still in use");}
}


@org.springframework.stereotype.Controller
class AngularPages {
 @GetMapping({"/", "/suppliers", "/products", "/requisitions", "/quotations", "/purchase-orders"})
 String page(){return "forward:/index.html";}
}
