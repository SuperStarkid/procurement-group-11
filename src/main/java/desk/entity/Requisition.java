package desk.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity @Table(name="requisitions")
public class Requisition extends Row {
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
