import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { ApiRoutes } from '../apiRoutes'
import { apiClient, ensureCsrfCookie } from '../client'
import type { ApiResponse } from '../types'

export interface AuthUser {
	id: string
	name: string
	email: string
	role: string
	created_at: string
}
export interface LoginInput {
	email: string
	password: string
}
export type LoginResponse = ApiResponse<{
	user: AuthUser
}>

export const authKeys = {
	all: ['auth'] as const,
	session: () => [...authKeys.all, 'session'] as const,
}

export interface SessionData {
	user: AuthUser
}

export function useLogin() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationKey: [...authKeys.all, 'login'],
		mutationFn: async (input: LoginInput) => {
			await ensureCsrfCookie()
			const { data } = await apiClient.post<LoginResponse>(ApiRoutes.login, input)
			return data.data
		},
		onSuccess: async (session) => {
			await queryClient.setQueryData(authKeys.session(), session)
		},
	})
}

export function useLogOut() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationKey: [...authKeys.all, 'logout'],
		mutationFn: async () => {
			await ensureCsrfCookie()
			const { data } = await apiClient.post<ApiResponse>(ApiRoutes.logout)
			return data
		},
		onSettled: async () => {
			await queryClient.setQueryData(authKeys.session(), null)
		},
	})
}

export const sessionQueryOptions = queryOptions({
	queryKey: authKeys.session(),
	queryFn: async (): Promise<SessionData | null> => {
		try {
			const { data } = await apiClient.get<ApiResponse<AuthUser>>(ApiRoutes.me)
			return { user: data.data }
		} catch (error) {
			if (axios.isAxiosError(error) && error.response?.status === 401) {
				return null
			}
			throw error
		}
	},
	staleTime: 5 * 60 * 1000,
	retry: false,
})
