package TODO_APP.TODO.Repository;

import TODO_APP.TODO.Entity.Entity;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DB_se_Baat extends MongoRepository<Entity, String> {
    List<Entity> findAllByStatus(boolean status);
}
