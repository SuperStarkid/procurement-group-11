package desk;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;

abstract class Input<T extends Row> {
 @NotBlank public String status;
 @PositiveOrZero public Long version;
 abstract T entity();
}
class SupplierInput extends Input<Supplier> {
 @NotBlank @Size(max=150)  public String supplierCode;
 @NotBlank @Size(max=150)  public String companyName;
 @NotBlank @Size(max=150)  public String contactPerson;
 @NotBlank @Size(max=150) @Email public String email;
 public void setEmail(String v){email=v==null?null:v.strip().toLowerCase(java.util.Locale.ROOT);}
 @NotBlank @Size(max=150) @Pattern(regexp="(?=(?:[^0-9]*[0-9]){7})(?=.{7,20}$)[+]?[0-9 ()-]+") public String phone;
 @NotBlank @Size(max=150)  public String address;
 @NotBlank @Size(max=150)  public String city;
 Supplier entity(){
  var row=new Supplier();
  row.status=status;
  row.supplierCode=supplierCode;
  row.companyName=companyName;
  row.contactPerson=contactPerson;
  row.email=email;
  row.phone=phone;
  row.address=address;
  row.city=city;
  return row;
 }
}
class ProductInput extends Input<Product> {
 @NotBlank @Size(max=150)  public String sku;
 @NotBlank @Size(max=150)  public String productName;
  @Size(max=150)  public String description;
 @NotBlank @Size(max=150)  public String unit;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal standardPrice;
 Product entity(){
  var row=new Product();
  row.status=status;
  row.sku=sku;
  row.productName=productName;
  row.description=description;
  row.unit=unit;
  row.standardPrice=standardPrice;
  return row;
 }
}
class RequisitionInput extends Input<Requisition> {
 @NotBlank @Size(max=150)  public String requestNumber;
 @NotNull @Positive public Long productId;
 @NotNull @Positive public Integer quantity;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal estimatedPrice;
 @NotNull  public LocalDate requestDate;
 @NotBlank @Size(max=150)  public String department;
 @NotBlank @Size(max=150)  public String requestedBy;
 @NotNull  public LocalDate requiredDate;
  @Size(max=150)  public String remarks;
 Requisition entity(){
  var row=new Requisition();
  row.status=status;
  row.requestNumber=requestNumber;
  row.productId=productId;
  row.quantity=quantity;
  row.estimatedPrice=estimatedPrice;
  row.requestDate=requestDate;
  row.department=department;
  row.requestedBy=requestedBy;
  row.requiredDate=requiredDate;
  row.remarks=remarks;
  return row;
 }
}
class QuotationInput extends Input<Quotation> {
 @NotBlank @Size(max=150)  public String quotationNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull  public LocalDate quotationDate;
 @NotNull  public LocalDate validityDate;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal quotedAmount;
 @NotNull @Positive public Integer deliveryDays;
 Quotation entity(){
  var row=new Quotation();
  row.status=status;
  row.quotationNumber=quotationNumber;
  row.requisitionId=requisitionId;
  row.supplierId=supplierId;
  row.quotationDate=quotationDate;
  row.validityDate=validityDate;
  row.quotedAmount=quotedAmount;
  row.deliveryDays=deliveryDays;
  return row;
 }
}
class PurchaseOrderInput extends Input<PurchaseOrder> {
 @NotBlank @Size(max=150)  public String poNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull @Positive public Integer quantity;
 @NotNull  public LocalDate orderDate;
 @NotNull  public LocalDate expectedDeliveryDate;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal totalAmount;
 PurchaseOrder entity(){
  var row=new PurchaseOrder();
  row.status=status;
  row.poNumber=poNumber;
  row.requisitionId=requisitionId;
  row.supplierId=supplierId;
  row.quantity=quantity;
  row.orderDate=orderDate;
  row.expectedDeliveryDate=expectedDeliveryDate;
  row.totalAmount=totalAmount;
  return row;
 }
}

