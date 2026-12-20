package desk.controller;

import org.springframework.web.bind.annotation.*;
import desk.entity.*;
import desk.repository.*;
import desk.dto.*;

@RestController @RequestMapping("/api/products")
public class ProductApi extends Resource<Product,ProductInput> {
 ProductApi(ProductRepo repo){super(repo);}
}
