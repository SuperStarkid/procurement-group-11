package desk.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity @Table(name="purchase_orders")
public class PurchaseOrder extends Row {
 @NotBlank @Size(max=150)  public String poNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull @Positive public Integer quantity;
 @NotNull  public LocalDate orderDate;
 @NotNull  public LocalDate expectedDeliveryDate;
 @NotNull @Positive @Digits(integer=12,fraction=2) @Column(precision=14,scale=2) public BigDecimal totalAmount;
}
