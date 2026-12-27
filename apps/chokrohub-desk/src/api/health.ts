import { queryOptions, useQuery } from '@tanstack/react-query'
import { apiClient } from './client'
import type { ApiResponse } from './types'

export interface HealthResponse {
	status: string
	service: string
}

export const healthQueryOptions = queryOptions({
	queryKey: ['health'],
	queryFn: async () => {
		const { data } = await apiClient.get<ApiResponse<HealthResponse>>('/api/health')
		return data.data
	},
	retry: false,
})

export function useHealth() {
	return useQuery(healthQueryOptions)
}
