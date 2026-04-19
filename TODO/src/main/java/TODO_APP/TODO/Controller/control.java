package TODO_APP.TODO.Controller;


import TODO_APP.TODO.DTO.Create_todo_Request;
import TODO_APP.TODO.Entity.Entity;
import TODO_APP.TODO.Repository.DB_se_Baat;
import TODO_APP.TODO.Service.service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/todos")
public class control {

    @Autowired
    private service service;

    @Autowired
    private DB_se_Baat DB_se_Baat;

    @GetMapping("/all")
    public List<Entity> check() {
        return DB_se_Baat.findAll();
    }

    @PostMapping
    public String create(@RequestBody Create_todo_Request create_todo_Request) {
         service.createtodo(create_todo_Request);
        return "your todo has been created";
    }

    @PutMapping("/mark")
    public String update(@RequestBody Map<String,String>body) {
       service.mark(body.get("id"));
       return "update successfully";
    }

    @GetMapping("/status")
    public ResponseEntity<List<Entity>> todostatus(@RequestBody Map<String, Boolean> body) {
        List<Entity> list = service.getBystatus(body.get("status"));
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/")
    public String delete(@RequestBody Map<String,String> body) {
        DB_se_Baat.deleteById(body.get("id"));
        return "delete id successfully";
    }

    @DeleteMapping("/delete-all")
    public String deleteall() {
        DB_se_Baat.deleteAll();
        return "delete all successfully";
    }
}
