package TODO_APP.TODO.DTO;


import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@Data
@NoArgsConstructor
public class Update_todo_Request {

    @NotBlank(message = "Status is requried")
    private String status;
}
