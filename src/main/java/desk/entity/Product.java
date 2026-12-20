package desk.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Entity @Table(name="products")
public class Product extends Row {
 @NotBlank @Size(max=150)  public String sku;
 @NotBlank @Size(max=150)  public String productName;
  @Size(max=150)  public String description;
 @NotBlank @Size(max=150)  public String unit;
 @NotNull @Positive @Digits(integer=12,fraction=2) @Column(precision=14,scale=2) public BigDecimal standardPrice;
}
