import { queryOptions, useQuery } from '@tanstack/react-query'
import { apiClient } from '../client'

export interface HealthResponse {
	status: string
	service: string
}

export const healthQueryOptions = () =>
	queryOptions({
		queryKey: ['api', 'health'],
		queryFn: async () => {
			const { data } = await apiClient.get<HealthResponse>('/api/v1/health')
			return data
		},
	})

export function useHealth() {
	return useQuery(healthQueryOptions())
}
