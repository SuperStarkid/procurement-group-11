package desk.dto;

import desk.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class PurchaseOrderInput extends Input<PurchaseOrder> {
 @NotBlank @Size(max=150)  public String poNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull @Positive public Integer quantity;
 @NotNull  public LocalDate orderDate;
 @NotNull  public LocalDate expectedDeliveryDate;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal totalAmount;
 public PurchaseOrder entity(){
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
