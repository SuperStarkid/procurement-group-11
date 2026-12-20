package desk.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity @Table(name="quotations")
public class Quotation extends Row {
 @NotBlank @Size(max=150)  public String quotationNumber;
 @NotNull @Positive public Long requisitionId;
 @NotNull @Positive public Long supplierId;
 @NotNull  public LocalDate quotationDate;
 @NotNull  public LocalDate validityDate;
 @NotNull @Positive @Digits(integer=12,fraction=2) @Column(precision=14,scale=2) public BigDecimal quotedAmount;
 @NotNull @Positive public Integer deliveryDays;
}
