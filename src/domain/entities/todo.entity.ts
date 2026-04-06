export interface Todo {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

export interface TodoList {
  todos: Todo[];
  total: number;
  skip: number;
  limit: number;
}
