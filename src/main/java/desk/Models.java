package desk;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;

@MappedSuperclass
abstract class Row {
 @Version public Long version;
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @NotBlank public String status;
}

@Entity @Table(name="suppliers")
class Supplier extends Row {
 @NotBlank @Size(max=150)  public String supplierCode;
 @NotBlank @Size(max=150)  public String companyName;
 @NotBlank @Size(max=150)  public String contactPerson;
 @NotBlank @Size(max=150) @Email public String email;
 @NotBlank @Size(max=150) @Pattern(regexp="(?=(?:[^0-9]*[0-9]){7})(?=.{7,20}$)[+]?[0-9 ()-]+") public String phone;
 @NotBlank @Size(max=150)  public String address;
 @NotBlank @Size(max=150)  public String city;
}
interface SupplierRepo extends JpaRepository<Supplier,Long> {}

@Entity @Table(name="products")
class Product extends Row {
 @NotBlank @Size(max=150)  public String sku;
 @NotBlank @Size(max=150)  public String productName;
  @Size(max=150)  public String description;
 @NotBlank @Size(max=150)  public String unit;
 @NotNull @Positive @Digits(integer=12,fraction=2) @Column(precision=14,scale=2) public BigDecimal standardPrice;
}
interface ProductRepo extends JpaRepository<Product,Long> {}

@Entity @Table(name="requisitions")
class Requisition extends Row {
 @NotBlank @Size(max=150)  public String requestNumber;
 @NotNull @Positive public Long productId;
 @NotNull @Positive public Integer quantity;
 @NotNull @Positive @Digits(integer=12,fraction=2) @Column(precision=14,scale=2) public BigDecimal estimatedPrice;
 @NotNull  public LocalDate requestDate;
 @NotBlank @Size(max=150)  public String department;
 @NotBlank @Size(max=150)  public String requestedBy;
 @NotNull  public LocalDate requiredDate;
  @Size(max=150)  public String remarks;
}
interface RequisitionRepo extends JpaRepository<Requisition,Long> {}

@Entity @Table(name="quotations")
class Quotation extends Row {
 @NotBlank @Size(max=150)  public String quotationNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull  public LocalDate quotationDate;
 @NotNull  public LocalDate validityDate;
 @NotNull @Positive @Digits(integer=12,fraction=2) @Column(precision=14,scale=2) public BigDecimal quotedAmount;
 @NotNull @Positive public Integer deliveryDays;
}
interface QuotationRepo extends JpaRepository<Quotation,Long> {}

@Entity @Table(name="purchase_orders")
class PurchaseOrder extends Row {
 @NotBlank @Size(max=150)  public String poNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull @Positive public Integer quantity;
 @NotNull  public LocalDate orderDate;
 @NotNull  public LocalDate expectedDeliveryDate;
 @NotNull @Positive @Digits(integer=12,fraction=2) @Column(precision=14,scale=2) public BigDecimal totalAmount;
}
interface PurchaseOrderRepo extends JpaRepository<PurchaseOrder,Long> {}


