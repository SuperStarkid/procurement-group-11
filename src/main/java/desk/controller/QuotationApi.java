package desk.controller;

import org.springframework.web.bind.annotation.*;
import desk.entity.*;
import desk.repository.*;
import desk.dto.*;

@RestController @RequestMapping("/api/quotations")
public class QuotationApi extends Resource<Quotation,QuotationInput> {
 QuotationApi(QuotationRepo repo){super(repo);}
}
