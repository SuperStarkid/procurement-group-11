package desk.exception;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import java.util.Map;
import java.util.NoSuchElementException;

@RestControllerAdvice
public class Errors {
 @ExceptionHandler(org.springframework.http.converter.HttpMessageNotReadableException.class)
 @ResponseStatus(HttpStatus.BAD_REQUEST)
 Map<String,String> malformed(){return Map.of("message","Invalid JSON fields or value types");}
 @ExceptionHandler(MethodArgumentNotValidException.class)
 @ResponseStatus(HttpStatus.BAD_REQUEST)
 Map<String,String> invalid(MethodArgumentNotValidException e){
  var f=e.getBindingResult().getFieldError();
  return Map.of("message",f.getField()+" "+f.getDefaultMessage());
 }
 @ExceptionHandler(IllegalArgumentException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 Map<String,String> rule(Exception e){return Map.of("message",e.getMessage());}
 @ExceptionHandler(NoSuchElementException.class) @ResponseStatus(HttpStatus.NOT_FOUND)
 Map<String,String> missing(Exception e){return Map.of("message",e.getMessage());}
 @ExceptionHandler(org.springframework.dao.OptimisticLockingFailureException.class) @ResponseStatus(HttpStatus.CONFLICT)
 Map<String,String> stale(){return Map.of("message","Record changed. Reload before editing.");}
 @ExceptionHandler(DataIntegrityViolationException.class) @ResponseStatus(HttpStatus.CONFLICT)
 Map<String,String> conflict(){return Map.of("message","Duplicate business identifier or record still in use");}
}
