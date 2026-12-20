package desk.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity @Table(name="suppliers")
public class Supplier extends Row {
 @NotBlank @Size(max=150)  public String supplierCode;
 @NotBlank @Size(max=150)  public String companyName;
 @NotBlank @Size(max=150)  public String contactPerson;
 @NotBlank @Size(max=150) @Email public String email;
 @NotBlank @Size(max=150) @Pattern(regexp="(?=(?:[^0-9]*[0-9]){7})(?=.{7,20}$)[+]?[0-9 ()-]+") public String phone;
 @NotBlank @Size(max=150)  public String address;
 @NotBlank @Size(max=150)  public String city;
}
