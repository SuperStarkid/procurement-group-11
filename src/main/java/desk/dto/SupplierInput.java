package desk.dto;

import desk.entity.*;
import jakarta.validation.constraints.*;

public class SupplierInput extends Input<Supplier> {
 @NotBlank @Size(max=150)  public String supplierCode;
 @NotBlank @Size(max=150)  public String companyName;
 @NotBlank @Size(max=150)  public String contactPerson;
 @NotBlank @Size(max=150) @Email public String email;
 public void setEmail(String v){email=v==null?null:v.strip().toLowerCase(java.util.Locale.ROOT);}
 @NotBlank @Size(max=150) @Pattern(regexp="(?=(?:[^0-9]*[0-9]){7})(?=.{7,20}$)[+]?[0-9 ()-]+") public String phone;
 @NotBlank @Size(max=150)  public String address;
 @NotBlank @Size(max=150)  public String city;
 public Supplier entity(){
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
