package desk.controller;

import org.springframework.web.bind.annotation.*;

@org.springframework.stereotype.Controller
public class AngularPages {
 @GetMapping({"/", "/suppliers", "/products", "/requisitions", "/quotations", "/purchase-orders"})
 String page(){return "forward:/index.html";}
}
