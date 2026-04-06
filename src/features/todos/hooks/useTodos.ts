import { useGet } from '@/network/hooks/useApi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { todoRepository } from '@/data/index';
import type { TodoList } from '@/domain/entities/todo.entity';
import { Endpoints } from '@/constants/endpoints';

export function useTodos(limit = 30, skip = 0) {
  return useGet<TodoList>({
    queryKey: ['todos', limit, skip],
    endpoint: Endpoints.Todos.getAll,
    options: {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    },
  });
}

export function useToggleTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, completed }: { id: number; completed: boolean }) =>
      todoRepository.updateTodo(id, completed),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
}
