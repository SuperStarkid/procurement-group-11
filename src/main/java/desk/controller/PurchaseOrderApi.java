package desk.controller;

import org.springframework.web.bind.annotation.*;
import desk.entity.*;
import desk.repository.*;
import desk.dto.*;

@RestController @RequestMapping("/api/purchase-orders")
public class PurchaseOrderApi extends Resource<PurchaseOrder,PurchaseOrderInput> {
 PurchaseOrderApi(PurchaseOrderRepo repo){super(repo);}
}
