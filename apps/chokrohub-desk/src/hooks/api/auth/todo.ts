import {
	mutationOptions,
	useMutation,
	useQueryClient,
} from '@tanstack/react-query'
import { apiClient } from '../client'

export interface Todo {
	id: string
	title: string
	completed: boolean
}

export interface CreateTodoInput {
	title: string
}

export interface ToggleTodoInput {
	id: string
	completed: boolean
}

export const todoKeys = {
	all: ['todos'] as const,
	lists: () => [...todoKeys.all, 'list'] as const,
	detail: (id: string) => [...todoKeys.all, 'detail', id] as const,
}

export const createTodoMutationOptions = mutationOptions({
	mutationKey: [...todoKeys.all, 'create'],
	mutationFn: async (input: CreateTodoInput): Promise<Todo> => {
		const { data } = await apiClient.post<Todo>('/api/v1/todos', input)
		return data
	},
})

export function useCreateTodo() {
	const queryClient = useQueryClient()

	return useMutation({
		...createTodoMutationOptions,
		onSuccess: async (data, variables, onMutateResult, context) => {
			await queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
			await createTodoMutationOptions.onSuccess?.(
				data,
				variables,
				onMutateResult,
				context,
			)
		},
	})
}
