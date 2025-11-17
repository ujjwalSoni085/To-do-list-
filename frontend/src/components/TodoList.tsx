import type { TodoItem } from "../lib/schemas";

interface TodoListProps {
  todos: TodoItem[];
  onToggle: (todoId: string) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todoId: string) => void;
  isMutating?: boolean;
}

export const TodoList = ({ todos, onToggle, onEdit, onDelete, isMutating }: TodoListProps) => {
  if (!todos.length) {
    return (
      <div className="card">
        <p>You have no todos yet. Create your first task!</p>
      </div>
    );
  }

  return (
    <div className="todo-grid">
      {todos.map((todo) => (
        <div key={todo.id} className={`card todo-card ${todo.isCompleted ? "completed" : ""}`}>
          <div className="todo-header">
            <h3>{todo.title}</h3>
            <span className={`badge ${todo.isCompleted ? "badge-success" : "badge-warning"}`}>
              {todo.isCompleted ? "Completed" : "Pending"}
            </span>
          </div>

          {todo.description && <p className="todo-description">{todo.description}</p>}

          <div className="todo-meta">
            <small>Updated: {new Date(todo.updatedAt).toLocaleString()}</small>
          </div>

          <div className="todo-actions">
            <button className="btn-secondary" onClick={() => onEdit(todo)} disabled={isMutating}>
              Edit
            </button>
            <button className="btn-primary" onClick={() => onToggle(todo.id)} disabled={isMutating}>
              {todo.isCompleted ? "Mark Pending" : "Complete"}
            </button>
            <button className="btn-danger" onClick={() => onDelete(todo.id)} disabled={isMutating}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

