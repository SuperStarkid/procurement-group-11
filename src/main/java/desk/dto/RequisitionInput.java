package desk.dto;

import desk.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class RequisitionInput extends Input<Requisition> {
 @NotBlank @Size(max=150)  public String requestNumber;
 @NotNull @Positive public Long productId;
 @NotNull @Positive public Integer quantity;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal estimatedPrice;
 @NotNull  public LocalDate requestDate;
 @NotBlank @Size(max=150)  public String department;
 @NotBlank @Size(max=150)  public String requestedBy;
 @NotNull  public LocalDate requiredDate;
  @Size(max=150)  public String remarks;
 public Requisition entity(){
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
