import type { Todo, TodoList } from '../entities/todo.entity';

export interface ITodoRepository {
  getByUser(userId: number): Promise<TodoList>;
  getAll(limit?: number, skip?: number): Promise<TodoList>;
  updateTodo(id: number, completed: boolean): Promise<Todo>;
}
