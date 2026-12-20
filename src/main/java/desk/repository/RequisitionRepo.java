package desk.repository;

import desk.entity.Requisition;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RequisitionRepo extends JpaRepository<Requisition,Long> {}
