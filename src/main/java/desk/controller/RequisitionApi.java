package desk.controller;

import org.springframework.web.bind.annotation.*;
import desk.entity.*;
import desk.repository.*;
import desk.dto.*;

@RestController @RequestMapping("/api/requisitions")
public class RequisitionApi extends Resource<Requisition,RequisitionInput> {
 RequisitionApi(RequisitionRepo repo){super(repo);}
}
