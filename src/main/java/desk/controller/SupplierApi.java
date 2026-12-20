package desk.controller;

import org.springframework.web.bind.annotation.*;
import desk.entity.*;
import desk.repository.*;
import desk.dto.*;

@RestController @RequestMapping("/api/suppliers")
public class SupplierApi extends Resource<Supplier,SupplierInput> {
 SupplierApi(SupplierRepo repo){super(repo);}
}
