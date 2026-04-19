package TODO_APP.TODO.Service;


import TODO_APP.TODO.DTO.Create_todo_Request;
import TODO_APP.TODO.Entity.Entity;
import TODO_APP.TODO.Repository.DB_se_Baat;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class service {

    @Autowired
    private DB_se_Baat DB_se_Baat;

    public Entity createtodo (Create_todo_Request Create_todo_Request) {
         Entity todo = new Entity();
         todo.setStatus(false);
         todo.setDescription(Create_todo_Request.getDescription());
         todo.setCreationAt(LocalDateTime.now());
         return DB_se_Baat.save(todo);
    }

    public Entity mark(String id) {
        Entity todo = getById(id);
        todo.setStatus(true);
        return DB_se_Baat.save(todo);
    }

    public Entity getById(String id) {

        return DB_se_Baat.findById(id).orElse(null);
    }

    public List<Entity> getBystatus(boolean status) {

        return DB_se_Baat.findAllByStatus(status);
    }


}
