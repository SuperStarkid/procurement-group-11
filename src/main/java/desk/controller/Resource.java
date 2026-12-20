package desk.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import jakarta.validation.Valid;
import desk.entity.*;
import desk.repository.*;
import desk.dto.*;
import desk.service.Workflow;
import java.util.List;
import org.springframework.http.HttpStatus;

public abstract class Resource<T extends Row,D extends Input<T>> {
 @Autowired Workflow service;
 final JpaRepository<T,Long> repo;
 Resource(JpaRepository<T,Long> repo){this.repo=repo;}
 @GetMapping public List<T> list(@RequestParam(defaultValue="0") int page){
  return service.list(repo,page);
 }
 @GetMapping("/{id}") public T read(@PathVariable Long id){return service.get(repo,id);}
 @PostMapping @ResponseStatus(HttpStatus.CREATED)
 public T create(@Valid @RequestBody D row){return service.save(repo,null,row.entity(),row.version);}
 @PutMapping("/{id}") public T update(@PathVariable Long id,@Valid @RequestBody D row){return service.save(repo,id,row.entity(),row.version);}
 @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
 public void delete(@PathVariable Long id,@RequestParam long version){service.delete(repo,id,version);}
}
