import type { Todo, TodoList } from '@/domain/entities/todo.entity';

export function mapTodo(dto: Todo): Todo {
  return dto;
}

export function mapTodoList(dto: TodoList): TodoList {
  return dto;
}
