package desk.dto;

import desk.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class ProductInput extends Input<Product> {
 @NotBlank @Size(max=150)  public String sku;
 @NotBlank @Size(max=150)  public String productName;
  @Size(max=150)  public String description;
 @NotBlank @Size(max=150)  public String unit;
 @NotNull @Positive @Digits(integer=12,fraction=2)  public BigDecimal standardPrice;
 public Product entity(){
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
