package desk.dto;

import desk.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class QuotationInput extends Input<Quotation> {
 @NotBlank @Size(max=150)  public String quotationNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull  public LocalDate quotationDate;
 @NotNull  public LocalDate validityDate;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal quotedAmount;
 @NotNull @Positive public Integer deliveryDays;
 public Quotation entity(){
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
