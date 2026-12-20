package desk.dto;

import desk.entity.*;
import jakarta.validation.constraints.*;

public abstract class Input<T extends Row> {
 @NotBlank public String status;
 @PositiveOrZero public Long version;
 public abstract T entity();
}
