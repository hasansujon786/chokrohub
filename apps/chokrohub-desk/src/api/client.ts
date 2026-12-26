import axios, { type AxiosError } from 'axios'

export interface ApiErrorPayload {
	message?: string
}

export const apiClient = axios.create({
	baseURL: 'http://127.0.0.1:8000',
	timeout: 10_000,
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
	},
})

export function getApiErrorMessage(error: unknown, fallback: string): string {
	const axiosError = error as AxiosError<ApiErrorPayload>
	if (axios.isAxiosError(axiosError)) {
		return (
			axiosError.response?.data?.message ??
			axiosError.message ??
			fallback
		)
	}
	return error instanceof Error ? error.message : fallback
}
