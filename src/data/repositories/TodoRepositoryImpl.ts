import type { ITodoRepository } from '@/domain/repositories/todo.repository';
import type { Todo, TodoList } from '@/domain/entities/todo.entity';
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';

export class TodoRepositoryImpl implements ITodoRepository {
  async getByUser(userId: number): Promise<TodoList> {
    const response = await StoreManager.get<TodoList>(`${Endpoints.Todos.getAll}/user/${userId}`);
    return response.data;
  }

  async getAll(limit = 20, skip = 0): Promise<TodoList> {
    const response = await StoreManager.get<TodoList>(Endpoints.Todos.getAll, {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    });
    return response.data;
  }

  async updateTodo(id: number, completed: boolean): Promise<Todo> {
    const response = await StoreManager.put<Todo>(`${Endpoints.Todos.getAll}/${id}`, { completed });
    return response.data;
  }
}
