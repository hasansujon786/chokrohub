import axios, { type AxiosError } from 'axios'
import type { ApiErrorPayload } from './types'

// Use the same host as the SPA so the HttpOnly session cookie is same-site.
// Override with VITE_API_URL when the API lives on another origin.
const defaultApiOrigin = 'http://localhost:8000'

export const apiClient = axios.create({
	baseURL: import.meta.env.VITE_API_URL ?? defaultApiOrigin,
	timeout: 10_000,
	withCredentials: true,
	withXSRFToken: true,
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
	},
})

let csrfRequest: Promise<void> | null = null

/** Fetch the Sanctum XSRF-TOKEN cookie before stateful mutating requests. */
export function ensureCsrfCookie(): Promise<void> {
	if (typeof document === 'undefined') return Promise.resolve()

	csrfRequest ??= apiClient
		.get('/sanctum/csrf-cookie')
		.then(() => undefined)
		.finally(() => {
			csrfRequest = null
		})

	return csrfRequest
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
	const axiosError = error as AxiosError<ApiErrorPayload>
	if (axios.isAxiosError(axiosError)) {
		return axiosError.response?.data?.message ?? axiosError.message ?? fallback
	}
	return error instanceof Error ? error.message : fallback
}
