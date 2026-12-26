import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../client'

export interface LoginInput {
	email: string
	password: string
}

export interface AuthUser {
	id: string
	email: string
	name: string
}

export interface LoginResponse {
	token: string
	user: AuthUser
}

export const authKeys = {
	all: ['auth'] as const,
	session: () => [...authKeys.all, 'session'] as const,
}

export async function loginRequest(input: LoginInput) {
	const { data } = await apiClient.post<LoginResponse>(
		'/api/v1/auth/login',
		input,
	)
	return data
}

export function useLogin() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationKey: [...authKeys.all, 'login'],
		mutationFn: loginRequest,
		onSuccess: async (data, variables, onMutateResult, context) => {
			await queryClient.setQueryData(authKeys.session(), data.user)
		},
	})
}
